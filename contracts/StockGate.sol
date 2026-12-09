// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./interfaces/IERC20.sol";

interface IStockAMM {
    function buy(address token, uint256 usdcIn, uint256 minOut, address to) external returns (uint256 out);
    function quote(address token, uint256 usdcIn) external view returns (uint256 out);
}

/// @title StockGate — evidence-gated tokenized-stock trading for AI agents
/// @notice StockGate sits between an AI trading agent and a tokenized-stock
///         market on Base. The agent locks USDC in escrow together with a
///         bundle of evidence IDs (price evidence from the Coinbase
///         Tokenized Stocks API + Chainlink NAV feed, quote evidence, risk
///         checks). Before any trade executes, the contract evaluates the
///         intent against the agent's policy and records one of three
///         decisions:
///
///           ALLOW  — evidence, price sanity and budgets check out; the
///                    trade executes immediately through the AMM.
///           REVIEW — something needs a human; USDC stays in escrow until
///                    the owner approves (execute) or rejects (refund).
///           BLOCK  — a hard rule failed; USDC refunds to the agent at once.
///
///         Every decision is written to an on-chain audit log: a
///         `DecisionRecorded` event plus a receipt whose hash chains to the
///         previous receipt, so the trail cannot be quietly rewritten.
///
///         Hard rules that produce BLOCK:
///           - no evidence at all, a digest that does not match the bundle,
///             duplicate evidence IDs, or evidence already spent elsewhere;
///           - notional above the per-trade cap;
///           - cumulative notional for the same symbol above the symbol cap
///             (closes the split-order bypass: many small buys of one stock
///             still add up);
///           - execution price implied by the AMM quote deviates from the
///             evidence reference price by more than the policy tolerance
///             (stale or manipulated price evidence);
///           - token not on the agent's tradable allowlist.
///
///         Soft rules that produce REVIEW:
///           - fewer distinct evidence IDs than the policy minimum;
///           - notional at or above the owner-approval threshold;
///           - the agent's rolling 24h executed total would pass its daily cap;
///           - a verifier flagged contradictory evidence (e.g. API NAV and
///             Chainlink feed disagree beyond tolerance).
///
///         Trust model: the owner can approve or reject escrowed intents and
///         manage policies, but can never redirect escrowed funds anywhere
///         other than into the agent's own trade (approve) or back to the
///         agent (reject / expiry). There is no withdrawal function. The
///         gate never custodies stock tokens: fills go straight to the agent.
///
/// @dev Adapted from SpendGate (Aevum Builder Challenge #1) for Base
///      Stocks Maxxing Season, Agentic Stock Finance track. Testnet-first:
///      no purchase or wallet funding is required by the contest rules.
contract StockGate {
    // ------------------------------------------------------------------ types

    enum Decision {
        NONE,
        ALLOW,
        REVIEW,
        BLOCK
    }

    enum Status {
        NONE,
        ESCROWED, // held for review
        EXECUTED, // trade filled (terminal)
        REFUNDED // returned to agent (terminal)
    }

    enum Reason {
        NONE,
        OK,
        // REVIEW reasons
        INSUFFICIENT_EVIDENCE,
        OWNER_APPROVAL_REQUIRED,
        DAILY_CAP_REVIEW,
        EVIDENCE_CONTRADICTION,
        // BLOCK reasons
        NO_EVIDENCE,
        EVIDENCE_DIGEST_MISMATCH,
        DUPLICATE_EVIDENCE,
        EVIDENCE_REUSED,
        OVER_TRADE_CAP,
        OVER_SYMBOL_CAP,
        PRICE_DEVIATION,
        TOKEN_NOT_ALLOWLISTED,
        // terminal outcomes after review
        OWNER_APPROVED,
        OWNER_REJECTED,
        REVIEW_EXPIRED
    }

    struct AgentPolicy {
        bool registered;
        uint256 perTradeCap; // hard cap for one trade (USDC notional)
        uint256 symbolCap; // hard cumulative cap per symbol
        uint256 dailyCap; // rolling-24h executed cap (soft: REVIEW)
        uint256 approvalThreshold; // notional >= threshold needs owner approval
        uint16 maxDeviationBps; // max |quote - reference| / reference, in bps
        uint8 minEvidence; // distinct evidence IDs required to ALLOW
        bool allowlistEnabled;
    }

    struct Intent {
        uint256 id;
        address agent;
        address token; // tokenized stock token
        uint256 notional; // USDC in
        uint256 refPrice; // evidence reference price, USDC per share * 1e6
        bytes32 evidenceDigest;
        uint256 evidenceCount;
        uint256 filledOut; // stock tokens received (0 until executed)
        Decision decision;
        Reason reason;
        Status status;
        bool contradictionFlagged;
        uint256 createdAt;
        uint256 decidedAt;
        bytes32 prevReceiptHash;
        bytes32 receiptHash;
    }

    // ------------------------------------------------------------------ state

    uint256 public constant MAX_EVIDENCE = 16;
    uint256 public constant WINDOW = 1 days;
    uint256 public constant BPS = 10_000;

    IERC20 public immutable usdc;
    IStockAMM public immutable amm;
    address public owner;
    bool public paused;
    uint256 public reviewTimeout;

    uint256 public nextIntentId;
    bytes32 public lastReceiptHash;

    mapping(address => AgentPolicy) public policies;
    mapping(address => mapping(address => bool)) public tokenAllowlist;
    mapping(uint256 => Intent) public intents;
    mapping(bytes32 => bool) public evidenceSpent;
    mapping(address => mapping(address => uint256)) public symbolSpent; // agent => token => cumulative executed notional
    mapping(address => uint256) public windowStart;
    mapping(address => uint256) public windowExecuted;

    // ----------------------------------------------------------------- events

    event PolicySet(address indexed agent, uint256 perTradeCap, uint256 symbolCap, uint256 dailyCap, uint256 approvalThreshold, uint16 maxDeviationBps, uint8 minEvidence);
    event TokenAllowlisted(address indexed agent, address indexed token, bool allowed);
    event IntentCreated(uint256 indexed id, address indexed agent, address indexed token, uint256 notional, uint256 refPrice);
    event DecisionRecorded(uint256 indexed id, Decision decision, Reason reason, bytes32 receiptHash);
    event TradeExecuted(uint256 indexed id, address indexed agent, address indexed token, uint256 notional, uint256 filledOut);
    event Refunded(uint256 indexed id, address indexed agent, uint256 amount, Reason reason);
    event ContradictionFlagged(uint256 indexed id, address indexed verifier);
    event Paused(bool paused);

    // ----------------------------------------------------------------- errors

    error NotOwner();
    error NotRegistered();
    error Paused_();
    error BadInput();
    error TransferFailed();
    error NotEscrowed();
    error NotExpired();

    constructor(address usdc_, address amm_, uint256 reviewTimeout_) {
        usdc = IERC20(usdc_);
        amm = IStockAMM(amm_);
        owner = msg.sender;
        reviewTimeout = reviewTimeout_;
        nextIntentId = 1;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // ------------------------------------------------------------- admin (owner)

    function setPolicy(
        address agent,
        uint256 perTradeCap,
        uint256 symbolCap,
        uint256 dailyCap,
        uint256 approvalThreshold,
        uint16 maxDeviationBps,
        uint8 minEvidence,
        bool allowlistEnabled
    ) external onlyOwner {
        policies[agent] = AgentPolicy({
            registered: true,
            perTradeCap: perTradeCap,
            symbolCap: symbolCap,
            dailyCap: dailyCap,
            approvalThreshold: approvalThreshold,
            maxDeviationBps: maxDeviationBps,
            minEvidence: minEvidence,
            allowlistEnabled: allowlistEnabled
        });
        emit PolicySet(agent, perTradeCap, symbolCap, dailyCap, approvalThreshold, maxDeviationBps, minEvidence);
    }

    function setTokenAllowlist(address agent, address token, bool allowed) external onlyOwner {
        tokenAllowlist[agent][token] = allowed;
        emit TokenAllowlisted(agent, token, allowed);
    }

    function setPaused(bool p) external onlyOwner {
        paused = p;
        emit Paused(p);
    }

    // ------------------------------------------------------------ agent entry

    /// @notice Submit a trade intent with its evidence bundle. USDC is pulled
    ///         into escrow first; the decision then executes, holds, or
    ///         refunds it. `refPrice` is the evidence reference price (USDC
    ///         per share, 6 decimals) the agent claims from its price
    ///         evidence; the gate cross-checks the AMM quote against it.
    function submitIntent(
        address token,
        uint256 notional,
        uint256 refPrice,
        bytes32[] calldata evidenceIds,
        bytes32 evidenceDigest
    ) external returns (uint256 id) {
        if (paused) revert Paused_();
        AgentPolicy storage pol = policies[msg.sender];
        if (!pol.registered) revert NotRegistered();
        if (token == address(0) || notional == 0 || refPrice == 0) revert BadInput();
        if (evidenceIds.length > MAX_EVIDENCE) revert BadInput();

        if (!usdc.transferFrom(msg.sender, address(this), notional)) revert TransferFailed();

        id = nextIntentId++;
        Intent storage it = intents[id];
        it.id = id;
        it.agent = msg.sender;
        it.token = token;
        it.notional = notional;
        it.refPrice = refPrice;
        it.evidenceDigest = evidenceDigest;
        it.evidenceCount = evidenceIds.length;
        it.createdAt = block.timestamp;
        emit IntentCreated(id, msg.sender, token, notional, refPrice);

        _evaluate(id, evidenceIds);
    }

    /// @notice A verifier (any caller) flags contradictory evidence, e.g. the
    ///         Coinbase API NAV and the Chainlink feed disagree. Only moves
    ///         a still-escrowed intent's reason; executed/refunded intents
    ///         are terminal and ignore flags.
    function flagContradiction(uint256 id) external {
        Intent storage it = intents[id];
        if (it.status != Status.ESCROWED) revert NotEscrowed();
        it.contradictionFlagged = true;
        it.reason = Reason.EVIDENCE_CONTRADICTION;
        emit ContradictionFlagged(id, msg.sender);
    }

    // ------------------------------------------------------------ owner review

    function approveIntent(uint256 id) external onlyOwner {
        Intent storage it = intents[id];
        if (it.status != Status.ESCROWED) revert NotEscrowed();
        it.decision = Decision.ALLOW;
        it.reason = Reason.OWNER_APPROVED;
        it.decidedAt = block.timestamp;
        _recordReceipt(it);
        emit DecisionRecorded(id, Decision.ALLOW, Reason.OWNER_APPROVED, it.receiptHash);
        _execute(it);
    }

    function rejectIntent(uint256 id) external onlyOwner {
        Intent storage it = intents[id];
        if (it.status != Status.ESCROWED) revert NotEscrowed();
        it.decision = Decision.BLOCK;
        it.reason = Reason.OWNER_REJECTED;
        it.decidedAt = block.timestamp;
        _recordReceipt(it);
        emit DecisionRecorded(id, Decision.BLOCK, Reason.OWNER_REJECTED, it.receiptHash);
        _refund(it, Reason.OWNER_REJECTED);
    }

    /// @notice Anyone may expire a review that sat past the timeout; funds
    ///         return to the agent. Keeps escrow from ever being stuck.
    function expireIntent(uint256 id) external {
        Intent storage it = intents[id];
        if (it.status != Status.ESCROWED) revert NotEscrowed();
        if (block.timestamp < it.createdAt + reviewTimeout) revert NotExpired();
        it.decision = Decision.BLOCK;
        it.reason = Reason.REVIEW_EXPIRED;
        it.decidedAt = block.timestamp;
        _recordReceipt(it);
        emit DecisionRecorded(id, Decision.BLOCK, Reason.REVIEW_EXPIRED, it.receiptHash);
        _refund(it, Reason.REVIEW_EXPIRED);
    }

    // -------------------------------------------------------------- evaluation

    function _evaluate(uint256 id, bytes32[] calldata evidenceIds) internal {
        Intent storage it = intents[id];
        AgentPolicy storage pol = policies[it.agent];

        // ---- evidence integrity (hard rules first) ----
        Reason evReason = _checkEvidence(evidenceIds, it.evidenceDigest);
        if (evReason != Reason.NONE) return _decide(it, Decision.BLOCK, evReason);

        // ---- hard policy rules ----
        if (pol.allowlistEnabled && !tokenAllowlist[it.agent][it.token]) {
            return _decide(it, Decision.BLOCK, Reason.TOKEN_NOT_ALLOWLISTED);
        }
        if (it.notional > pol.perTradeCap) return _decide(it, Decision.BLOCK, Reason.OVER_TRADE_CAP);
        if (symbolSpent[it.agent][it.token] + it.notional > pol.symbolCap) {
            return _decide(it, Decision.BLOCK, Reason.OVER_SYMBOL_CAP);
        }
        // Price sanity: the AMM quote must imply a price within tolerance of
        // the evidence reference price.
        if (!_priceOk(it.token, it.notional, it.refPrice, pol.maxDeviationBps)) {
            return _decide(it, Decision.BLOCK, Reason.PRICE_DEVIATION);
        }

        // ---- soft rules ----
        if (evidenceIds.length < pol.minEvidence) return _decide(it, Decision.REVIEW, Reason.INSUFFICIENT_EVIDENCE);
        if (it.notional >= pol.approvalThreshold) return _decide(it, Decision.REVIEW, Reason.OWNER_APPROVAL_REQUIRED);
        _rollWindow(it.agent);
        if (windowExecuted[it.agent] + it.notional > pol.dailyCap) {
            return _decide(it, Decision.REVIEW, Reason.DAILY_CAP_REVIEW);
        }

        // Spend the evidence only on ALLOW, so a REVIEW intent's bundle can
        // be topped up and re-submitted without burning its evidence.
        for (uint256 i = 0; i < evidenceIds.length; i++) {
            evidenceSpent[evidenceIds[i]] = true;
        }
        _decide(it, Decision.ALLOW, Reason.OK);
    }

    /// @notice Returns Reason.NONE when the bundle is intact and unspent.
    function _checkEvidence(bytes32[] calldata evidenceIds, bytes32 digest) internal view returns (Reason) {
        if (evidenceIds.length == 0) return Reason.NO_EVIDENCE;
        if (keccak256(abi.encodePacked(evidenceIds)) != digest) return Reason.EVIDENCE_DIGEST_MISMATCH;
        for (uint256 i = 0; i < evidenceIds.length; i++) {
            if (evidenceSpent[evidenceIds[i]]) return Reason.EVIDENCE_REUSED;
            for (uint256 j = i + 1; j < evidenceIds.length; j++) {
                if (evidenceIds[i] == evidenceIds[j]) return Reason.DUPLICATE_EVIDENCE;
            }
        }
        return Reason.NONE;
    }

    /// @notice quote = shares out (18dp token); implied price (USDC 6dp per
    ///         share) = notional * 1e18 / out. True when within tolerance.
    function _priceOk(address token, uint256 notional, uint256 refPrice, uint16 maxDeviationBps) internal view returns (bool) {
        uint256 out = amm.quote(token, notional);
        if (out == 0) return false;
        uint256 implied = (notional * 1e18) / out;
        uint256 diff = implied > refPrice ? implied - refPrice : refPrice - implied;
        return diff * BPS <= refPrice * maxDeviationBps;
    }

    function _decide(Intent storage it, Decision d, Reason r) internal {
        it.decision = d;
        it.reason = r;
        it.decidedAt = block.timestamp;
        _recordReceipt(it);
        emit DecisionRecorded(it.id, d, r, it.receiptHash);
        if (d == Decision.ALLOW) {
            _execute(it);
        } else if (d == Decision.REVIEW) {
            it.status = Status.ESCROWED;
        } else {
            _refund(it, r);
        }
    }

    function _execute(Intent storage it) internal {
        it.status = Status.EXECUTED;
        symbolSpent[it.agent][it.token] += it.notional;
        _rollWindow(it.agent);
        windowExecuted[it.agent] += it.notional;
        if (!usdc.approve(address(amm), it.notional)) revert TransferFailed();
        uint256 out = amm.buy(it.token, it.notional, 0, it.agent);
        it.filledOut = out;
        emit TradeExecuted(it.id, it.agent, it.token, it.notional, out);
    }

    function _refund(Intent storage it, Reason r) internal {
        it.status = Status.REFUNDED;
        if (!usdc.transfer(it.agent, it.notional)) revert TransferFailed();
        emit Refunded(it.id, it.agent, it.notional, r);
    }

    function _recordReceipt(Intent storage it) internal {
        it.prevReceiptHash = lastReceiptHash;
        it.receiptHash = keccak256(
            abi.encode(
                lastReceiptHash,
                it.id,
                it.agent,
                it.token,
                it.notional,
                it.refPrice,
                it.evidenceDigest,
                uint8(it.decision),
                uint8(it.reason),
                block.timestamp
            )
        );
        lastReceiptHash = it.receiptHash;
    }

    function _rollWindow(address agent) internal {
        if (block.timestamp >= windowStart[agent] + WINDOW) {
            windowStart[agent] = block.timestamp;
            windowExecuted[agent] = 0;
        }
    }

    // ------------------------------------------------------------------- views

    function getIntent(uint256 id) external view returns (Intent memory) {
        return intents[id];
    }
}
