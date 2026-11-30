# AKINDO Wave 3 — paste-ready entry

Same shape as the Wave 2 entry. Paste each block into the matching field.
Numbers verified against commit `7d2305b`: 102 `it()` cases across 13 test files,
17 gates in `npm run compact:v3:check`, live app 200, repo public/Apache-2.0.

**Rule for this entry:** V3 is source + gates + model tests. It is not compiled,
not deployed, and the live app runs V2. Keep that sentence in the text.

---

## Title / tagline

> AegisBid is a Private, verifiable tendering on Midnight.

## Tags

> Market Infrastructure · Procurement · Privacy / ZK Applications

## Updates in this Wave

**Wave 3 overview**

Wave 3 closes the settlement completeness gap that Wave 2 disclosed, and adds the
selective-disclosure audit trail a real buyer asks for. Both live in a new
contract, `contracts/aegis_bid_v3.compact`.

V2 checked that each supplied settlement witness matched a committed bid and that
the witness count matched the public commitment count — but it never required the
supplied witnesses to be *distinct*. An evaluator could repeat one committed bid
and omit another, so "the winner is optimal" was only ever proven over a supplied
subset. V3 requires every evaluated witness to be a member of the committed set,
to be distinct from every previously accepted witness, and for the accepted slot
count to equal the committed cardinality. Those three constraints are jointly a
proof: a set of distinct members of another set, with equal cardinality, is that
set. The per-slot comparison therefore ranges over every real bid. V3 also binds
the winner slot inside the evaluated set, which V2 left unbounded.

V3 then adds the audit path. The evaluator authorizes a named auditor before
settlement; after settlement, a grant binds that auditor to one specific bid
commitment; and only the holder of the auditor capability can record an
acknowledgment. The ledger learns *who was allowed to read which sealed bid*. It
never learns the amount.

**Disclosure, stated plainly:** V3 is not compiled and not deployed. This
submission has no compile log and no prover size for V3, and the live app still
runs V2. The completeness argument is specified, structurally gated and modelled
— it is not yet proven on-chain.

📄 Contract -
https://github.com/dinitheth/AegisBid/blob/main/contracts/aegis_bid_v3.compact
Live V2 deployment -
https://github.com/dinitheth/AegisBid/blob/main/contracts/aegis_bid_v2.compact

✅ V3 requires every evaluated witness to be a committed member, distinct from every previously accepted witness.
✅ V3 requires the accepted slot count to equal the public commitment count, so the evaluated set equals the committed set.
✅ V3 binds the winner slot inside the evaluated set; V2 left that slot unbounded.
✅ V3 adds authorize → grant → acknowledge, each requiring its own private capability, so an auditor cannot self-grant.
✅ Two negative checks assert that no bid amount and no salt can reach a `disclose()` on the audit path.
✅ The live deployment remains V2 (`21b2efc6…9bdc957`) and keeps its documented settlement limitation until V3 is compiled, deployed and verified.

🌐 Web app - https://aegisbid.vercel.app

✅ Issuers publish tender policy publicly; bidders submit sealed offers through the 1AM wallet.
✅ Bid history shows each bidder their own sealed-offer reference; losing amounts stay private.
✅ After closing, encrypted witness files are handed to the issuer for evaluation; the passphrase is shared separately, as a deliberate manual handoff.
✅ Settlement shows deadline status, proof-generation progress, transaction status and result.
✅ Public reads now reach Preprod through a same-origin Blockfrost-backed proxy, because Midnight decommissioned its hosted Preprod indexer on 2026-10-09. Project tokens stay server-side.
✅ V3 is not wired into the app yet; the live flow you can try today is V2.

⭐ Quality and tests -
https://github.com/dinitheth/AegisBid/tree/main/tests

✅ The repository now includes 102 Vitest test cases across 13 files, up from 81 across 12 in Wave 2.
✅ 14 new V3 model tests cover distinctness, cardinality, winner binding and auditor authorization, including the V2 exploit as a **passing regression case**: V2 settles a 100-unit bid against a real 500-unit bid, and V3 aborts the same transaction with `DUPLICATE_SETTLEMENT_WITNESS`.
✅ `npm run compact:v3:check` runs 17 structural gates over the V3 Compact source, including two negative checks on the audit path.
✅ Tests exercise production app code and the protocol model; they are not tests against the compiled on-chain contract.
✅ `compact:v3:check` is a static gate, not a compile and not a simulator run.
✅ Manual Preprod runs have exercised the live V2 wallet and settlement flow; a compiled V3 run is not claimed here.

---

## Deliverables

Fill the three link lines before submitting. Everything else is verified.

- Live App: https://aegisbid.vercel.app
- GitHub Repo: https://github.com/dinitheth/AegisBid
- Demo Video: `<paste link — needs recording, or reuse the live app walkthrough>`
- Slides: `<paste link — needs building, or reuse the Wave 2 deck with a V3 slide>`
- X Announcement: `<paste link — needs posting>`

Wave 3 deliverable notes:
- Demo video: a 2-minute screen capture of publish → sealed bid → settle on V2,
  ending on the V3 contract diff, is enough. Do not claim V3 is live in it.
- Slides: if reusing the Wave 2 deck, add one slide for complete-set settlement
  and one for the audit register, both marked "source only, not deployed".
- X: lead with the procurement framing, not with "ZK".

---

## Answers to the two questions judges ask

**Traction.** None. No paying customer, no external issuer and no usage count.
What is real: the settlement property is now specified and gated rather than
asserted, and the audit register is a feature procurement buyers ask for by name.

**Substitutes.** SAP Ariba, Coupa, Jaggaer, GEP and public e-tendering portals
already run sealed-bid events. Their model is "the platform holds your prices and
promises not to leak them." AegisBid's claim is narrower: the award is verifiable
by suppliers from the public ledger, so trust moves from the operator's promise to
the proof.

**Discord ID + Telegram ID** are both required by the form.
