# Build-in-public drafts (X, @bearbaba168, tag @buildonbase)

## Post 1 — 09/12 (kickoff, Sepolia live) — Pham đăng trên @bearbaba168

Building StockGate for @buildonbase Stocks Maxxing 🧵

AI agents can already buy tokenized stocks on Base. What they can't do is prove a trade was safe before it executed.

StockGate is a pre-trade verification gate: live price evidence (Coinbase Tokenized Stocks API + Chainlink NAV) → budget & position limits → owner approval for large orders → ALLOW / REVIEW / BLOCK, every decision receipt-chained onchain.

Day 1 done: live on Base Sepolia. 12 agent intents decided onchain today — clean buys filled, split orders BLOCKed at the per-symbol cap, stale-price evidence BLOCKed on deviation, thin evidence held for owner approval.

Gate: 0xD982083ea3ae470DEF884f74DcccAFd48Be39497
Dashboard: bearbaba.github.io/base-stocks-maxxing/dashboard/
Code: github.com/bearbaba/base-stocks-maxxing

Demo video next.

## Post 2 — 10/12 (testnet live)

StockGate is live on Base Sepolia.

The agent pulls real NAV prices for Coinbase tokenized stocks, builds an evidence bundle, and the gate decides onchain:
• clean buy → ALLOW, filled
• split orders → BLOCK at the per-symbol cap
• stale price evidence → BLOCK on deviation
• thin evidence → REVIEW until the owner approves

Every decision is receipt-chained. Demo video next.

## Submission post — 11/12 (with video)

StockGate — evidence-gated tokenized-stock trading for AI agents on Base.

Agents submit trade intents with verifiable price evidence. The gate checks evidence integrity, price sanity vs live NAV, per-trade/per-symbol/daily caps and owner approval — then ALLOW, REVIEW or BLOCK, with a receipt-chained audit trail.

Built for @buildonbase Stocks Maxxing, Agentic Stock Finance track. Demo 👇
