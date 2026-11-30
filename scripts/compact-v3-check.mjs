/** Structural gate for the deployable AegisBid V3 Compact contract. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(path.join(root, "contracts", "aegis_bid_v3.compact"), "utf8");
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures.push(name);
};

check("pins the public-preprod Compact language", /pragma\s+language_version\s+0\.23/.test(source));
check(
  "uses ledger block time for bidding and evaluation",
  /blockTimeLt\(tender\.deadline\)/.test(source) && /blockTimeGte\(tender\.deadline\)/.test(source),
);
check(
  "requires the private evaluator capability",
  /evaluatorSecret/.test(source) && /UNAUTHORIZED_EVALUATOR/.test(source),
);
check(
  "binds a stable wallet key to one tender nullifier",
  /kernel\.self\(\)\.bytes/.test(source) && /IDENTITY_ALREADY_USED/.test(source),
);
check(
  "enforces highest reserve and lowest ceiling",
  /RESERVE_NOT_MET/.test(source) && /CEILING_EXCEEDED/.test(source),
);
check(
  "uses a fixed eight-bid settlement bound",
  /bidCount\s*<=\s*8/.test(source) && /0\s*\.\.\s*8/.test(source),
);
check(
  "does not accept app-supplied time arguments",
  !/submitBid\([^)]*now/.test(source) && !/beginEvaluation\([^)]*now/.test(source),
);

// V3: the complete-set optimality fix.
check(
  "rejects a repeated settlement witness",
  /DUPLICATE_SETTLEMENT_WITNESS/.test(source) && /settlementSet\.insert\(candidateCommitment\)/.test(source),
);
check(
  "requires every evaluated bid to be a real commitment",
  /INCOMPLETE_BID_SET/.test(source) && /UNCOMMITTED_BID/.test(source),
);
check(
  "ties the evaluated-set size to the declared bid count",
  /settlementCount\.read\(\)\s*==\s*bidCount/.test(source) && /EVALUATED_SET_SIZE_MISMATCH/.test(source),
);
check(
  "binds the winner to a slot inside the evaluated set",
  /winningIndex\s*<\s*bidCount/.test(source) && /WINNER_OUTSIDE_EVALUATED_SET/.test(source),
);

// V3: the selective-disclosure audit register.
check(
  "authorizes, grants and acknowledges audits separately",
  /authorizeAuditor/.test(source) && /grantAudit/.test(source) && /acknowledgeAudit/.test(source),
);
check(
  "requires the private auditor capability to acknowledge",
  /auditorSecret/.test(source) && /UNAUTHORIZED_AUDITOR/.test(source),
);
check(
  "refuses an audit outside an issued grant",
  /AUDITOR_NOT_AUTHORIZED/.test(source) && /AUDIT_NOT_GRANTED/.test(source),
);
check(
  "records one audit event per auditor and bid",
  /AUDIT_EVENT_ALREADY_RECORDED/.test(source) && /auditEvents\.insert\(eventKey\)/.test(source),
);
// The audit trail must stay a trail. If an amount is ever disclosed from an
// audit circuit, the whole sealed-bid property is gone.
check(
  "discloses the winning amount only in the settlement receipt",
  (source.match(/disclose\(winningAmount\)/g) || []).length === 1 &&
    !/disclose\(commitmentAmount\)/.test(source) &&
    !/disclose\(candidateAmount\)/.test(source) &&
    !/disclose\(localBidAmount\(\)\)/.test(source),
);
check(
  "never exposes a bid salt on the public path",
  !/disclose\([^)]*Salt/.test(source) && !/disclose\(candidateSalt\)/.test(source),
);

if (failures.length) {
  console.error(`\ncompact-v3-check failed: ${failures.join("; ")}`);
  process.exit(1);
}
console.log("\ncompact-v3-check: all structural gates passed.");
