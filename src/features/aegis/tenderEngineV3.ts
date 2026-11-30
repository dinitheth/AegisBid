/**
 * Deterministic model of `contracts/aegis_bid_v3.compact`.
 *
 * V3 closes the settlement hole that V2 left open and adds the scoped audit
 * register. The V2 model in `./tenderEngine.ts` is kept unchanged so the two
 * behaviours stay side by side and the regression is demonstrable.
 *
 * Mirrors the on-chain circuits:
 *   settle           -> membership, distinctness, cardinality, winner index, ordering
 *   authorizeAuditor -> evaluator-named auditor
 *   grantAudit       -> one auditor bound to one committed bid
 *   acknowledgeAudit -> auditor capability, grant present, one event per pair
 *
 * Like the V1/V2 model, this is an executable specification for the UI and the
 * test suite. It is not the compiled contract and does not substitute for
 * running the compiled circuits in a Compact simulator.
 */
import {
  TenderError,
  makeCommitment,
  makeComparisonRoot,
  type BidWitness,
  type SettlementReceipt,
  type TenderState,
} from "./tenderEngine";
import { sha256Hex } from "./hash";

/** Mirrors the `bidCount <= 8` bound in aegis_bid_v3.compact. */
export const MAX_V3_SETTLEMENT_BIDS = 8;

export type TenderV3ErrorCode =
  | "WINNER_OUTSIDE_EVALUATED_SET"
  | "DUPLICATE_SETTLEMENT_WITNESS"
  | "EVALUATED_SET_SIZE_MISMATCH"
  | "AUDITOR_NOT_AUTHORIZED"
  | "AUDITOR_ALREADY_AUTHORIZED"
  | "UNAUTHORIZED_AUDITOR"
  | "AUDIT_NOT_GRANTED"
  | "AUDIT_ALREADY_GRANTED"
  | "AUDIT_EVENT_ALREADY_RECORDED"
  | "TENDER_NOT_SETTLED";

export class TenderV3Error extends Error {
  readonly code: TenderV3ErrorCode;

  constructor(code: TenderV3ErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "TenderV3Error";
    this.code = code;
  }
}

export type AuditLedger = {
  authorizedAuditors: Set<string>;
  grants: Set<string>;
  events: Set<string>;
  /** What a public reader learns: refs, bid commitments and event ids. Never an amount. */
  publicEvents: Array<{ auditorRef: string; bidCommitment: string; eventKey: string }>;
};

export function createAuditLedger(): AuditLedger {
  return {
    authorizedAuditors: new Set<string>(),
    grants: new Set<string>(),
    events: new Set<string>(),
    publicEvents: [],
  };
}

/** Models the contract's `persistentHash` over an ordered pair. */
function pairHash(a: string, b: string): string {
  return `0x${sha256Hex(`${a}:${b}`)}`;
}

/** Models `disclose(persistentHash(auditorSecret()))` binding a ref to a secret. */
export function auditorRefFor(auditorSecret: string): string {
  return `0x${sha256Hex(auditorSecret)}`;
}

/**
 * The evaluator names a procurement auditor before settlement. Losing bidders
 * can then be told, after the fact, exactly who was permitted to see their
 * sealed price.
 */
export function authorizeAuditor(state: TenderState, auditors: AuditLedger, auditorRef: string): void {
  if (state.phase !== "Open") throw new TenderV3Error("TENDER_NOT_SETTLED", "authorize requires Open phase");
  if (auditors.authorizedAuditors.has(auditorRef)) throw new TenderV3Error("AUDITOR_ALREADY_AUTHORIZED");
  auditors.authorizedAuditors.add(auditorRef);
}

/**
 * V3 settlement. Completeness argument: every supplied commitment is a member of
 * the committed set, no two supplied commitments are equal, and the accepted slot
 * count equals the committed cardinality. A supplied set of distinct members with
 * the same cardinality as a set that contains them must equal that set, so the
 * ordering checks below range over every real bid — which is what lets the receipt
 * claim a proven optimum instead of a checked-as-supplied optimum.
 */
export function settleV3(
  state: TenderState,
  input: { winningIndex: number; bids: BidWitness[]; now: number },
): SettlementReceipt {
  if (state.phase !== "Evaluating") throw new TenderError("NOT_EVALUATING");
  if (input.bids.length !== state.commitments.length) throw new TenderError("INCOMPLETE_BID_SET");
  if (input.bids.length > MAX_V3_SETTLEMENT_BIDS) throw new TenderError("TOO_MANY_BIDS");
  if (input.winningIndex < 0 || input.winningIndex >= input.bids.length) {
    throw new TenderV3Error("WINNER_OUTSIDE_EVALUATED_SET", `${input.winningIndex} of ${input.bids.length}`);
  }

  const evaluated = new Set<string>();
  for (const candidate of input.bids) {
    const candidateCommitment = makeCommitment(candidate.amount, candidate.salt, candidate.bidderKey);
    if (!state.commitments.includes(candidateCommitment)) {
      throw new TenderError("UNCOMMITTED_BID", candidateCommitment);
    }
    // The V2 hole: a repeated committed bid satisfied the length check while
    // masking an omitted one.
    if (evaluated.has(candidateCommitment)) {
      throw new TenderV3Error("DUPLICATE_SETTLEMENT_WITNESS", candidateCommitment);
    }
    evaluated.add(candidateCommitment);
  }
  if (evaluated.size !== input.bids.length) throw new TenderV3Error("EVALUATED_SET_SIZE_MISMATCH");

  const winner = input.bids[input.winningIndex];
  // Indexed access is `| undefined` under noUncheckedIndexedAccess; the bound
  // check above already rejects that case, this narrows for the compiler.
  if (!winner) throw new TenderV3Error("WINNER_OUTSIDE_EVALUATED_SET", `${input.winningIndex}`);
  const winnerCommitment = makeCommitment(winner.amount, winner.salt, winner.bidderKey);
  if (!state.commitments.includes(winnerCommitment)) throw new TenderError("UNKNOWN_WINNER");

  for (const candidate of input.bids) {
    if (state.config.mode === "highest" && winner.amount < candidate.amount) {
      throw new TenderError("NOT_MAXIMUM", `${winner.amount} < ${candidate.amount}`);
    }
    if (state.config.mode === "lowest" && winner.amount > candidate.amount) {
      throw new TenderError("NOT_MINIMUM", `${winner.amount} > ${candidate.amount}`);
    }
  }

  if (state.config.mode === "highest" && winner.amount < state.config.reserve) {
    throw new TenderError("RESERVE_NOT_MET", `${winner.amount} < ${state.config.reserve}`);
  }
  if (state.config.mode === "lowest" && winner.amount > state.config.reserve) {
    throw new TenderError("RESERVE_NOT_MET", `${winner.amount} > ${state.config.reserve}`);
  }

  const receipt: SettlementReceipt = {
    winnerCommitment,
    winningValue: winner.amount,
    comparisonRoot: makeComparisonRoot(winnerCommitment, input.bids.length, state.config.specificationRoot),
    settledAt: input.now,
  };
  state.settlement = receipt;
  state.phase = "Settled";
  return receipt;
}

export function grantAudit(
  state: TenderState,
  auditors: AuditLedger,
  auditorRef: string,
  bidIndex: number,
): string {
  if (state.phase !== "Settled") throw new TenderV3Error("TENDER_NOT_SETTLED");
  if (!auditors.authorizedAuditors.has(auditorRef)) throw new TenderV3Error("AUDITOR_NOT_AUTHORIZED");
  const bid = state.commitments[bidIndex];
  if (bid === undefined) throw new TenderError("UNCOMMITTED_BID", String(bidIndex));
  const grantKey = pairHash(auditorRef, bid);
  if (auditors.grants.has(grantKey)) throw new TenderV3Error("AUDIT_ALREADY_GRANTED");
  auditors.grants.add(grantKey);
  return grantKey;
}

export function acknowledgeAudit(
  state: TenderState,
  auditors: AuditLedger,
  input: { auditorRef: string; bidIndex: number; auditorSecret: string },
): string {
  if (state.phase !== "Settled") throw new TenderV3Error("TENDER_NOT_SETTLED");
  if (!auditors.authorizedAuditors.has(input.auditorRef)) throw new TenderV3Error("AUDITOR_NOT_AUTHORIZED");
  if (auditorRefFor(input.auditorSecret) !== input.auditorRef) {
    throw new TenderV3Error("UNAUTHORIZED_AUDITOR");
  }
  const bid = state.commitments[input.bidIndex];
  if (bid === undefined) throw new TenderError("UNCOMMITTED_BID", String(input.bidIndex));
  const grantKey = pairHash(input.auditorRef, bid);
  if (!auditors.grants.has(grantKey)) throw new TenderV3Error("AUDIT_NOT_GRANTED");
  const eventKey = pairHash(grantKey, input.auditorRef);
  if (auditors.events.has(eventKey)) throw new TenderV3Error("AUDIT_EVENT_ALREADY_RECORDED");
  auditors.events.add(eventKey);
  auditors.publicEvents.push({ auditorRef: input.auditorRef, bidCommitment: bid, eventKey });
  return eventKey;
}
