# StockGate demo evidence

Run: 2026-12-08T14:04:10.790Z · chainId 31337 · gate 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0

| # | Scenario | Symbol | Notional (USDC) | Decision | Reason | Filled (shares) | Tx |
|---|----------|--------|----------------:|----------|--------|---------------:|----|
| 1 | Clean buy, full evidence | ANTc | 100 | ALLOW | OK | 0.8640428565256837 | 0x80d9d4b345bb58aef9ab0caf93d3f510225f4d4b12f85639a64dd73ef0a012ff |
| 2 | Clean buy, second symbol | CRCLc | 120 | ALLOW | OK | 2.6169447170428524 | 0x50f61a269fb95c9df6fcb64be0ded2b4a7b5c5f0d695a1d03fd438b5fd9a4cbc |
| 3 | Split order 1/3 (REVIEW: approval) | ANTc | 300 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0x12e579fdcd893b5680856e3f7322a4fbfc4913bd2b3fbc2a2753f122205aac7a |
| 4 | Split order 2/3 (REVIEW: approval) | ANTc | 300 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0x48b52018671f8c85b7e073bf8f1b35ea3b9abc2681dd40285cfb92b963c016fb |
| 5 | Split order 3/3 (expect BLOCK symbol cap) | ANTc | 300 | BLOCK | OVER_SYMBOL_CAP | 0 | 0x0fcf648a3298d5223d72223b6879a8564fd8a2c45338d5be36984383f49ee675 |
| 6 | Stale price evidence (expect BLOCK deviation) | ANTc | 50 | BLOCK | PRICE_DEVIATION | 0 | 0x56116165b2d8a98acfa7b6b8ca5b993497463db72a98a02409f9370f8965a8e9 |
| 7 | Thin evidence (expect REVIEW) | TSLAc | 80 | REVIEW | INSUFFICIENT_EVIDENCE | 0 | 0xf5633e1ff582eee98733e01ac4ce817119ed044d3d22651a6edacb82e99d18e1 |
| 8 | Owner approved thin-evidence intent | TSLAc | 80 | ALLOW | OWNER_APPROVED | 0.2205296571039494 | - |
| 9 | Large intent (expect REVIEW approval) | CRCLc | 400 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0xe9886e2faa64aa00fc5b38adee8154b6f27aa7d4f71e0c55e256253a7ae1325a |
| 10 | Owner rejected large intent | CRCLc | 400 | BLOCK | OWNER_REJECTED | 0 | - |
| 11 | Duplicate evidence (expect BLOCK) | TSLAc | 60 | BLOCK | DUPLICATE_EVIDENCE | 0 | 0xd3d1e2a766f5b19897a553b7c60fba378d46184d2b82e5321023cac3a5349967 |

Receipt chain head: 0x49ceaee2eaa0b37c450a11a1c9cc5f33bca84b51c653d164c58b862d8e742e4d

Evidence bundles are built from live Coinbase Tokenized Stocks API records
plus Chainlink NAV feed reads on Base mainnet (read-only). Execution on
Base Sepolia uses mock stock tokens seeded at the live NAV prices.
