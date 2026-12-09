const { expect } = require("chai");
const { ethers } = require("hardhat");
async function increaseTime(seconds) {
  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);
}

// Decision: NONE=0 ALLOW=1 REVIEW=2 BLOCK=3
// Status:   NONE=0 ESCROWED=1 EXECUTED=2 REFUNDED=3
// Reason:   NONE=0 OK=1 INSUFFICIENT_EVIDENCE=2 OWNER_APPROVAL_REQUIRED=3
//           DAILY_CAP_REVIEW=4 EVIDENCE_CONTRADICTION=5 NO_EVIDENCE=6
//           EVIDENCE_DIGEST_MISMATCH=7 DUPLICATE_EVIDENCE=8 EVIDENCE_REUSED=9
//           OVER_TRADE_CAP=10 OVER_SYMBOL_CAP=11 PRICE_DEVIATION=12
//           TOKEN_NOT_ALLOWLISTED=13 OWNER_APPROVED=14 OWNER_REJECTED=15
//           REVIEW_EXPIRED=16

const U = (n) => ethers.parseUnits(String(n), 6); // USDC 6dp
const S = (n) => ethers.parseUnits(String(n), 18); // stock 18dp
const ev = (label) => ethers.keccak256(ethers.toUtf8Bytes(label));
const digestOf = (ids) => ethers.keccak256(ethers.solidityPacked(ids.map(() => "bytes32"), ids));

describe("StockGate", function () {
  let owner, agent, stranger;
  let usdc, amm, gate, aapl, nvda;
  const AAPL_PRICE = U(250); // $250/share
  const NVDA_PRICE = U(180);

  beforeEach(async function () {
    [owner, agent, stranger] = await ethers.getSigners();

    usdc = await (await ethers.getContractFactory("MockUSD")).deploy();
    amm = await (await ethers.getContractFactory("MockStockAMM")).deploy(await usdc.getAddress());
    gate = await (await ethers.getContractFactory("StockGate")).deploy(
      await usdc.getAddress(),
      await amm.getAddress(),
      3600 // 1h review timeout
    );
    aapl = await (await ethers.getContractFactory("MockStockToken")).deploy("Apple Inc. (Coinbase Tokenized Stock)", "AAPLc");
    nvda = await (await ethers.getContractFactory("MockStockToken")).deploy("NVIDIA Corp (Coinbase Tokenized Stock)", "NVDAc");

    await amm.setPrice(await aapl.getAddress(), AAPL_PRICE);
    await amm.setPrice(await nvda.getAddress(), NVDA_PRICE);
    await aapl.mint(await amm.getAddress(), S(10000));
    await nvda.mint(await amm.getAddress(), S(10000));

    // Policy: per-trade 500, per-symbol 800, daily 1000, approval >= 300,
    // deviation <= 200bps, min 3 evidence, allowlist on.
    await gate.setPolicy(agent.address, U(500), U(800), U(1000), U(300), 200, 3, true);
    await gate.setTokenAllowlist(agent.address, await aapl.getAddress(), true);
    await gate.setTokenAllowlist(agent.address, await nvda.getAddress(), true);

    await usdc.mint(agent.address, U(100000));
    await usdc.connect(agent).approve(await gate.getAddress(), ethers.MaxUint256);
  });

  async function submit(token, notional, refPrice, labels) {
    const ids = labels.map(ev);
    const tx = await gate.connect(agent).submitIntent(await token.getAddress(), notional, refPrice, ids, digestOf(ids));
    const rc = await tx.wait();
    const id = await gate.nextIntentId() - 1n;
    return { id, rc };
  }

  it("ALLOW: clean intent executes and fills stock to the agent", async function () {
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["api-nav", "chainlink-feed", "quote-check"]);
    const it = await gate.getIntent(id);
    expect(it.decision).to.equal(1n); // ALLOW
    expect(it.reason).to.equal(1n); // OK
    expect(it.status).to.equal(2n); // EXECUTED
    expect(it.filledOut).to.equal(S("0.4")); // 100/250
    expect(await aapl.balanceOf(agent.address)).to.equal(S("0.4"));
    expect(await usdc.balanceOf(await gate.getAddress())).to.equal(0n);
  });

  it("BLOCK: no evidence refunds immediately", async function () {
    const before = await usdc.balanceOf(agent.address);
    const tx = await gate.connect(agent).submitIntent(await aapl.getAddress(), U(50), AAPL_PRICE, [], ethers.ZeroHash);
    await tx.wait();
    const it = await gate.getIntent(1n);
    expect(it.decision).to.equal(3n); // BLOCK
    expect(it.reason).to.equal(6n); // NO_EVIDENCE
    expect(it.status).to.equal(3n); // REFUNDED
    expect(await usdc.balanceOf(agent.address)).to.equal(before);
  });

  it("BLOCK: duplicate evidence IDs", async function () {
    const { id } = await submit(aapl, U(50), AAPL_PRICE, ["dup", "dup", "x"]);
    const it = await gate.getIntent(id);
    expect(it.decision).to.equal(3n);
    expect(it.reason).to.equal(8n); // DUPLICATE_EVIDENCE
  });

  it("BLOCK: digest mismatch", async function () {
    const ids = ["a", "b", "c"].map(ev);
    await gate.connect(agent).submitIntent(await aapl.getAddress(), U(50), AAPL_PRICE, ids, ev("wrong"));
    const it = await gate.getIntent(1n);
    expect(it.reason).to.equal(7n); // EVIDENCE_DIGEST_MISMATCH
  });

  it("BLOCK: evidence reuse across intents", async function () {
    await submit(aapl, U(50), AAPL_PRICE, ["e1", "e2", "e3"]);
    const { id } = await submit(aapl, U(50), AAPL_PRICE, ["e1", "e4", "e5"]);
    const it = await gate.getIntent(id);
    expect(it.reason).to.equal(9n); // EVIDENCE_REUSED
  });

  it("BLOCK: over per-trade cap", async function () {
    const { id } = await submit(aapl, U(501), AAPL_PRICE, ["a", "b", "c"]);
    expect((await gate.getIntent(id)).reason).to.equal(10n); // OVER_TRADE_CAP
  });

  it("BLOCK: split orders still hit the per-symbol cumulative cap", async function () {
    await submit(aapl, U(300), AAPL_PRICE, ["s1", "s2", "s3"]); // REVIEW (>=300) -> approve to execute
    await gate.approveIntent(1n);
    await submit(aapl, U(300), AAPL_PRICE, ["s4", "s5", "s6"]);
    await gate.approveIntent(2n);
    // 600 executed; next 300 would reach 900 > 800 symbol cap
    const { id } = await submit(aapl, U(300), AAPL_PRICE, ["s7", "s8", "s9"]);
    const it = await gate.getIntent(id);
    expect(it.decision).to.equal(3n);
    expect(it.reason).to.equal(11n); // OVER_SYMBOL_CAP
  });

  it("BLOCK: venue price deviates from evidence reference price", async function () {
    await amm.setPrice(await aapl.getAddress(), U(260)); // +4% vs evidence 250, tolerance 2%
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["a", "b", "c"]);
    const it = await gate.getIntent(id);
    expect(it.decision).to.equal(3n);
    expect(it.reason).to.equal(12n); // PRICE_DEVIATION
    expect(await aapl.balanceOf(agent.address)).to.equal(0n);
  });

  it("BLOCK: token not on allowlist", async function () {
    const tsla = await (await ethers.getContractFactory("MockStockToken")).deploy("Tesla Inc (Coinbase Tokenized Stock)", "TSLAc");
    await amm.setPrice(await tsla.getAddress(), U(400));
    await tsla.mint(await amm.getAddress(), S(1000));
    const { id } = await submit(tsla, U(100), U(400), ["a", "b", "c"]);
    expect((await gate.getIntent(id)).reason).to.equal(13n); // TOKEN_NOT_ALLOWLISTED
  });

  it("REVIEW: insufficient evidence escrows; owner approve executes", async function () {
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["only-one", "only-two"]);
    let it = await gate.getIntent(id);
    expect(it.decision).to.equal(2n); // REVIEW
    expect(it.reason).to.equal(2n); // INSUFFICIENT_EVIDENCE
    expect(it.status).to.equal(1n); // ESCROWED
    expect(await usdc.balanceOf(await gate.getAddress())).to.equal(U(100));

    await gate.approveIntent(id);
    it = await gate.getIntent(id);
    expect(it.status).to.equal(2n); // EXECUTED
    expect(it.reason).to.equal(14n); // OWNER_APPROVED
    expect(await aapl.balanceOf(agent.address)).to.equal(S("0.4"));
  });

  it("REVIEW: notional at approval threshold; owner reject refunds", async function () {
    const before = await usdc.balanceOf(agent.address);
    const { id } = await submit(nvda, U(300), NVDA_PRICE, ["a", "b", "c"]);
    let it = await gate.getIntent(id);
    expect(it.reason).to.equal(3n); // OWNER_APPROVAL_REQUIRED
    await gate.rejectIntent(id);
    it = await gate.getIntent(id);
    expect(it.status).to.equal(3n); // REFUNDED
    expect(it.reason).to.equal(15n); // OWNER_REJECTED
    expect(await usdc.balanceOf(agent.address)).to.equal(before);
  });

  it("REVIEW: daily cap reached", async function () {
    // Raise symbol caps out of the way by using two symbols.
    await submit(aapl, U(250), AAPL_PRICE, ["d1", "d2", "d3"]); // ALLOW, 250
    await submit(nvda, U(250), NVDA_PRICE, ["d4", "d5", "d6"]); // ALLOW, 500 total
    await submit(aapl, U(250), AAPL_PRICE, ["d7", "d8", "d9"]); // ALLOW, 750
    const { id } = await submit(nvda, U(250), NVDA_PRICE, ["d10", "d11", "d12"]); // 1000 = cap, not over
    expect((await gate.getIntent(id)).decision).to.equal(1n);
    const next = await submit(aapl, U(10), AAPL_PRICE, ["d13", "d14", "d15"]); // would pass 1000
    const it = await gate.getIntent(next.id);
    expect(it.decision).to.equal(2n);
    expect(it.reason).to.equal(4n); // DAILY_CAP_REVIEW
  });

  it("REVIEW expiry refunds after timeout", async function () {
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["only"]);
    await expect(gate.expireIntent(id)).to.be.revertedWithCustomError(gate, "NotExpired");
    await increaseTime(3601);
    await gate.connect(stranger).expireIntent(id);
    const it = await gate.getIntent(id);
    expect(it.status).to.equal(3n);
    expect(it.reason).to.equal(16n); // REVIEW_EXPIRED
  });

  it("contradiction flag sticks on escrowed intents only", async function () {
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["only"]);
    await gate.connect(stranger).flagContradiction(id);
    const it = await gate.getIntent(id);
    expect(it.contradictionFlagged).to.equal(true);
    expect(it.reason).to.equal(5n); // EVIDENCE_CONTRADICTION
    await gate.approveIntent(id);
    await expect(gate.flagContradiction(id)).to.be.revertedWithCustomError(gate, "NotEscrowed");
  });

  it("receipt hashes chain across decisions", async function () {
    await submit(aapl, U(50), AAPL_PRICE, ["r1", "r2", "r3"]);
    await submit(nvda, U(50), NVDA_PRICE, ["r4", "r5", "r6"]);
    const i1 = await gate.getIntent(1n);
    const i2 = await gate.getIntent(2n);
    expect(i1.prevReceiptHash).to.equal(ethers.ZeroHash);
    expect(i2.prevReceiptHash).to.equal(i1.receiptHash);
    expect(await gate.lastReceiptHash()).to.equal(i2.receiptHash);
  });

  it("unregistered agent cannot submit; paused gate rejects", async function () {
    await usdc.mint(stranger.address, U(1000));
    await usdc.connect(stranger).approve(await gate.getAddress(), U(1000));
    const ids = ["a", "b", "c"].map(ev);
    await expect(
      gate.connect(stranger).submitIntent(await aapl.getAddress(), U(10), AAPL_PRICE, ids, digestOf(ids))
    ).to.be.revertedWithCustomError(gate, "NotRegistered");

    await gate.setPaused(true);
    await expect(
      gate.connect(agent).submitIntent(await aapl.getAddress(), U(10), AAPL_PRICE, ids, digestOf(ids))
    ).to.be.revertedWithCustomError(gate, "Paused_");
  });

  it("owner cannot redirect escrow: approve fills the agent, reject refunds the agent", async function () {
    const { id } = await submit(aapl, U(100), AAPL_PRICE, ["only"]);
    const ownerUsdcBefore = await usdc.balanceOf(owner.address);
    await gate.approveIntent(id);
    expect(await usdc.balanceOf(owner.address)).to.equal(ownerUsdcBefore);
    expect(await aapl.balanceOf(owner.address)).to.equal(0n);
    expect(await aapl.balanceOf(agent.address)).to.equal(S("0.4"));
  });
});
