# Base Stocks Maxxing — Sprint Plan (Agentic Stock Finance)

Cập nhật: 09/12/2026 (Ngày 1 hoàn thành phần Muse — xem mục 6). Hạn nộp: **23:59 UTC 12/12/2026 = 06:59 VN 13/12/2026**.
Sản phẩm: **StockGate** — cổng kiểm chứng trước lệnh cho AI agent giao dịch cổ phiếu token hóa trên Base.

## 1. Thể lệ bắt buộc (kiểm chứng 08/12/2026 từ base.org/stocksmaxxing + /rules)

Nguồn: https://www.base.org/stocksmaxxing và https://www.base.org/stocksmaxxing/rules (đọc trực tiếp tối 08/12/2026).

- **Kỳ thi:** 05/11–12/12/2026 (Rules §2). Mọi bài nộp phải nhận trong kỳ thi; giờ UTC.
- **Hạn nộp chính xác:** FAQ trang chính thức: "complete the submission form by 11:59 PM UTC on December 12, 2026" → **06:59 VN 13/12/2026**. (Một số báo chí ghi 05/12 — thể lệ chính thức và FAQ hiện hành ghi 12/12; lấy 12/12 làm chuẩn, nộp sớm trước 12/12 cho an toàn.)
- **Cách nộp (Rules §5), đủ cả hai:**
  1. Đăng bài X công khai có video demo (ví dụ Loom) giải thích cách hoạt động, tag **@buildonbase**.
  2. Điền form nộp chính thức liên kết trên trang Quest, gồm link bài X và track.
  "A Submission is not complete until Sponsor receives the Submission Form."
- **Không cần đăng ký trước:** FAQ: "Didn't register? You can still submit."
- **Điều kiện (Rules §4):** cá nhân ≥18 tuổi, không cư trú nước bị OFAC trừng phạt; đội tối đa 5 người. Việt Nam không thuộc OFAC → **đủ điều kiện**. Đội phải cử Team Representative nhận giải.
- **Ràng buộc sản phẩm (Rules §6 + FAQ):**
  - Xây trên Base hoặc tích hợp có ý nghĩa với Base; khớp track đã chọn.
  - Tác phẩm nguyên gốc; được dùng code/sản phẩm có sẵn của chính người dự thi nếu form mô tả rõ phần xây trong kỳ thi; open-source theo giấy phép của nó.
  - **Dự án cho phép giao dịch cho người dùng Mỹ thì không đủ điều kiện** ("projects that enable trading for US users are not eligible"). StockGate là lớp kiểm chứng, không phải sàn/broker; bản nộp ghi rõ testnet + không phục vụ US users.
  - Không tuyên bố sai quan hệ bảo trợ của Base/partner/issuer; không tuyên bố quyền cổ đông (biểu quyết) mà token không cấp.
  - Tuân thủ pháp luật chứng khoán liên quan; builder tự chịu trách nhiệm tuân thủ.
- **Testnet được chấp nhận ngang mainnet (Rules §5):** "No purchase, transaction, wallet funding, token holding, or payment of any kind is required to enter... Testnet Submissions will not be judged less favorably because they were built on testnet."
- **Giới hạn bài:** 1 bài/track/người hoặc đội; một dự án có thể thắng tối đa 1 track trừ khi trang Quest ghi khác; bài nộp bằng tự động hóa/nhiều tài khoản/ danh tính khác là vô hiệu — dùng một danh tính nhất quán.
- **Chấm điểm:** Rules §7 — hội đồng do Sponsor chọn, chấm theo tiêu chí trên trang Quest, trọng số bằng nhau trừ khi trang ghi khác; quyết định cuối cùng. Báo chí đưa tin (CryptoBriefing 06/11/2026): traction (sử dụng onchain thật) 50%, chất lượng sản phẩm 25%, build-in-public 25% — trang Quest hiện không công bố rubric chi tiết trong bản text đã đọc; kế hoạch sprint tối ưu cả ba: chạy nhiều giao dịch thật trên testnet, sản phẩm hoàn chỉnh, đăng build-in-public trên X trong tuần.
- **Giải thưởng:** tổng 100.000+ USD = 50.000 Base-track + 48.000 partner + 6.000 build-in-public (FAQ). Track **Agentic Stock Finance ≈ 21.000 USD** (theo brief giải từng track; Meme & Community 61.000, Programmable 23.000 — số gồm partner pool, chưa tách hạng chi tiết trong trang text đã đọc). Giải trả bằng **USDC trên Base** (Rules §10), thường trong 30 ngày sau xác minh.
- **Người thắng (Rules §9):** thông báo qua email/X DM; phải phản hồi trong 7 ngày kèm giấy tờ xác minh danh tính/tuổi/cư trú, biểu mẫu thuế W-8 (ngoài Mỹ) hoặc tương đương, địa chỉ ví nhận giải.
- **Partner:** o1 Exchange, Bankr, Stonks Exchange, BaseStonk, Feel.cash, Hydropump by Hydrex (launchpad partners, giải/support riêng theo điều khoản từng bên). Không bắt buộc tích hợp partner cụ thể nào trong Rules; tích hợp chuẩn của Base là **Coinbase Tokenized Stocks API** (public, read-only, không cần key) + Chainlink NAV feeds.
- **Build-in-public award 6.000 USD:** chia sẻ hành trình trên X tag @buildonbase trong mùa, cộng đồng bầu chọn.

## 2. Thiết kế sản phẩm — StockGate

**Vấn đề:** Agent có ví có thể mua cổ phiếu token hóa trên Base, nhưng không có lớp nào kiểm chứng *trước* lệnh: giá bằng chứng có thật và còn tươi không, lệnh có vượt ngân sách/vị thế chủ sở hữu cho phép không, lệnh lớn có được chủ duyệt không. Một agent lỗi hoặc bị prompt-injection có thể xả ngân sách trong vài giao dịch.

**Giải pháp:** cổng kiểm chứng trước lệnh, tái sử dụng máy SpendGate/SpendProof đã chứng minh:

- **Bằng chứng giá thật (offchain):** agent dựng evidence bundle từ Coinbase Tokenized Stocks API (nav_price, multiplier, supply, pause) + Chainlink NAV feed đọc onchain Base mainnet + quote-check + risk-check. API và feed lệch quá ngưỡng → bundle bị đánh dấu contradictory.
- **Cổng onchain (StockGate.sol):** escrow USDC → kiểm tra tính toàn vẹn bằng chứng (số lượng, digest, trùng, tái sử dụng) → luật cứng (trần mỗi lệnh, trần tích lũy theo mã cổ phiếu chống chia nhỏ lệnh, lệch giá quote so với giá bằng chứng, allowlist token) → luật mềm (thiếu bằng chứng, ngưỡng duyệt chủ, trần ngày 24h) → ALLOW khớp lệnh / REVIEW giữ escrow chờ chủ / BLOCK hoàn tiền.
- **Audit trail:** mọi quyết định ghi receipt hash nối chuỗi, kiểm chứng lại được.
- **Trust model:** chủ sở hữu duyệt/từ chối và quản lý policy nhưng không rút được escrow đi nơi khác; cổ phiếu khớp về thẳng ví agent; gate không giữ token cổ phiếu.

**Khác biệt so với các entry Agentic đã thấy trên showcase** (YieldSeeker, Glider, Blocktronics — agent quản lý danh mục/forensics): StockGate không tự chọn chiến lược đầu tư; nó là lớp *kiểm chứng và giới hạn* đứng trước mọi agent giao dịch — "seatbelt for stock agents". Khớp đúng thế mạnh Bear: evidence + budget + owner approval.

**Tuân thủ:** testnet execution, dữ liệu giá thật đọc-chỉ; không chào bán chứng khoán, không phục vụ US users, không hứa lợi nhuận; ghi rõ token là chứng chỉ của Coinbase Onchain SPV, không phải sở hữu cổ phiếu trực tiếp/không quyền biểu quyết.

## 3. Kế hoạch 4 ngày (09–12/12/2026)

### Ngày 1 — Thứ Tư 09/12: deploy testnet thật + vòng lặp traction
- Muse: xin faucet Base Sepolia cho ví Muse (owner + agent), deploy StockGate stack lên Base Sepolia, seed mock stock theo NAV thật, chạy demo-loop trên Sepolia → bằng chứng tx công khai trên Basescan Sepolia.
- Muse: thêm vòng lặp agent chạy định kỳ (mỗi 30–60 phút một intent với bằng chứng tươi) để tích lũy traction onchain thật trong 3 ngày; ghi log vào docs/TRACTION.md.
- Muse: đẩy repo lên GitHub bearbaba (repo mới `stockgate` hoặc thư mục trong SpendProof — chốt repo riêng), bật GitHub Pages dashboard đọc trạng thái gate.
- Pham: đăng bài build-in-public #1 trên @bearbaba168 (Muse soạn sẵn, tag @buildonbase) — tính điểm build-in-public 25% + tranh giải 6.000 USD.

### Ngày 2 — Thứ Năm 10/12: hoàn thiện sản phẩm
- Muse: dashboard web (đọc DecisionRecorded events, hiển thị audit trail + receipt chain), trang "verify a decision" cho giám khảo tự kiểm chứng.
- Muse: lớp x402 stretch — endpoint bằng chứng trả phí testnet (agent trả phí nhỏ cho mỗi lượt kiểm chứng giá) nối câu chuyện SpendProof x402 trên Base; chỉ làm nếu Ngày 1 xong sớm.
- Muse: test bổ sung (fuzz nhẹ cho policy), README song ngữ phần tóm tắt, ảnh chụp dashboard.
- Pham: duyệt giao diện dashboard bằng mắt (một vòng), đăng build-in-public #2.

### Ngày 3 — Thứ Sáu 11/12: video + bài X
- Muse: quay/dựng video demo 2–3 phút (giọng đọc tiếng Anh + phụ đề đốt sẵn, chuẩn kênh Mạnh huy): hook → bằng chứng giá thật → 3 quyết định ALLOW/REVIEW/BLOCK trực tiếp trên Sepolia → audit trail → kết. Tải YouTube + bản Loom/mp4 cho bài X.
- Muse: soạn thread X nộp bài (tag @buildonbase) + nội dung form (mô tả phần xây trong kỳ thi: StockGate.sol mới, evidence agent, dashboard; phần tái sử dụng: máy policy của SpendGate).
- Pham: đăng thread X trên @bearbaba168 kèm video (kiểm tra đúng tài khoản trước khi đăng), gửi link cho Muse. Lưu ý: 11/12 cũng là ngày chụp ảnh console + video SpendProof (SERV) — xếp X StockGate buổi sáng, SpendProof buổi chiều.

### Ngày 4 — Thứ Bảy 12/12: nộp + kiểm chứng (nộp trước 20:00 VN, không chờ sát hạn)
- Muse: điền form nộp chính thức (link X, track Agentic Stock Finance, mô tả), đọc lại toàn bộ form sau khi gửi, lưu bằng chứng nộp.
- Muse: kiểm chứng cuối: link X công khai, video phát được, repo public, contract Sepolia đọc được, dashboard live.
- Pham: xác nhận bản nộp; chuẩn bị sẵn giấy tờ W-8/xác minh danh tính phòng khi thắng (hạn phản hồi 7 ngày sau thông báo).

**Dự phòng:** nếu faucet Sepolia kẹt >4 giờ ngày 09/12 → chuyển demo sang mạng cục bộ có bằng chứng tx ký sẵn + video, vẫn nộp được (Rules không bắt buộc mainnet/testnet công khai, nhưng traction cần chain công khai nên ưu tiên Sepolia bằng mọi giá ngày 1).

## 4. Đã làm tối 08/12/2026 (bằng chứng)

- Đọc thể lệ chính thức + FAQ + Rules §§1–12; kiểm chứng API Coinbase chạy thật (236 token live, 13 có NAV, Chainlink feed ANTc $115.15 khớp API).
- Dựng workspace `~/workspace/base-stocks-maxxing/`:
  - `contracts/StockGate.sol` — cổng kiểm chứng (17 luật quyết định, receipt chain).
  - `contracts/MockStockToken.sol`, `contracts/MockStockAMM.sol`, `contracts/MockUSD.sol`.
  - `agent/evidence.js` — dựng evidence bundle từ API + Chainlink (chạy thật, bundle ANTc 3 evidence IDs).
  - `scripts/deploy.js` (seed theo NAV thật), `scripts/demo-loop.js` (9 kịch bản).
  - `test/stockgate.test.js` — **17/17 test đạt** (mọi đường ALLOW/REVIEW/BLOCK, chống chia nhỏ lệnh, lệch giá, hết hạn review, receipt chain, chủ không rút được escrow).
  - Demo đầu-cuối cục bộ: 9/9 kịch bản đúng kỳ vọng, `docs/DEMO_EVIDENCE.md` (11 dòng, receipt head `0x49ceaee2…e742e4d`).
- Chưa làm (đúng kế hoạch ngày 1): deploy Base Sepolia (cần faucet), repo GitHub, dashboard, video, bài X.

## 5. Việc cần Pham

| Việc | Hạn | Ghi chú |
|------|-----|---------|
| Đăng build-in-public #1 trên @bearbaba168 (Muse soạn sẵn) | 09/12 | Tag @buildonbase; kiểm tra đúng tài khoản trước khi đăng |
| Duyệt dashboard bằng mắt | 10/12 | Một vòng phản hồi |
| Đăng thread X nộp bài kèm video demo | 11/12 (sáng) | Gửi link Post 1 cho Muse điền form |
| Xác nhận bản nộp cuối | 12/12 trước 20:00 VN | Muse điền form + đọc lại kiểm chứng |
| Chuẩn bị W-8 + giấy tờ danh tính | Khi có thông báo thắng | Phản hồi trong 7 ngày (Rules §9) |

Không việc nào cần Pham ký giao dịch hay chi tiền: deploy/demo dùng ví testnet của Muse + faucet; giải (nếu thắng) trả USDC về ví Pham cung cấp ở bước xác minh.

## 6. Trạng thái Ngày 1 — 09/12/2026 (đã xác minh onchain)

- Faucet: OpenFaucet Base Sepolia 0,01 ETH/ví (owner tx 0x6deedab7…, agent tx 0x6d16ce81…); QuickNode kẹt Cloudflare, Alchemy đòi số dư mainnet.
- Deploy Base Sepolia xong: StockGate 0xD982083ea3ae470DEF884f74DcccAFd48Be39497, MockUSD 0x0C2ce5EC0908090289F9a8c24e25c4785C9D6d3c, AMM 0x66B5c2682cfFDfCbA82988111b8c2C964891d018, 5 mock stock seed NAV thật (deployments/84532.json; tx deploy trong docs/DEMO_EVIDENCE.md).
- Demo loop Sepolia: 9 kịch bản/11 dòng quyết định đúng kỳ vọng (ALLOW, BLOCK OVER_SYMBOL_CAP chống chia lệnh, BLOCK PRICE_DEVIATION, REVIEW→duyệt, REVIEW→từ chối, BLOCK DUPLICATE_EVIDENCE). Receipt chain đã kiểm chứng độc lập: 12/12 receipt hash tính lại khớp, head 0x0c8765dd…e165f5b sau khi sửa tx từ chối hết gas (ghi minh bạch trong DEMO_EVIDENCE).
- Traction: 3 intent đầu (GOOGLc/SNDKc $20, ALLOW) + lịch chạy định kỳ hằng giờ tới hạn nộp (docs/TRACTION.md). Policy: trần mỗi lệnh $500, trần mã tích lũy $800, trần ngày $1.000, duyệt chủ ≥$300 — traction dùng notional nhỏ xoay mã còn hạn mức, venue định giá lại theo NAV tươi mỗi vòng.
- Repo public: https://github.com/bearbaba/base-stocks-maxxing (README ghi rõ phần xây trong kỳ thi vs tái sử dụng SpendGate). Dashboard: https://bearbaba.github.io/base-stocks-maxxing/dashboard/ (đọc contract Sepolia trực tiếp).
- Chờ Pham: đăng build-in-public #1 (bản live trong docs/BUILD-IN-PUBLIC.md) trên @bearbaba168, tag @buildonbase.
- Ngày 2 (10/12): hoàn thiện dashboard (trang verify decision), test bổ sung, ảnh chụp dashboard; x402 stretch chỉ khi còn thời gian.

## 7. Trạng thái Ngày 2 — 10/12/2026 (đã xác minh)

- Dashboard: thêm khung "Verify a decision" — nhập intent ID (hoặc bấm Verify trên từng dòng, hoặc link `?intent=N`), trang tính lại receipt hash từ trường lưu onchain ngay trên trình duyệt, đối chiếu prevReceiptHash với các receipt DecisionRecorded và lastReceiptHash; nút "Verify full receipt chain" kiểm toàn chuỗi. Kiểm chứng thật trên chuỗi: intent #5 BLOCK/OVER_SYMBOL_CAP khớp cả 4 kiểm tra; toàn chuỗi 34/34 receipt tính lại khớp, 34/34 liên kết prev resolve, head khớp event mới nhất (58 decision events). ethers đóng gói cục bộ (dashboard/ethers.min.js) không phụ thuộc CDN; quét event theo khúc 40.000 block qua publicnode vì sepolia.base.org giới hạn eth_getLogs 200 block.
- Test: 27/27 xanh (thêm 10 ca biên: lệch giá đúng ngưỡng ±200bps, chia nhỏ 8×$100 chạm đúng trần mã $800, owner từ chối REVIEW hoàn tiền đúng số + bằng chứng không bị đốt, BLOCK không đốt bằng chứng/ngân sách, hết hạn REVIEW đúng mốc giây, cửa sổ 24h cuộn, tính lại receipt hash, giới hạn 16 bằng chứng, trạng thái cuối không thao tác lại, trần mỗi lệnh đúng $500).
- x402 stretch: trang dashboard/x402.html (thiết kế endpoint bằng chứng trả phí + mẫu 402) kèm bundle mẫu thật dashboard/evidence-sample.json sinh từ agent/evidence.js (ANTc, 4 bằng chứng, Chainlink khớp API).
- Số liệu lúc hoàn thành Ngày 2: 34 intent đã quyết (30 ALLOW, 4 BLOCK, 0 REVIEW treo); traction #10–34 = 25 intent $20 hằng giờ.
- Ảnh: docs/dashboard-2026-12-10.png + docs/dashboard-verify-2026-12-10.png cho video 11/12.
- Chờ Pham: đăng build-in-public #2 (docs/BUILD-IN-PUBLIC.md) trên @bearbaba168; duyệt giao diện dashboard.
- Ngày 3 (11/12): video demo 2–3 phút + thread X nộp bài (sáng), Pham đăng gửi link; 12/12 điền form trước 20:00 VN.
