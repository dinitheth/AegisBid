import { describe, expect, it } from "vitest";
import {
  beginEvaluation,
  createTender,
  makeCommitment,
  settle,
  submitBid,
  type BidWitness,
  type TenderState,
} from "../src/features/aegis/tenderEngine";
import {
  acknowledgeAudit,
  auditorRefFor,
  authorizeAuditor,
  createAuditLedger,
  grantAudit,
  settleV3,
  type AuditLedger,
} from "../src/features/aegis/tenderEngineV3";

const DEADLINE = 1_000;
const AUDITOR_SECRET = "auditor-secret";

function openTender(mode: "highest" | "lowest", reserve: bigint): TenderState {
  return createTender({
    issuer: "0xissuer",
    deadline: DEADLINE,
    reserve,
    mode,
    specificationRoot: "0xspec",
  });
}

function placeBid(state: TenderState, amount: bigint, tag: string): void {
  submitBid(state, {
    bidderKey: `0xkey-${tag}`,
    amount,
    salt: `salt-${tag}`,
    identitySecret: `0xid-${tag}`,
    now: DEADLINE - 10,
  });
}

function witness(amount: bigint, tag: string): BidWitness {
  return { amount, salt: `salt-${tag}`, bidderKey: `0xkey-${tag}` };
}

/** A high, a low and a mid bid, submitted in that order. */
function evaluatedTender(): { state: TenderState; bids: BidWitness[] } {
  const state = openTender("highest", 0n);
  placeBid(state, 100n, "low");
  placeBid(state, 500n, "high");
  placeBid(state, 300n, "mid");
  beginEvaluation(state, DEADLINE + 1);
  return { state, bids: [witness(100n, "low"), witness(500n, "high"), witness(300n, "mid")] };
}

function codeOf(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    return (error as { code?: string }).code ?? "NO_CODE";
  }
  throw new Error("expected a rejection");
}

describe("V2 settlement hole (documented regression)", () => {
  it("accepts repeated witnesses that mask an omitted bid", () => {
    const { state, bids } = evaluatedTender();
    const receipt = settle(state, { winningIndex: 0, bids: [bids[0], bids[0], bids[0]], now: DEADLINE + 2 });
    // V2 proves only that the supplied witnesses were internally consistent, so
    // the 100-unit bid settles while a real 500-unit bid sits in the same tender.
    expect(receipt.winningValue).toBe(100n);
  });
});

describe("V3 settle", () => {
  it("rejects a repeated settlement witness", () => {
    const { state, bids } = evaluatedTender();
    expect(
      codeOf(() => settleV3(state, { winningIndex: 0, bids: [bids[0], bids[0], bids[0]], now: DEADLINE + 2 })),
    ).toBe("DUPLICATE_SETTLEMENT_WITNESS");
  });

  it("rejects a winner outside the evaluated set", () => {
    const { state, bids } = evaluatedTender();
    expect(codeOf(() => settleV3(state, { winningIndex: 3, bids, now: DEADLINE + 2 }))).toBe(
      "WINNER_OUTSIDE_EVALUATED_SET",
    );
  });

  it("settles the true optimum across the complete committed set", () => {
    const { state, bids } = evaluatedTender();
    const receipt = settleV3(state, { winningIndex: 1, bids, now: DEADLINE + 2 });
    expect(receipt.winningValue).toBe(500n);
    expect(state.phase).toBe("Settled");
  });

  it("still rejects a genuinely non-maximal winner once the set is complete", () => {
    const { state, bids } = evaluatedTender();
    expect(codeOf(() => settleV3(state, { winningIndex: 0, bids, now: DEADLINE + 2 }))).toBe("NOT_MAXIMUM");
  });

  it("rejects a supplied bid that was never committed", () => {
    const { state, bids } = evaluatedTender();
    expect(
      codeOf(() => settleV3(state, { winningIndex: 0, bids: [bids[0], bids[1], witness(999n, "forged")], now: DEADLINE + 2 })),
    ).toBe("UNCOMMITTED_BID");
  });

  it("honours the ceiling in a lowest-compliant tender", () => {
    const state = openTender("lowest", 400n);
    placeBid(state, 250n, "a");
    placeBid(state, 350n, "b");
    beginEvaluation(state, DEADLINE + 1);
    const receipt = settleV3(state, { winningIndex: 0, bids: [witness(250n, "a"), witness(350n, "b")], now: DEADLINE + 2 });
    expect(receipt.winningValue).toBe(250n);
  });

  it("enforces the ceiling when the only bid breaches it", () => {
    const state = openTender("lowest", 200n);
    placeBid(state, 250n, "c");
    beginEvaluation(state, DEADLINE + 1);
    expect(codeOf(() => settleV3(state, { winningIndex: 0, bids: [witness(250n, "c")], now: DEADLINE + 2 }))).toBe(
      "RESERVE_NOT_MET",
    );
  });
});

describe("V3 audit register", () => {
  /** Settled tender with one authorized auditor already named while still Open. */
  function settledForAudit() {
    const state = openTender("highest", 0n);
    const ref = auditorRefFor(AUDITOR_SECRET);
    const auditors = createAuditLedger();
    authorizeAuditor(state, auditors, ref);
    placeBid(state, 700n, "sealed");
    beginEvaluation(state, DEADLINE + 1);
    settleV3(state, { winningIndex: 0, bids: [witness(700n, "sealed")], now: DEADLINE + 2 });
    return { state, auditors, ref };
  }

  it("refuses to name an auditor after settlement", () => {
    const { state, auditors } = settledForAudit();
    expect(codeOf(() => authorizeAuditor(state, auditors, "0xlate-auditor"))).toBe("TENDER_NOT_SETTLED");
  });

  it("refuses to acknowledge a bid that was never granted", () => {
    const { state, auditors, ref } = settledForAudit();
    expect(
      codeOf(() => acknowledgeAudit(state, auditors, { auditorRef: ref, bidIndex: 0, auditorSecret: AUDITOR_SECRET })),
    ).toBe("AUDIT_NOT_GRANTED");
  });

  it("refuses an auditor who cannot produce the capability", () => {
    const { state, auditors, ref } = settledForAudit();
    grantAudit(state, auditors, ref, 0);
    expect(
      codeOf(() => acknowledgeAudit(state, auditors, { auditorRef: ref, bidIndex: 0, auditorSecret: "wrong" })),
    ).toBe("UNAUTHORIZED_AUDITOR");
  });

  it("refuses an auditor who was never authorized", () => {
    const { state, auditors } = settledForAudit();
    expect(codeOf(() => grantAudit(state, auditors, "0xstranger", 0))).toBe("AUDITOR_NOT_AUTHORIZED");
  });

  it("records one event per auditor and bid pair", () => {
    const { state, auditors, ref } = settledForAudit();
    grantAudit(state, auditors, ref, 0);
    const eventKey = acknowledgeAudit(state, auditors, { auditorRef: ref, bidIndex: 0, auditorSecret: AUDITOR_SECRET });
    expect(eventKey).toMatch(/^0x[0-9a-f]{64}$/);
    expect(
      codeOf(() => acknowledgeAudit(state, auditors, { auditorRef: ref, bidIndex: 0, auditorSecret: AUDITOR_SECRET })),
    ).toBe("AUDIT_EVENT_ALREADY_RECORDED");
  });

  it("publishes the disclosure trail without publishing the price", () => {
    const { state, auditors, ref } = settledForAudit();
    grantAudit(state, auditors, ref, 0);
    acknowledgeAudit(state, auditors, { auditorRef: ref, bidIndex: 0, auditorSecret: AUDITOR_SECRET });

    const published = JSON.stringify(auditors.publicEvents);
    expect(published).not.toContain("700");
    expect(published).not.toContain("salt-sealed");
    expect(published).not.toContain(AUDITOR_SECRET);
    // What readers can verify: this auditor was able to read this exact commitment.
    expect(published).toContain(makeCommitment(700n, "salt-sealed", "0xkey-sealed"));
  });
});
