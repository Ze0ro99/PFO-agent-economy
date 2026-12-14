export const ECONOMY_POLICY = Object.freeze({
  piIsSettlementCurrency: true,
  pfoIsInternalPoint: true,
  pfosIsInternalPoint: true,
  transferablePoints: false,
  redeemablePoints: false,
  marketplaceSettlement: false,
  creatorPayouts: false,
  agentExternalExecution: false
});

export function reputationEvent(input = {}) {
  if (input.verified !== true || typeof input.sourceEventId !== "string" || !input.sourceEventId.trim()) return null;
  const score = Number(input.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) return null;
  return Object.freeze({ sourceEventId: input.sourceEventId, score, verified: true, recordedAt: input.recordedAt ?? null });
}
