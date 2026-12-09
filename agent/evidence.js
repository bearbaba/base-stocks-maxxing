"use strict";
/**
 * Evidence builder for StockGate intents.
 *
 * For every trade intent the agent assembles a bundle of evidence items,
 * each hashed into an evidence ID the StockGate contract can count,
 * deduplicate and burn:
 *
 *   1. api-nav        — Coinbase Tokenized Stocks API record for the token
 *                       (nav_price, multiplier, total_supply, paused state)
 *   2. chainlink-feed — Chainlink NAV feed address + latest answer read
 *                       onchain from Base mainnet (read-only eth_call)
 *   3. quote-check    — venue quote vs reference price deviation computed
 *                       offchain before submission
 *   4. risk-check     — notional vs the agent's policy caps snapshot
 *
 * If the API NAV and the Chainlink answer disagree beyond tolerance, the
 * bundle is marked contradictory: the agent still submits (the gate will
 * REVIEW), and a verifier can flag the intent onchain.
 *
 * The API is public and read-only (no key):
 *   GET https://api.coinbase.com/v1/tokenized-stocks
 *   GET https://api.coinbase.com/v1/tokenized-stocks/nav-feeds
 * Docs: https://docs.base.org/sdks/tokenized-stocks/overview
 */
const { ethers } = require("ethers");

const API_BASE = "https://api.coinbase.com/v1/tokenized-stocks";
const BASE_RPC = process.env.BASE_RPC_URL || "https://mainnet.base.org";

const AGGREGATOR_ABI = [
  "function latestRoundData() view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)",
  "function decimals() view returns (uint8)",
];

async function fetchJson(url) {
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error(`GET ${url} -> HTTP ${res.status}`);
      return res.json();
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
}

/** All live tokenized-stock records (paged), zero-supply excluded. */
async function listTokens() {
  const tokens = [];
  let pageToken;
  do {
    const url = `${API_BASE}?page_size=500&include_zero_supply=false` + (pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : "");
    const page = await fetchJson(url);
    tokens.push(...(page.tokens || []));
    pageToken = page.next_page_token;
  } while (pageToken);
  return tokens;
}

/** Map of token contract address (lowercase) -> Chainlink NAV feed address. */
async function navFeeds() {
  const data = await fetchJson(`${API_BASE}/nav-feeds`);
  const map = new Map();
  for (const f of data.feeds || data.nav_feeds || []) {
    const token = (f.token_address || f.contract_address || "").toLowerCase();
    const feed = f.feed_address || f.nav_feed_address || f.address;
    if (token && feed) map.set(token, feed);
  }
  return map;
}

/** Read a Chainlink NAV feed on Base mainnet (read-only). */
async function readFeed(feedAddress) {
  const provider = new ethers.JsonRpcProvider(BASE_RPC);
  const feed = new ethers.Contract(feedAddress, AGGREGATOR_ABI, provider);
  const [decimals, round] = await Promise.all([feed.decimals(), feed.latestRoundData()]);
  const price = Number(round.answer) / 10 ** Number(decimals);
  return { feed: feedAddress, price, updatedAt: Number(round.updatedAt), roundId: round.roundId.toString() };
}

const evId = (label) => ethers.keccak256(ethers.toUtf8Bytes(label));
const digestOf = (ids) => ethers.keccak256(ethers.solidityPacked(ids.map(() => "bytes32"), ids));

/**
 * Build an evidence bundle for one trade intent.
 * @param {object} token  API record for the tokenized stock
 * @param {object} opts   { notionalUsd, quoteOut (shares), venuePriceUsd, policy, feedPriceUsd?, toleranceBps }
 * @returns bundle with evidenceIds, digest, refPrice (USDC 6dp), items, contradictory flag
 */
function buildBundle(token, opts) {
  const items = [];
  const refPriceUsd = token.nav_price ?? opts.venuePriceUsd;
  if (!refPriceUsd) throw new Error(`No reference price for ${token.symbol}`);

  items.push({
    kind: "api-nav",
    detail: {
      symbol: token.symbol,
      contract: token.contract_address,
      navPrice: token.nav_price ?? null,
      multiplier: token.multiplier ?? 1,
      totalSupply: token.total_supply ?? null,
      paused: token.paused_features ?? [],
      fetchedAt: new Date().toISOString(),
    },
  });

  let contradictory = false;
  if (opts.feedPriceUsd != null && token.nav_price != null) {
    const devBps = Math.abs(opts.feedPriceUsd - token.nav_price) / token.nav_price * 10_000;
    contradictory = devBps > (opts.toleranceBps ?? 200);
    items.push({
      kind: "chainlink-feed",
      detail: { feedPrice: opts.feedPriceUsd, apiNav: token.nav_price, deviationBps: Math.round(devBps), contradictory },
    });
  }

  const implied = opts.quoteOut > 0 ? opts.notionalUsd / opts.quoteOut : null;
  items.push({
    kind: "quote-check",
    detail: {
      notionalUsd: opts.notionalUsd,
      quoteOutShares: opts.quoteOut,
      impliedPrice: implied,
      refPrice: refPriceUsd,
      deviationBps: implied ? Math.round(Math.abs(implied - refPriceUsd) / refPriceUsd * 10_000) : null,
    },
  });

  items.push({
    kind: "risk-check",
    detail: {
      notionalUsd: opts.notionalUsd,
      perTradeCap: opts.policy.perTradeCap,
      symbolCap: opts.policy.symbolCap,
      dailyCap: opts.policy.dailyCap,
      approvalThreshold: opts.policy.approvalThreshold,
    },
  });

  const evidenceIds = items.map((it) => evId(`${it.kind}:${token.symbol}:${JSON.stringify(it.detail)}`));
  return {
    symbol: token.symbol,
    token: token.contract_address,
    refPriceUsd,
    refPrice: Math.round(refPriceUsd * 1e6), // USDC 6dp per share
    notional: Math.round(opts.notionalUsd * 1e6),
    items,
    evidenceIds,
    digest: digestOf(evidenceIds),
    contradictory,
  };
}

module.exports = { listTokens, navFeeds, readFeed, buildBundle, evId, digestOf, API_BASE };

if (require.main === module) {
  (async () => {
    const tokens = await listTokens();
    console.log(`Live tokenized stocks from Coinbase API: ${tokens.length}`);
    const withNav = tokens.filter((t) => t.nav_price != null);
    console.log(`With NAV price: ${withNav.length}`);
    const sample = withNav.slice(0, 5);
    for (const t of sample) {
      console.log(`- ${t.symbol} ${t.name} nav=$${t.nav_price} mult=${t.multiplier ?? 1} supply=${t.total_supply ?? "?"} ${t.contract_address}`);
    }
    const feeds = await navFeeds();
    console.log(`Chainlink NAV feeds listed: ${feeds.size}`);
    const first = sample.find((t) => feeds.has(t.contract_address.toLowerCase()));
    if (first) {
      const feed = await readFeed(feeds.get(first.contract_address.toLowerCase()));
      console.log(`Feed read ${first.symbol}: $${feed.price} updatedAt=${feed.updatedAt} round=${feed.roundId}`);
    }
    if (sample[0]) {
      const bundle = buildBundle(sample[0], {
        notionalUsd: 100,
        quoteOut: 100 / sample[0].nav_price,
        venuePriceUsd: sample[0].nav_price,
        policy: { perTradeCap: 500, symbolCap: 800, dailyCap: 1000, approvalThreshold: 300 },
      });
      console.log(`Bundle ${bundle.symbol}: ${bundle.evidenceIds.length} evidence IDs, digest=${bundle.digest.slice(0, 18)}..., refPrice=${bundle.refPrice}, contradictory=${bundle.contradictory}`);
    }
  })().catch((e) => {
    console.error("evidence demo failed:", e.message);
    process.exit(1);
  });
}
