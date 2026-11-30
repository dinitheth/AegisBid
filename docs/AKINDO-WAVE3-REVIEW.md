# AKINDO Midnight Buildathon — Wave 3 review and plan

Reviewed 4 November 2026 against the live AKINDO page, the public event API, and
the submission/vote records for all 229 products. Supersedes
`AKINDO-WAVE2-REVIEW.md` for schedule and judging questions.

## Verified Wave 3 facts

From `api.akindo.io/public/wave-hacks/jaMZjqPOBsLXvjdG`, `activeWave`:

| Field | Value |
| --- | --- |
| waveCount | 3 (final; `nextWaveEnabled` true but no Wave 4 grant table exists) |
| `grantAmount` | **5,000 USDT** |
| `startedAt` | 2026-11-03T03:30:34Z |
| `submissionDeadline` | **2026-11-16T15:00:00Z** |
| `judgementDeadline` | 2026-11-27T15:00:00Z |
| `grantDistributionMode` | `"point"` |
| `feePer` | `0.100` |
| `totalSubmissionCount` | 4 |

- The page sidebar renders "4,000 USDT" for Wave 3. That is the event-level
  `grantFixedAmount` default, not this wave's pool. Use **5,000**.
- The overview table says Wave 3 runs Oct 27 – Nov 16. The API says it opened
  **Nov 3**, when Wave 2 judging closed. Each wave opens when the prior wave's
  judging completes, so the real build window is ~13 days, not 20.
- The page timeline marks both deadlines at 20:30; the API returns 15:00 UTC.
  **Treat 2026-11-16 15:00 UTC as binding and submit at least 48 hours early.**
  `0xVaro` (Sep 16) and `joop` (Oct 31) both reported the form refusing
  submissions inside the final window.
- Payout is ERC-20 USDT on Ethereum mainnet, 6 decimals, 10 minimum withdrawal.
  A **10% platform fee** is deducted at distribution, so ~4,500 USDT reaches teams.
- Entry form requires both a Discord ID and a Telegram ID (`isRequired`).
- Judging tab displays "No judges yet" even though all scoring to date was done
  by `jkato`.

## How the money actually moves

Grants are split **proportionally to points across only the submissions a judge
scores**. Reconstructed from the vote records:

- Wave 1 — 159 submissions, 7 scored, 100 points awarded, 3,150 USDT distributed
  (3,500 less 10%): PollPower 30 → $945, BACCHIRI! 23 → $724.50, GYOTAK 16 →
  $504, Stock & Foil 10 → $315, DareU 9 → $283.50, Equilux 6 → $189,
  Nominee.World 6 → $189.
- Wave 2 — 104 submissions, 5 scored, each exactly 20 points, each exactly $720
  (4,000 less 10% divided by five).

So roughly **5–7 of every ~100 entries are scored at all**, and an unscored entry
receives zero points, zero dollars and no written feedback. That is why the
comment thread is full of teams re-arguing their submission in public
(`scientivan`, `Prateekhh`, `dexplorer`) — the platform shows nothing for them.

**Do not expect feedback.** Wave 3 has the largest pool and the smallest field in
the program's history.

## What the judge rewards, in their own words

Each scored submission carries six 0–10 `criterionRatings` plus one aggregate
`point`. The payout follows `point`, not the weighted criteria. Recurring
language across all five Wave 2 comments:

- **Backend Engineering is graded out of 30.** Full marks read: *"Your contract
  compiled cleanly with the toolchain used for this review and defines N
  circuits. You implemented genuine private state with implemented witnesses and
  a commitment/hash."*
- Standing instruction on two submissions: **"Deploy to testnet and add the
  contract address to your README."**
- **Frontend & UX is graded out of 15** against three steps: React frontend
  present → sets up the full wallet provider stack → UI calls the contract *and
  reads on-chain state back*.
- QA loses marks when *"test files exist but don't drive the contract through a
  simulator."* That cost the Wave 1 leader marks.
- Every funded project got a commercial objection naming its substitute and
  asking who pays.
- Two winners were pointed at Build Club (`midnight.network/build-club`); one
  infra tool was pointed at the technical fellowship. The accelerator is the
  larger prize.

## The Wave 3 change of target

`jkato`, 2026-10-30: Wave 2 drew "close to 100 submissions"; the team wants more
work in **manufacturing, supply chains, gaming**; and *"we especially welcome
founders and builders working on products with real-world users. Commercial
relevance and viability will be a central focus… even if you're still early and
the numbers are small."*

Business Development is 5% of the published rubric but is what the recap
elevates. Our framing therefore leads with confidential procurement — a named
supply-chain domain — rather than with another finance/privacy app.

## Source conflicts, unchanged from Wave 2

The linked Official Rules PDF still says entrants must be "net-new" and still
carries older dates. The linked Google Docs rubric still shows different
categories and weights (Product Leadership 20%, BD 15%). The **live API
criteria array** is what the judge's `criterionRatings` actually reference, so
40/15/15/15/10/5 governs. Eligibility of a continued project rests on the
"materially extended during the applicable Wave" clause, which the V3 settlement
and audit work satisfies on its face.

## Wave 3 field as of Nov 4

| Submission | Domain | Prior points | Wave 3 content |
| --- | --- | --- | --- |
| Equilux | EU pay-gap RegTech | W1 6, **W2 20 / $720** | 16-person sealed batches to 512 employees, walletless employee participation, 55→73 tests, states plainly that no employer pays yet |
| NightPoll | governance | W2 0 | walletless DUST fee-sponsor relayer, mixing window, stale-proof recovery, 119 tests |
| ThermoSeal | cold chain | — | multi-sensor + device attestation, segmented proofs, per-leg nullifiers, 41 tests, re-states the clean `compactc` compile |
| Novapay | remittance | 0 / 0 | update text reads "all ready" |

Only one prior winner returned. **No tendering or procurement competitor is in
Wave 3**; `BidShield` (`bammyoly/bidshield`) scored 0 in Wave 2 and has not
resubmitted.

Equilux is the template to copy: it opened by answering the three questions from
its Wave 2 review, shipped the walletless change the judge literally named, and
stated its commercial miss honestly. ThermoSeal is the template for the gate:
it leads with a clean compile.

## Where AegisBid stands

Platform record: one submission, Wave 2, 2026-10-10, **0 points, $0, no vote, no
comment**. No Wave 3 entry exists. No other team has filed under a tendering
concept in Wave 3.

Our Wave 2 self-assessment matched the judge's known deductions:

1. No reproducible Compact compile. `compact:v2:check` never invokes the
   compiler; the V2 package was built on a disposable Azure VM with no retained
   log. Against a rubric whose entry condition is "compiles successfully" and
   whose full-marks sentence is "compiled cleanly with the toolchain used for
   this review", an unverifiable compile is functionally a failed gate.
2. 81–100 Vitest cases, but against the TypeScript model, not the compiled
   contract — the exact simulator deduction.
3. The settlement completeness hole, documented in our own README.

## Build machine: AWS instead of the Azure VM

The prior builder was an Azure VM, stopped to avoid cost. AWS works, with these
constraints, taken from the toolchain's stated AVX requirement:

- Use an **x86-64 instance class with AVX2**. Intel Ice Lake or newer
  (`c6i`, `m6i`, `r6i`) or AMD EPYC Milan or newer (`c6a`, `m6a`, `c5a`) qualify.
- **Do not use Graviton** (`c6g`, `m6g`, `c7g`). The ZK backend's native
  instructions are x86; an Arm host is the most likely way to lose a day.
- `c6i.xlarge` or `c6a.xlarge`, Ubuntu 22.04, Node 22 is enough to start. Use an
  EBS-backed stopped instance rather than deleting it, so the toolchain and
  pinned packages survive between waves.
- Confirm the CPU flag before installing anything: `lscpu | grep -o avx2`.

**Compile V2 unchanged first, as a control.** If V2 does not reproduce on the new
host, the host or the pinning is wrong and V3 is unmeasurable. Only after a clean
V2 control compile should V3 be compiled, so any failure is attributable to the
new circuits rather than to the machine.

Pin explicitly: Compact 0.31.1, `pragma language_version 0.23`, ledger 8.

## Wave 3 scope agreed

1. **Complete-set optimality** in `contracts/aegis_bid_v3.compact` — this was
   promised in the README as "a Wave 3 fix".
2. **Selective-disclosure audit register** — auditor authorization, per-bid
   grants, acknowledgment events, no amount disclosed.
3. **Reproducible compile evidence** on AWS: V2 control, then V3, with the log
   and artifact hashes retained in the repo.
4. Tests: 14 new model cases including the V2 regression, plus the 17-gate
   `compact:v3:check`.

Not in scope for Nov 16: lifting the 8-bid bound. Batching would be the right
long-term design, but pairwise-distinct settlement witnesses do not scale with
it, so attempting both is how a wave gets missed.

## Known risk to measure at compile time

V3 adds a `Set` membership test and an insert to each of the eight settlement
slots. V2's settle prover is ~19.6 MB against a ~153 MB failure at 64 bids, so
headroom is real but not infinite. **After the V3 compile, record the prover
size.** If it grows materially, drop the bound to 6 bids before touching the
design; a smaller honest tender beats an undistributable prover.

## Deadline plan

| When | What |
| --- | --- |
| Nov 4–6 | AWS instance, AVX2 probe, V2 control compile, then V3 compile. Record logs. |
| Nov 7–9 | Deploy V3 to Preprod. Put the address in the README. |
| Nov 9–11 | Wire the DApp to V3 bindings; run the end-to-end flow; fix fallout. |
| Nov 12 | Record the demo video; rebuild the deck around procurement. |
| **Nov 14** | **Submit — 48 hours before the deadline.** |
