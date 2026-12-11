# StockGate — Gói nộp Base Stocks Maxxing (Agentic Stock Finance)

Hạn cứng: **23:59 UTC 12/12/2026 = 06:59 VN 13/12/2026**. Kế hoạch: đăng bài X ngày 11/12, điền form 12/12 trước 20:00 VN.
Thể lệ chuẩn: https://www.base.org/stocksmaxxing + /rules (đọc lại 11/12/2026). Nộp đủ hai phần: (1) bài X công khai có video demo, tag @buildonbase; (2) form chính thức liên kết trên trang Quest gồm link bài X + track. Bài nộp chỉ hoàn tất khi Sponsor nhận được form.

## 1. Video demo

- YouTube (kênh Mạnh huy @Huymtc202): **<<VIDEO_LINK>>** — tải lên bằng Chrome của Pham (metadata sẵn ở mục dưới; video 125,6 giây, 1280×720, loudnorm −14,96 LUFS).
- Link công khai dự phòng (phát được ngay, dùng khi YouTube chậm/chặn): https://github.com/bearbaba/base-stocks-maxxing/releases/download/v1.0.0/stockgate-demo.mp4
- File gốc: `video/stockgate-demo.mp4` (1280×720, giọng đọc tiếng Anh + phụ đề đốt sẵn, khung hình đã kiểm tra bằng mắt).
- Nội dung: hook → bằng chứng giá thật (Coinbase Tokenized Stocks API + Chainlink NAV khớp $45.1466 cho CRCLc) → 3 ca trực tiếp trên Base Sepolia ngày 11/12/2026 → khung verify tính lại receipt hash → kết.
- Ca trực tiếp trong video (bằng chứng đầy đủ: `docs/VIDEO_DEMO_RUN.json`, mục "Video demo run" trong `docs/DEMO_EVIDENCE.md`):
  - Intent **#62** CRCLc $50 → **ALLOW/OK**, filled 1.1075 shares, tx `0x711ecaed77533f52b6695506092e0f31393db0f5f11d2bb170e5d9ab32800586`
  - Intent **#63** TSLAc $80, bằng chứng mỏng (2/4) → **REVIEW/INSUFFICIENT_EVIDENCE** → chủ duyệt tx `0x4c8daa077ead62b31b2a9d56cf2d4fca2b21b40d27e3fb2867e07e93dd7d529a` → **ALLOW/OWNER_APPROVED**, filled 0.2327 shares, submit tx `0x54a81281dada5415fcbe4bacbc2c5d0aee9752370972c97f2136c74095607d3f`
  - Intent **#64** ANTc $50, giá bằng chứng $103.81 so với giá venue $113.90 (lệch 8,9% > trần 2%) → **BLOCK/PRICE_DEVIATION**, filled 0, hoàn escrow, tx `0xe6ae24c5dad7f7f0e5b7fdf1860bb37dd9269c2453ef38bef7b2803673499180`
  - Receipt #62–#64 tính lại khớp 3/3 bằng công thức `keccak256(abi.encode(prevReceiptHash, id, agent, token, notional, refPrice, evidenceDigest, decision, reason, decidedAt))`; head = `lastReceiptHash()` = `0xcd7b39c5919430cc9f48dfbf3e4db0e25440b94d1504f943720538a533ea4113`.

### Metadata YouTube (kênh Mạnh huy @Huymtc202)

- **Title:** StockGate — Evidence-Gated Tokenized-Stock Trading for AI Agents | Base Stocks Maxxing Demo
- **Description:**
  Your AI agent can buy tokenized stocks on Base. Can it prove the trade was safe?

  StockGate is a pre-trade verification gate for AI agents trading tokenized stocks. Every trade intent carries an evidence bundle built from live sources — the Coinbase Tokenized Stocks API and Chainlink NAV feeds on Base mainnet. The gate escrows USDC, checks evidence integrity, price sanity vs live NAV (2% cap), per-trade / per-symbol / rolling-24h caps and owner approval, then records ALLOW, REVIEW or BLOCK with a receipt-chained audit trail.

  Live demo on Base Sepolia (testnet), 11/12/2026:
  - Intent #62: clean $50 CRCLc buy → ALLOW — tx 0x711ecaed77533f52b6695506092e0f31393db0f5f11d2bb170e5d9ab32800586
  - Intent #63: thin evidence → REVIEW, owner approves → ALLOW — tx 0x54a81281dada5415fcbe4bacbc2c5d0aee9752370972c97f2136c74095607d3f
  - Intent #64: stale price evidence (8.9% deviation) → BLOCK, escrow refunded — tx 0xe6ae24c5dad7f7f0e5b7fdf1860bb37dd9269c2453ef38bef7b2803673499180

  Dashboard (verify any decision yourself): https://bearbaba.github.io/base-stocks-maxxing/dashboard/?intent=64
  Code: https://github.com/bearbaba/base-stocks-maxxing
  Gate contract (Base Sepolia): https://sepolia.basescan.org/address/0xD982083ea3ae470DEF884f74DcccAFd48Be39497

  Built for Base Stocks Maxxing, Agentic Stock Finance track. Testnet execution with live mainnet price data. StockGate is a verification layer, not a broker: no US-user trading, no promised returns. Tokenized stocks referenced are Coinbase-issued certificates; holding a token is not direct share ownership and carries no voting rights.

  #Base #BuildOnBase #AIAgents #TokenizedStocks #Chainlink
- **Tags:** Base, BuildOnBase, AI agents, tokenized stocks, Chainlink, StockGate, Stocks Maxxing
- **Khai báo AI:** chọn "Yes, content is altered" / khai báo nội dung AI theo yêu cầu của YouTube (giọng đọc tổng hợp + hình dựng bằng chương trình; số liệu giao dịch là thật trên testnet).
- **Thumbnail:** kênh chưa xác minh số điện thoại nên dùng khung tự động từ cảnh hook (chữ "Can it prove the trade was safe?" ở giây 5) theo chuẩn kênh.

## 2. Bài X nộp bài (đăng trên @bearbaba168, qua Chrome của Pham; kiểm tra đúng tài khoản trước khi đăng)

Đăng dạng thread 4 post. Post 1 đính kèm video native nếu X nhận (video ~2:20–2:40; nếu X giới hạn độ dài, giữ link YouTube trong Post 1 — thể lệ chấp nhận video demo dạng Loom/link). Các post cách nhau vài phút, không đăng dồn.

**Post 1:**
StockGate — the seatbelt for stock-trading AI agents on Base 🧵

Agents can already buy tokenized stocks. StockGate makes them prove the trade is safe first: live price evidence → budget limits → owner approval → ALLOW / REVIEW / BLOCK, every decision receipt-chained onchain.

Demo (live on Base Sepolia): <<VIDEO_LINK>>
Built for @buildonbase Stocks Maxxing, Agentic Stock Finance track.

**Post 2:**
How it works: the agent builds an evidence bundle from the Coinbase Tokenized Stocks API + Chainlink NAV feeds on Base mainnet. The gate escrows USDC, checks evidence integrity, price sanity vs live NAV (2% cap), per-trade / per-symbol / daily caps — split orders still add up — then executes, holds for owner approval, or blocks and refunds.

**Post 3:**
Traction so far: 64 agent intents decided on Base Sepolia (60 ALLOW, 4 BLOCK), a fresh $20 intent every hour with live-NAV evidence, 27 contract tests green. Verify any decision yourself — the dashboard recomputes the receipt hash in your browser:
bearbaba.github.io/base-stocks-maxxing/dashboard/?intent=64
Gate: 0xD982083ea3ae470DEF884f74DcccAFd48Be39497

**Post 4:**
Built during Stocks Maxxing: StockGate.sol (price-deviation rule, per-symbol cumulative cap, receipt chain), the Coinbase + Chainlink evidence agent, Sepolia deployment, dashboard. Reused from my prior SpendGate work: the evidence-gating pattern, adapted from payments to stock trades. Code: github.com/bearbaba/base-stocks-maxxing
Testnet execution, live price data. A verification layer, not a broker.

## 3. Nội dung form chính thức

Form liên kết trên trang Quest (https://www.base.org/stocksmaxxing — nút Submit/Apply). Theo Rules §5, form gồm link bài X, track và các thông tin form yêu cầu; Rules §6.2 yêu cầu form mô tả rõ phần xây trong kỳ thi. Điền như sau (đối chiếu từng trường trên form thật khi nộp 12/12; trường nào form không có thì bỏ qua):

- **Project name:** StockGate
- **Track:** Agentic Stock Finance
- **X post link:** <<X_POST_LINK>> (link Post 1 của thread mục 2)
- **Video/demo link (nếu form hỏi riêng):** <<VIDEO_LINK>>
- **Project link / website:** https://bearbaba.github.io/base-stocks-maxxing/dashboard/
- **GitHub repo:** https://github.com/bearbaba/base-stocks-maxxing
- **Contract (Base Sepolia):** 0xD982083ea3ae470DEF884f74DcccAFd48Be39497 — https://sepolia.basescan.org/address/0xD982083ea3ae470DEF884f74DcccAFd48Be39497
- **Team / Team Representative:** Solo entrant — Pham Khai (Pham), Team Representative. Contact email: khaiptk1998@gmail.com. X: @bearbaba168.
- **What it does (mô tả ngắn):**
  StockGate is a pre-trade verification gate for AI agents that trade tokenized stocks on Base. Before any trade executes, the agent submits an evidence bundle built from live sources — the Coinbase Tokenized Stocks API and Chainlink NAV feeds on Base mainnet. The StockGate contract escrows the USDC and checks evidence integrity (count, digest, duplicates, reuse), price sanity against the live NAV (2% deviation cap), per-trade ($500), per-symbol cumulative ($800, so split orders still add up) and rolling-24h ($1,000) caps, plus a token allowlist. Clean trades ALLOW and fill immediately; thin-evidence, large or daily-cap trades REVIEW in escrow until the owner approves; unsafe trades BLOCK and refund. Every decision writes a receipt hash chained to the previous one, and the public dashboard recomputes any receipt in the browser. Live on Base Sepolia with 64 decided intents (60 ALLOW, 4 BLOCK) and 27 passing contract tests.
- **Built during the Quest Period (05/11–12/12/2026) — Rules §6.2 disclosure:**
  New in this contest: StockGate.sol (stock-trade policy engine with the price-deviation rule, per-symbol cumulative cap and receipt chain), MockStockToken/MockStockAMM testnet venue seeded at live NAV, the Coinbase Tokenized Stocks + Chainlink NAV evidence agent (agent/evidence.js), deploy/demo/traction scripts, the Base Sepolia deployment (2026-12-09), the hourly traction loop (64 intents), and the verify-a-decision dashboard. Reused from the entrant's prior work: the evidence-gating pattern (distinct evidence IDs, digest integrity, ALLOW/REVIEW/BLOCK with owner approval and escrow) from SpendGate (Aevum Builder Challenge #1) / SpendProof, adapted from stablecoin payments to stock trades (payee allowlist → token allowlist, purchase cap → per-symbol cap, plus the new price-deviation rule). No third-party code is copied.
- **Base integration:** Built on Base — gate contract and execution on Base Sepolia (testnet submissions are not judged less favorably per Rules §5); evidence reads live Coinbase Tokenized Stocks records and Chainlink NAV feeds on Base mainnet, read-only. The gate logic is venue-agnostic (IStockAMM interface) so the same policy engine can govern a mainnet venue.
- **Compliance notes (nếu form hỏi):** Testnet execution only; StockGate is a verification layer, not a broker or exchange. It does not offer securities, does not enable trading for US users, and makes no return promises. Tokenized stocks referenced are Coinbase-issued certificates; holding a token is not direct share ownership and carries no voting rights. Entrant is 18+, resident in Vietnam (not an OFAC-sanctioned region).
- **Build-in-public links (nếu form hỏi):** Post #2 https://x.com/bearbaba168/status/2131231010599956708 (+ Post #1 trên cùng tài khoản).

## 4. Checklist kiểm chứng trước khi nộp

- [ ] Video YouTube phát công khai được, phụ đề đốt sẵn đọc rõ, mô tả có link dashboard/repo (kiểm chứng bằng mắt sau tải).
- [ ] Bài X Post 1 công khai trên @bearbaba168, có video/link video, tag @buildonbase; thread đủ 4 post đúng thứ tự.
- [ ] Form: link X đúng Post 1; track = Agentic Stock Finance; mô tả phần xây trong kỳ thi khớp mục 3; đọc lại toàn bộ form sau khi gửi và lưu bằng chứng (ảnh chụp/trang xác nhận).
- [ ] Repo GitHub public, README hiển thị đúng; dashboard live đọc được contract; contract Sepolia mở được trên Basescan.
- [ ] Mọi số liệu ghi rõ testnet (Base Sepolia) vs dữ liệu giá thật mainnet đọc-chỉ; không tuyên bố bảo trợ của Base/Coinbase; không hứa lợi nhuận; ghi rõ không phục vụ US users.
- [ ] Team Representative: Pham (solo). Giải trả USDC trên Base sau xác minh thắng (Rules §§9–10): ví nhận thưởng chỉ cung cấp ở bước xác minh khi thắng, kèm W-8 và giấy tờ danh tính trong 7 ngày.
- [ ] Nộp trước 20:00 VN 12/12/2026, không chờ sát hạn 06:59 13/12.

## 5. Cần Pham xác nhận

1. **Ví nhận USDC trên Base khi thắng:** đề xuất ví chính của Pham `0x4c7cb73ac8f8999af21cfc9ff4cf2333a9508dcb`. Rules §9: địa chỉ ví chỉ cần ở bước xác minh người thắng (kèm W-8 + giấy tờ), nhưng nếu form hỏi ngay thì dùng ví này — **cần Pham xác nhận trước khi điền**.
2. Email liên hệ trong form: khaiptk1998@gmail.com (email thông báo thắng theo Rules §9) — xác nhận hộp thư này nhận được thư từ Coinbase/Base.
3. Sẵn sàng phản hồi xác minh trong 7 ngày nếu thắng (giấy tờ danh tính/tuổi/cư trú + W-8).
