# AegisBid — Wave 3 submission notes

Preparation for **Build Privacy-First Apps on Midnight**, Wave 3. Read
`AKINDO-WAVE3-REVIEW.md` first for the verified schedule, grant mechanics and the
build-machine plan.

Verify every claim below against pushed commits and a real compile before
pasting it into the form. Never describe local-only work as part of the
submission. Items marked `TODO` are not true yet.

## Positioning

AegisBid is **confidential supplier sourcing** for procurement and supply-chain
buyers: an issuer publishes tender policy publicly, suppliers submit sealed
offers, and settlement proves that the winning offer was the best compliant one
**across every bid received** — while no losing price is ever published. A named
procurement auditor can be granted, and recorded as having read, one specific
sealed bid without the ledger learning that bid's amount.

Why this framing: the Wave 2 recap asked for supply-chain and manufacturing work
and for commercial relevance over demo polish. Procurement is a real regulated
activity with incumbents (SAP Ariba, Coupa, Jaggaer, GEP), and the confidentiality
duty it already carries is precisely the property Midnight provides. Do not
overstate the regulation: cite the OECD bid-rigging recommendation and the
relevant procurement directive only after reading the actual text, and let the
contract's behaviour carry the claim.

## What changed since Wave 2 (paste-ready draft)

> **Wave 3 closed the settlement completeness gap we disclosed in Wave 2, and
> added a selective-disclosure audit trail.**
>
> V2 checked that each supplied settlement witness matched a committed bid and
> that the count matched the public commitment count — but it never required the
> supplied witnesses to be *distinct*. An evaluator could repeat one committed bid
> and omit another, so "the winner is optimal" was only ever proven over a
> supplied subset. We said so in our README rather than quietly shipping it.
>
> V3 requires every evaluated witness to be a member of the committed set, to be
> distinct from every previously accepted witness, and for the accepted slot count
> to equal the committed cardinality. Three constraints that individually were
> suggestive are jointly a proof: a set of distinct members of another set, with
> equal cardinality, is that set. The per-slot comparison therefore ranges over
> every real bid, and the receipt now supports the claim the product has always
> needed — a **proven optimal award across the complete tender**, not a checked
> one. The winner slot is additionally bound inside the evaluated set, which V2
> left unbounded.
>
> V3 also adds the audit path a real buyer requires. The evaluator authorizes a
> named auditor before settlement; after settlement, grants bind that auditor to
> one specific bid commitment; and only the holder of the auditor capability can
> record an acknowledgment. The ledger learns *who was allowed to read which
> sealed bid*. It never learns the amount. Losing suppliers can be shown exactly
> who saw their price — which is the accountability objection to sealed-bid
> systems, answered on-chain instead of in a policy document.
>
> Verification: `contracts/aegis_bid_v3.compact` is written from constructs
> already present in the deployed V2 contract, so its compile risk is V2's and
> not new. `npm run compact:v3:check` adds 17 structural gates covering witness
> distinctness, evaluated-set cardinality, winner binding, auditor authorization,
> grant-before-acknowledgment, event replay, and two negative checks that no
> amount or salt can reach a `disclose()` on the audit path. 14 new model tests
> include the V2 exploit as a **passing regression case**: the old circuit settles
> a 100-unit bid against a real 500-unit bid, and V3 aborts the same transaction
> with `DUPLICATE_SETTLEMENT_WITNESS`.
>
> **Compile status: pending.** V3 has not been compiled as of this note. The
> build host is being recreated on AWS (AVX2 x86-64) and we will compile V2
> unchanged first as a control, then V3, and publish the log and artifact hashes.
> This is the one item that can disqualify the entry, so it is scheduled first,
> not last.

`TODO`: replace "pending" with the real compile result and prover size before
submitting. Do not submit while it reads "pending" unless the gate genuinely
failed and we are disclosing that plainly.

## Evidence links

| Item | Status |
| --- | --- |
| Repo, `midnightntwrk` topic, Apache-2.0 | done, unchanged |
| V2 Preprod contract `21b2efc6…9bdc957` | live, in README |
| V3 Preprod deployment | `TODO` — deploy and put the address in the README |
| Compile log + prover sizes | `TODO` — AWS control build |
| Live app `aegisbid.vercel.app` | live; needs V3 bindings |
| Wave 3 slide deck | `TODO` — rebuild around procurement framing |
| Wave 3 demo video | `TODO` — record after V3 deploys |
| Discord ID + Telegram ID | both required by the entry form |

## Honest answers to the two questions we will be asked

**Traction.** None yet. AegisBid has no paying customer, no external issuer and
no usage count. State it that way, the way Equilux stated theirs, and pair it
with what is real: the settlement property is now provable rather than asserted,
and the audit register is a feature a procurement buyer asks for by name. Do not
imply pilot interest that has not occurred.

**Substitutes.** Ariba, Coupa, Jaggaer and public e-tendering portals already run
sealed-bid events. Their model is "the platform holds your prices and promises
not to leak them." AegisBid's claim is narrower and harder to replicate: the
winning award is verifiable by suppliers from the public ledger, so trust moves
from the operator's promise to the proof. Name the substitutes before the judge
does — every funded Wave 2 project was asked exactly this.

## What Wave 3 deliberately does not claim

- Not Sybil-resistant. Preprod's toolchain has no `kernel.caller()`, so a
  supplied bidder key is not proven to belong to the submitting wallet.
- Not audited, not production procurement software, not for real funds.
- Not walletless. The flow requires a synced 1AM Preprod wallet; two Wave 3
  competitors shipped relayer or WASM-prover paths and the judge has named
  walletless as a direction twice.
- Not larger than 8 bids per tender.
- No real-world award or payment transfer.

## Rubric map

| Criterion | Weight | Wave 3 evidence |
| --- | ---: | --- |
| Engineering & Implementation | 40 | V3 Compact source, complete-set proof, audit register. **Needs the compile log to score.** |
| Quality Assurance & Reliability | 15 | 17 V3 gates + 14 model tests + V2 exploit regression. **Needs a simulator run against the compiled contract.** |
| Product & Vision | 15 | Procurement framing, named incumbents, bounded roadmap. |
| User Experience & Design | 15 | V2 end-to-end live. **Needs V3 wired into the DApp.** |
| Communication | 10 | Deck + video, `TODO`. |
| Business Development & Viability | 5 | No traction; stated plainly. Weighted 5% but it is Wave 3's stated focus. |
