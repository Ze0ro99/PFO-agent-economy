import test from "node:test";
import assert from "node:assert/strict";
import { ECONOMY_POLICY, reputationEvent } from "../lib/domain.mjs";
import { getPiApiBase } from "../lib/portal-contract.mjs";

test("PFO/PFOs are internal and marketplace settlement remains off", () => {
  assert.equal(ECONOMY_POLICY.piIsSettlementCurrency, true);
  assert.equal(ECONOMY_POLICY.pfoIsInternalPoint, true);
  assert.equal(ECONOMY_POLICY.pfosIsInternalPoint, true);
  assert.equal(ECONOMY_POLICY.transferablePoints, false);
  assert.equal(ECONOMY_POLICY.redeemablePoints, false);
  assert.equal(ECONOMY_POLICY.marketplaceSettlement, false);
  assert.equal(ECONOMY_POLICY.creatorPayouts, false);
});
test("reputation requires a verified source event and bounded review score", () => {
  assert.equal(reputationEvent({score:5,verified:false,sourceEventId:"event-1"}), null);
  assert.equal(reputationEvent({score:6,verified:true,sourceEventId:"event-1"}), null);
  assert.equal(reputationEvent({score:5,verified:true,sourceEventId:"event-1"}).verified, true);
});
test("Pi network endpoints remain isolated", () => {
  assert.equal(getPiApiBase("mainnet",{PI_MAINNET_API_BASE_URL:"https://main"}),"https://main");
  assert.equal(getPiApiBase("testnet",{PI_MAINNET_API_BASE_URL:"https://main"}),null);
});
