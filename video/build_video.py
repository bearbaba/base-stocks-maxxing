#!/usr/bin/env python3
"""StockGate demo video — Base Stocks Maxxing submission (Agentic Stock Finance).
Real Base Sepolia evidence from docs/VIDEO_DEMO_RUN.json (11/12/2026 run).
English voiceover via /opt/hatch/bin/tts (natural voice approved 2026-12-07),
burned subtitles. Output: stockgate-demo.mp4 (1280x720).
Run with portal-venv python (PIL).
"""
import asyncio, json, os, subprocess, sys, time
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(ROOT, "work")
os.makedirs(WORK, exist_ok=True)
RUN = json.load(open(os.path.join(ROOT, "..", "docs", "VIDEO_DEMO_RUN.json")))
C = {c["intentId"]: c for c in RUN["cases"]}

W, H = 1280, 720
BG = (8, 12, 24); SURFACE = (15, 23, 42); BORDER = (38, 54, 88)
TEXT = (232, 238, 252); MUTED = (157, 176, 214); ACCENT = (96, 165, 250)
ALLOW = (52, 211, 153); REVIEW = (251, 191, 36); BLOCK = (248, 113, 113)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
FMB = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
def font(p, s): return ImageFont.truetype(p, s)

GATE = RUN["gate"]

def base():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for y in range(0, 200):
        c = tuple(int(BG[i] + (26 - BG[i]) * (1 - y / 200) * 0.6) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    d.rectangle([0, H - 150, W, H], fill=(4, 6, 12))
    d.text((48, H - 36), "StockGate · Base Stocks Maxxing · Base Sepolia testnet (84532)", font=font(F, 16), fill=MUTED)
    d.text((W - 470, H - 36), "bearbaba.github.io/base-stocks-maxxing/dashboard", font=font(F, 16), fill=ACCENT)
    return img, d

def wrap(d, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=fnt) <= max_w: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def para(d, x, y, text, fnt, fill, max_w, lh=None):
    lh = lh or int(fnt.size * 1.35)
    for ln in wrap(d, text, fnt, max_w):
        d.text((x, y), ln, font=fnt, fill=fill); y += lh
    return y

def card(d, x, y, w, h, outline=BORDER):
    d.rounded_rectangle([x, y, x + w, y + h], radius=14, fill=SURFACE, outline=outline, width=2)

def title_block(d, kicker, title, sub):
    d.text((64, 40), kicker, font=font(FB, 20), fill=ACCENT)
    d.text((64, 70), title, font=font(FB, 38), fill=TEXT)
    return para(d, 64, 124, sub, font(F, 21), MUTED, W - 128)

def short(h): return h[:18] + "…" + h[-6:]

def kv(d, x, y, k, v, vc=TEXT, ks=19, vs=19, mono=False):
    d.text((x, y), k, font=font(F, ks), fill=MUTED)
    d.text((x + 300, y), v, font=font(FMB if mono else FB, vs), fill=vc)
    return y + int(ks * 1.55)

def badge(d, x, y, text, color):
    f = font(FB, 24)
    w = int(d.textlength(text, font=f)) + 36
    d.rounded_rectangle([x, y, x + w, y + 44], radius=10, fill=color)
    d.text((x + 18, y + 8), text, font=f, fill=(6, 10, 18))
    return x + w

# ---------------- scenes ----------------
def s_hook():
    img, d = base()
    d.text((64, 150), "BASE STOCKS MAXXING · AGENTIC STOCK FINANCE", font=font(FB, 20), fill=ACCENT)
    para(d, 64, 186, "Your AI agent can buy tokenized stocks.", font(FB, 44), TEXT, W - 128, 54)
    para(d, 64, 244, "Can it prove the trade was safe?", font(FB, 44), ACCENT, W - 128, 54)
    para(d, 64, 330, "StockGate — the pre-trade verification gate for stock-trading agents on Base. Every intent is checked against live price evidence, budgets and owner approval before a single dollar moves.", font(F, 24), MUTED, 980, 34)
    x = 64
    for t, c in [("ALLOW", ALLOW), ("REVIEW", REVIEW), ("BLOCK", BLOCK)]:
        x = badge(d, x, 470, t, c) + 18
    return img

def s_problem():
    img, d = base()
    y = title_block(d, "THE PROBLEM", "Agents with wallets make expensive mistakes",
        "A buggy or manipulated agent can act on a stale price, split one big order into many small ones, or drain its budget in minutes.")
    items = [
        ("Stale price", "Agent buys at a quote that no longer matches the real NAV."),
        ("Split orders", "Ten $100 buys slip under a $500 per-trade limit — $1,000 gone."),
        ("No proof", "After the fact, nobody can show why a trade was allowed."),
    ]
    x = 64
    for t, s in items:
        card(d, x, 280, 368, 190, BLOCK)
        d.text((x + 24, 304), t, font=font(FB, 26), fill=BLOCK)
        para(d, x + 24, 348, s, font(F, 20), TEXT, 320, 28)
        x += 392
    para(d, 64, 500, "StockGate checks first — and writes a receipt-chained audit trail for every decision.", font(FB, 23), TEXT, W - 128)
    return img

def s_evidence():
    img, d = base()
    c = C[62]
    y = title_block(d, "STEP 1 · LIVE PRICE EVIDENCE", "Evidence from two independent sources",
        "Before any intent, the agent builds an evidence bundle from the Coinbase Tokenized Stocks API and the Chainlink NAV feed on Base mainnet.")
    card(d, 64, 270, 1152, 250)
    yy = 296
    yy = kv(d, 96, yy, "Symbol", "CRCLc (Coinbase tokenized stock)")
    yy = kv(d, 96, yy, "Coinbase API NAV", f"${c['apiNav']:.4f}", ACCENT)
    yy = kv(d, 96, yy, "Chainlink NAV feed", f"${c['chainlinkNav']:.4f}  —  exact match", ALLOW)
    yy = kv(d, 96, yy, "Evidence items", "4  ·  api-nav + chainlink-feed + quote-check + risk-check")
    yy = kv(d, 96, yy, "Venue price (Sepolia)", f"${c['venuePrice']:.4f}")
    para(d, 64, 540, "If the two sources disagree, the bundle is marked contradictory — the gate can hold the trade for review.", font(F, 21), MUTED, W - 128)
    return img

def s_allow():
    img, d = base()
    c = C[62]
    title_block(d, "LIVE ON BASE SEPOLIA · INTENT #62", "Clean trade: ALLOW",
        "Full evidence, price inside tolerance, budgets respected — the gate lets the trade execute.")
    card(d, 64, 250, 1152, 290, ALLOW)
    badge(d, 96, 276, "ALLOW · OK", ALLOW)
    yy = 344
    yy = kv(d, 96, yy, "Intent", f"#{c['intentId']}  ·  buy ${c['notionalUsd']} of {c['symbol']}")
    yy = kv(d, 96, yy, "Filled", f"{c['filled']:.4f} shares @ ${c['venuePrice']:.4f}", ALLOW)
    yy = kv(d, 96, yy, "Tx (Sepolia)", short(c['tx']), TEXT, mono=True)
    yy = kv(d, 96, yy, "Receipt hash", short(c['receiptHash']), TEXT, mono=True)
    return img

def s_review():
    img, d = base()
    c = C[63]
    title_block(d, "LIVE ON BASE SEPOLIA · INTENT #63", "Thin evidence: REVIEW, then owner decides",
        "Only 2 of 4 evidence items — USDC stays in escrow. The owner approves onchain, and only then the trade executes.")
    card(d, 64, 250, 1152, 300, REVIEW)
    x = badge(d, 96, 276, "REVIEW · INSUFFICIENT_EVIDENCE", REVIEW)
    yy = 344
    yy = kv(d, 96, yy, "Intent", f"#{c['intentId']}  ·  buy ${c['notionalUsd']} of {c['symbol']}  ·  escrow held")
    yy = kv(d, 96, yy, "Owner approve tx", short(c['approveTx']), TEXT, mono=True)
    yy = kv(d, 96, yy, "Result", f"ALLOW · OWNER_APPROVED  ·  filled {c['filled']:.4f} shares", ALLOW)
    yy = kv(d, 96, yy, "Submit tx", short(c['tx']), TEXT, mono=True)
    return img

def s_block():
    img, d = base()
    c = C[64]
    dev = (c['venuePrice'] - c['refPrice']) / c['venuePrice'] * 100
    title_block(d, "LIVE ON BASE SEPOLIA · INTENT #64", "Stale price: BLOCK, funds refunded",
        "The agent's evidence claims a reference price far below the live venue price. The gate refuses and returns the escrow.")
    card(d, 64, 250, 1152, 300, BLOCK)
    badge(d, 96, 276, "BLOCK · PRICE_DEVIATION", BLOCK)
    yy = 344
    yy = kv(d, 96, yy, "Intent", f"#{c['intentId']}  ·  buy ${c['notionalUsd']} of {c['symbol']}")
    yy = kv(d, 96, yy, "Evidence ref price", f"${c['refPrice']:.2f}", BLOCK)
    yy = kv(d, 96, yy, "Live venue price", f"${c['venuePrice']:.2f}   ({dev:.1f}% deviation, cap is 2%)", TEXT)
    yy = kv(d, 96, yy, "Filled", "0  ·  escrow refunded to the agent", BLOCK)
    yy = kv(d, 96, yy, "Tx (Sepolia)", short(c['tx']), TEXT, mono=True)
    return img

def s_verify():
    img, d = base()
    title_block(d, "STEP 2 · VERIFY IT YOURSELF", "Every decision recomputes",
        "The dashboard recomputes each receipt hash from the stored onchain fields and checks the chain — no trust in this video required.")
    shot = os.path.join(ROOT, "..", "docs", "dashboard-verify-2026-12-10.png")
    if os.path.exists(shot):
        im = Image.open(shot).convert("RGB")
        im.thumbnail((640, 300))
        img.paste(im, (64, 255))
        d.rectangle([64, 255, 64 + im.width, 255 + im.height], outline=BORDER, width=2)
    card(d, 740, 255, 476, 300)
    yy = 281
    d.text((768, yy), "Intent #64 receipt hash", font=font(F, 17), fill=MUTED); yy += 28
    d.text((768, yy), short(C[64]['receiptHash']), font=font(FMB, 17), fill=TEXT); yy += 34
    d.text((768, yy), "Recomputed from stored fields:", font=font(F, 17), fill=MUTED); yy += 28
    d.text((768, yy), "MATCH ✓", font=font(FB, 24), fill=ALLOW); yy += 44
    d.text((768, yy), "Intents #62–#64 recompute: 3/3", font=font(F, 19), fill=TEXT); yy += 34
    d.text((768, yy), "Chain head = lastReceiptHash ✓", font=font(F, 19), fill=TEXT); yy += 34
    d.text((768, yy), "64 intents decided · 27 tests green", font=font(F, 19), fill=TEXT)
    return img

def s_close():
    img, d = base()
    d.text((64, 120), "STOCKGATE", font=font(FB, 20), fill=ACCENT)
    para(d, 64, 156, "The seatbelt for stock agents.", font(FB, 48), TEXT, W - 128, 60)
    para(d, 64, 240, "Evidence-gated trades, owner-controlled budgets, and an audit trail anyone can recompute. Built for Base Stocks Maxxing, Agentic Stock Finance track.", font(F, 24), MUTED, 1000, 34)
    yy = 360
    yy = kv(d, 64, yy, "Gate (Sepolia)", GATE, TEXT, ks=19, vs=17, mono=True)
    yy = kv(d, 64, yy, "Dashboard", "bearbaba.github.io/base-stocks-maxxing/dashboard", ACCENT, ks=19, vs=19)
    yy = kv(d, 64, yy, "Code", "github.com/bearbaba/base-stocks-maxxing", ACCENT, ks=19, vs=19)
    para(d, 64, yy + 16, "Testnet execution with live mainnet price data. StockGate is a verification layer, not a broker — no US-user trading, no promised returns.", font(F, 18), MUTED, W - 128, 26)
    return img

SCENES = [
    (s_hook, "Your AI agent can buy tokenized stocks on Base. But can it prove the trade was safe before it executed? StockGate is the pre-trade verification gate that answers that question, onchain."),
    (s_problem, "Agents with wallets make expensive mistakes: acting on a stale price, splitting one big order into many small ones, or draining a budget in minutes. And afterwards, nobody can prove why a trade was allowed."),
    (s_evidence, "Step one: live price evidence. For every intent, the agent builds an evidence bundle from the Coinbase Tokenized Stocks API and the Chainlink NAV feed on Base mainnet. Here both sources agree exactly: forty-five dollars and fifteen cents for CRCLc."),
    (s_allow, "Case one, live on Base Sepolia. Intent sixty-two: a clean fifty-dollar buy with full evidence. The gate checks evidence integrity, price sanity and budgets — ALLOW. The trade fills, and the decision is written into the receipt chain."),
    (s_review, "Case two: thin evidence. Only two of the four evidence items, so the gate holds the funds in escrow — REVIEW. The owner approves onchain, and only then does the trade execute. Large orders and daily-cap hits take the same path."),
    (s_block, "Case three: stale price evidence. The agent claims a reference price almost nine percent below the live venue price — far beyond the two percent tolerance. BLOCK. Nothing fills, and the escrow refunds to the agent."),
    (s_verify, "Step two: verify it yourself. The dashboard recomputes every receipt hash from the stored onchain fields and checks the chain against the contract. Intents sixty-two to sixty-four recompute exactly — sixty-four decisions so far, twenty-seven contract tests green."),
    (s_close, "StockGate: evidence-gated trades, owner-controlled budgets, and an audit trail anyone can recompute. The seatbelt for stock agents on Base. Try the dashboard, read the code, and verify a decision yourself."),
]

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "json", p], capture_output=True, text=True)
    return float(json.loads(r.stdout)["format"]["duration"])

async def tts(text, out):
    last = None
    for attempt in range(4):
        r = subprocess.run(["/opt/hatch/bin/tts", "--text", text, "--output", out], capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(out) and os.path.getsize(out) > 1000: return
        last = r; print(f"tts retry {attempt+1} for {out}: {(r.stderr or r.stdout)[-200:]}"); time.sleep(6)
    raise RuntimeError(f"tts failed for {out}: {(last.stderr or last.stdout)[-300:]}")

def subtitle_chunks(text):
    sents = [s.strip() for s in text.replace("—", ", ").split(". ") if s.strip()]
    chunks, cur = [], ""
    for s in sents:
        s = s if s.endswith(".") else s + "."
        if len(cur) + len(s) < 110: cur = (cur + " " + s).strip()
        else:
            if cur: chunks.append(cur)
            cur = s
    if cur: chunks.append(cur)
    return chunks

def draw_subtitle(img, text):
    d = ImageDraw.Draw(img)
    fnt = font(FB, 24)
    lines = wrap(d, text, fnt, W - 160)
    y = H - 150 + 14
    for ln in lines[:3]:
        tw = d.textlength(ln, font=fnt)
        d.text(((W - tw) / 2, y), ln, font=fnt, fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
        y += 30
    return img

async def main():
    parts = []
    for i, (fn, narration) in enumerate(SCENES):
        audio = os.path.join(WORK, f"audio{i}.mp3")
        if not (os.path.exists(audio) and os.path.getsize(audio) > 1000):
            await tts(narration, audio)
        ad = dur(audio)
        chunks = subtitle_chunks(narration)
        total_chars = sum(len(c) for c in chunks)
        base_img = fn()
        segs = []
        for j, ch in enumerate(chunks):
            frame = os.path.join(WORK, f"frame{i}_{j}.png")
            img = base_img.copy()
            draw_subtitle(img, ch)
            img.save(frame)
            seg_dur = max(1.2, ad * len(ch) / total_chars) + (0.9 if j == len(chunks) - 1 else 0.15)
            segs.append((frame, seg_dur))
        part = os.path.join(WORK, f"part{i}.mp4")
        inputs, filt = [], []
        for j, (frame, sd) in enumerate(segs):
            inputs += ["-loop", "1", "-t", f"{sd:.2f}", "-i", frame]
            filt.append(f"[{j}:v]fps=30,format=yuv420p[v{j}]")
        concat = "".join(f"[v{j}]" for j in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0[vout]"
        cmd = ["ffmpeg", "-y", *inputs, "-i", audio, "-filter_complex", ";".join(filt + [concat]),
               "-map", "[vout]", "-map", f"{len(segs)}:a", "-c:v", "libx264", "-preset", "medium",
               "-c:a", "aac", "-shortest", part]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0: raise RuntimeError(f"ffmpeg part {i} failed: {r.stderr[-500:]}")
        parts.append(part)
        print(f"scene {i}: audio {ad:.1f}s, {len(segs)} subtitle chunks")
    lst = os.path.join(WORK, "parts.txt")
    open(lst, "w").write("\n".join(f"file '{p}'" for p in parts))
    out = os.path.join(ROOT, "stockgate-demo.mp4")
    r = subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError(f"concat failed: {r.stderr[-500:]}")
    print(f"Done: {out} duration={dur(out):.1f}s size={os.path.getsize(out)}")

asyncio.run(main())
