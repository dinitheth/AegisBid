# AKINDO Wave 3 — paste-ready (short)

Numbers verified at `d251006`: 102 tests / 13 files, 17 V3 gates, app 200, repo public Apache-2.0.
Rule: V3 is source only — not compiled, not deployed. Live app runs V2.

---

## Tagline

> AegisBid — private, verifiable tendering on Midnight.

**Tags:** Market Infrastructure · Procurement · Privacy / ZK Applications

## Updates in this Wave

**Wave 3 overview**

- V2 had a gap: it checked witnesses matched commitments and counts matched, but not that witnesses were distinct. An evaluator could repeat one bid to hide another.
- V3 closes it: every witness must be a committed member, distinct, and the count must equal the commitment count. So the evaluated set is the whole bid set.
- V3 binds the winner slot inside that set. V2 left it unbounded.
- V3 adds an audit trail: authorize → grant → acknowledge, each needing its own private capability. The ledger learns who read which bid, never the amount.
- **Disclosure:** V3 is not compiled and not deployed. No compile log, no prover size. The live app runs V2.

📄 Contract -
https://github.com/dinitheth/AegisBid/blob/main/contracts/aegis_bid_v3.compact
Live V2 -
https://github.com/dinitheth/AegisBid/blob/main/contracts/aegis_bid_v2.compact

✅ Witnesses must be committed, distinct, and complete.
✅ Evaluated set size must equal the public bid count.
✅ Winner slot is bound inside the evaluated set.
✅ Auditors are authorized, granted, then acknowledged — no self-grant.
✅ No amount or salt can reach `disclose()` on the audit path.
✅ Live contract stays V2 (`21b2efc6…9bdc957`) until V3 is compiled and deployed.

🌐 Web app - https://aegisbid.vercel.app

✅ Publish tenders; bid sealed offers via 1AM.
✅ Bidders see their own reference; losing amounts stay private.
✅ Encrypted witness handoff to the issuer after closing.
✅ Preprod reads go through a Blockfrost-backed proxy (Midnight retired its indexer on 2026-10-09). Tokens stay server-side.
✅ V3 is not wired into the app. Live flow is V2.

⭐ Quality and tests - https://github.com/dinitheth/AegisBid/tree/main/tests

✅ 102 tests across 13 files (Wave 2: 81 across 12).
✅ 14 V3 tests, including the V2 exploit as a passing regression.
✅ `npm run compact:v3:check`: 17 structural gates, two negative audit checks.
✅ Static gates, not a compile and not a simulator run.
✅ Manual Preprod runs cover the V2 wallet and settlement flow.

## Deliverables

- Live App: https://aegisbid.vercel.app
- Repo: https://github.com/dinitheth/AegisBid
- Demo Video: `<link>`
- Slides: `<link>`
- X Post: `<link>`

## If asked

- Traction: none. No customer, no external issuer.
- Substitutes: Ariba, Coupa, Jaggaer. They hold your prices and promise not to leak. Here the award is verifiable from the ledger.
- Compiled? No. Source and gates only.
- Discord ID and Telegram ID are required by the form.
