# StockGate demo evidence

Run: 2026-12-09T02:18:47.253Z · chainId 84532 · gate 0xD982083ea3ae470DEF884f74DcccAFd48Be39497

| # | Scenario | Symbol | Notional (USDC) | Decision | Reason | Filled (shares) | Tx |
|---|----------|--------|----------------:|----------|--------|---------------:|----|
| 1 | Clean buy, full evidence | ANTc | 100 | ALLOW | OK | 0.8669643244180502 | 0x1d7cf9638156af66071e82dda055c22c2b97bce655d0a06b7876566abb257e0a |
| 2 | Clean buy, second symbol | CRCLc | 120 | ALLOW | OK | 2.591620422979665 | 0x912e6d108f22293ef58537bc6f5daffe39d9590a14984a11dd17e6e4948837bf |
| 3 | Split order 1/3 (REVIEW: approval) | ANTc | 300 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0x2bdbea6466eb6b5900ae97ddfd4ba246486eb5084e33c304fcb9437930f7d998 |
| 4 | Split order 2/3 (REVIEW: approval) | ANTc | 300 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0xd78854a427ccd8efb0ef625ee5029addff8fe19266310e2540c4850cc2b6aaca |
| 5 | Split order 3/3 (expect BLOCK symbol cap) | ANTc | 300 | BLOCK | OVER_SYMBOL_CAP | 0 | 0xc69d511f1c434228a4ef39b6dd510a3aba3d3ba0fba7e6b525b92cd5a0aeacca |
| 6 | Stale price evidence (expect BLOCK deviation) | ANTc | 50 | BLOCK | PRICE_DEVIATION | 0 | 0x996135dc75b70fec2b28aa34820f3490d65d51b1e976b5fb02d47cc805c92d77 |
| 7 | Thin evidence (expect REVIEW) | TSLAc | 80 | REVIEW | INSUFFICIENT_EVIDENCE | 0 | 0x71680d4cf1c4f7893debba10d0538175b47a755f954031ffc66adee8d4b6d7ee |
| 8 | Owner approved thin-evidence intent | TSLAc | 80 | ALLOW | OWNER_APPROVED | 0.2211074720506336 | - |
| 9 | Large intent (expect REVIEW approval) | CRCLc | 400 | REVIEW | OWNER_APPROVAL_REQUIRED | 0 | 0xec9420e8dbb99235b6e0e4100a864a764176080d8aa2d27aea8b2f34acf2389c |
| 10 | Owner rejected large intent | CRCLc | 400 | BLOCK | OWNER_REJECTED | 0 | 0x47ed8ee16775aa4408dbe924d9a1a2008563e444878909214eda8f3e245de158 |
| 11 | Duplicate evidence (expect BLOCK) | TSLAc | 60 | BLOCK | DUPLICATE_EVIDENCE | 0 | 0xa250ff0bc88e60c4deaebb99c6f650311878f5cf38f853f8456550b71874245c |

Receipt chain head after demo loop: 0xd3b928bbee06cb5b8c49e87c4fe3fa06008a85dcdd261c2073524a7309c32c00
Receipt chain head after owner-reject fix + 3 traction intents: 0x0c8765dda0a367659d850aa7bef60a607e5bdfae9d1b178d120222b84e165f5b

Evidence bundles are built from live Coinbase Tokenized Stocks API records
plus Chainlink NAV feed reads on Base mainnet (read-only). Execution on
Base Sepolia uses mock stock tokens seeded at the live NAV prices.

## Base Sepolia deployment (chainId 84532, 2026-12-09)

| Contract | Address | Deploy tx |
|---|---|---|
| StockGate | 0xD982083ea3ae470DEF884f74DcccAFd48Be39497 | 0x85edc243c7ada09743b2d69e1fb69a09baf1cdabff33d70cb517235b84aad229 |
| MockUSD (test USDC) | 0x0C2ce5EC0908090289F9a8c24e25c4785C9D6d3c | 0xa3de36bbd6d030f5780696a8de81765d0865e310d8f459c757d00e90c58f442b |
| MockStockAMM (venue) | 0x66B5c2682cfFDfCbA82988111b8c2C964891d018 | 0x27571e0d9763dd5c581c9648e8baa2aec1bc6bbe8d509913cf3cb8083508480f |
| ANTc mock (NAV $115.345) | 0xC84d80fC13C5E6c317575540C0EAb4c21Cc7887e | 0x19756760df90538e6c672e5913e3be78ef7216659f5fc1048175f5357715012f |
| CRCLc mock (NAV $46.30307719) | 0x24Dace104623CDf0B47E5b0394047048deF1F94E | 0x6c8db6e80d3ed2487124d90f86517c6ebfac5bbfa1fd29fb5da425ba1cdec0ae |
| TSLAc mock (NAV $361.815) | 0x49D9baE909ef9de0Da3767f8A8463f9e60E0F69B | 0xe1a461e7ee6ed87e18fcd2672068b804b3b6cda041d33d41fae5cd7ccafd0d23 |
| GOOGLc mock (NAV $283.82699611) | 0xF348B7a08249FF48d31bDA4b9447C9A50a130aA0 | 0x605dd9031b29c182513d2b8b034106b59923efacf6df256832707765f2ee40a4 |
| SNDKc mock (NAV $707.9925156) | 0x0F165999B3c6b6D6C88E1A44F5786D0e0Dc16b2D | 0xfcca680c7417de06ac15e2f2b9ae3f9e4a12f193569d20aa4130fd783a5ec434 |

- Owner/deployer: 0x5ca25dEE4373049BC99767Ea64644FC97a2b9CF0 · Agent: 0xFC9eD9C21195177759Ff17cf8B89E16C8599401b
- Faucet: OpenFaucet Base Sepolia, 0.01 ETH each — owner tx 0x6deedab7fb014cf3c1da67039c90dd9c7b028c2cb7d2fd52501ec2d2fb546ad0, agent tx 0x6d16ce81a379c86628893945202eb8ee9ef1a6a701b44fb9dbafb84f3d270c51.
- Policy onchain: per-trade $500, per-symbol cumulative $800, rolling-24h $1,000, owner approval >= $300, max deviation 200 bps, min evidence 3, token allowlist on.
- Explorer: https://sepolia.basescan.org/address/0xD982083ea3ae470DEF884f74DcccAFd48Be39497 (mirror: https://base-sepolia.blockscout.com/address/0xD982083ea3ae470DEF884f74DcccAFd48Be39497)
- Dashboard: https://bearbaba.github.io/base-stocks-maxxing/dashboard/
- Traction log: docs/TRACTION.md (scheduled agent intents with fresh live-NAV evidence).

## Verification notes

- All 12 intent receipt hashes recompute exactly from stored intent fields
  (keccak256 of prevReceiptHash, id, agent, token, notional, refPrice,
  evidenceDigest, decision, reason, decidedAt); chain head matches
  `lastReceiptHash()`.
- Transparency note: the first owner-reject attempt for intent #8 ran out of
  gas (tx 0x8f142ddfc6f02cd21546a8bb2a8170c1852cfa028d8f77e3bcb10dc693181c40,
  gasUsed == gasLimit), leaving the $400 escrowed. It was re-sent with an
  explicit gas limit (tx 0x47ed8ee16775aa4408dbe924d9a1a2008563e444878909214eda8f3e245de158):
  intent #8 is BLOCK/OWNER_REJECTED and the gate's USDC balance returned to 0.
  scripts/demo-loop.js now waits for approve/reject receipts with a gas buffer.
- A local-chain run of the same 9 scenarios passed on 2026-12-08
  (chainId 31337, receipt head 0x49ceaee2eaa0b37c450a11a1c9cc5f33bca84b51c653d164c58b862d8e742e4d);
  17/17 contract tests pass (`npm test`).

## Video demo run (11/12/2026, live for submission video)

Run: 2026-12-11T03:35:45.791Z · gate 0xD982083ea3ae470DEF884f74DcccAFd48Be39497 · receipt head after run: 0xcd7b39c5919430cc9f48dfbf3e4db0e25440b94d1504f943720538a533ea4113

| Intent | Case | Symbol | Notional | Decision | Reason | Filled | Tx |
|---:|---|---|---:|---|---|---:|---|
| 62 | ALLOW — clean buy, full evidence | CRCLc | 50 | ALLOW | OK | 1.1075022780214356 | 0x711ecaed77533f52b6695506092e0f31393db0f5f11d2bb170e5d9ab32800586 |
| 63 | REVIEW — thin evidence, owner approves | TSLAc | 80 | ALLOW | OWNER_APPROVED | 0.23270991375241182 | 0x54a81281dada5415fcbe4bacbc2c5d0aee9752370972c97f2136c74095607d3f |
| 64 | BLOCK — stale price evidence | ANTc | 50 | BLOCK | PRICE_DEVIATION | 0 | 0xe6ae24c5dad7f7f0e5b7fdf1860bb37dd9269c2453ef38bef7b2803673499180 |
