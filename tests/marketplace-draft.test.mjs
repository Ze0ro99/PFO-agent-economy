import test from "node:test";
import assert from "node:assert/strict";
import {
  DECLARED_PERMISSIONS,
  normalizeAgentListingDraft
} from "../lib/marketplace-draft.mjs";

const valid = {
  title: "Evidence Review Agent",
  summary: "Reviews evidence references and produces a human-reviewed summary.",
  description: "Reads public material and user-submitted content, produces draft analysis, and requires human review before use.",
  assetType: "agent",
  category: "research",
  version: "0.1.0",
  pricingModel: "per_run",
  pricePi: "0.1250000",
  license: "personal_use",
  permissions: ["read_public_data", "create_draft_artifacts"],
  documentationUrl: "https://docs.example.org/agent",
  sourceUrl: "https://github.com/example/agent",
  creatorRightsConfirmed: true
};

test("valid creator draft is bounded and Pi-denominated without enabling publication", () => {
  const result = normalizeAgentListingDraft(valid);
  assert.equal(result.ok, true);
  assert.equal(result.draft.pricing.currency, "Pi");
  assert.equal(result.draft.pricing.amount, "0.1250000");
  assert.equal(result.draft.reviewStatus, "draft_unreviewed");
  assert.equal(result.draft.marketplacePublished, false);
  assert.equal(result.draft.executionEnabled, false);
  assert.equal(result.draft.settlementEnabled, false);
  assert.equal(result.draft.pfoPfosTransferability, false);
});

test("creator rights acknowledgement and required listing fields are enforced", () => {
  const result = normalizeAgentListingDraft({
    ...valid,
    title: "x",
    summary: "",
    description: "",
    creatorRightsConfirmed: false
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.length >= 4);
});

test("Pi prices reject negative, exponent, excessive precision and malformed values", () => {
  for (const pricePi of ["-1", "1e-7", "0.12345678", "NaN", "1,25"]) {
    const result = normalizeAgentListingDraft({ ...valid, pricePi });
    assert.equal(result.ok, false, pricePi);
  }
  assert.equal(normalizeAgentListingDraft({ ...valid, pricePi: "0.0000001" }).ok, true);
});

test("evidence URLs require HTTPS and reject embedded credentials", () => {
  assert.equal(normalizeAgentListingDraft({ ...valid, sourceUrl: "http://example.org" }).ok, false);
  assert.equal(normalizeAgentListingDraft({ ...valid, documentationUrl: "https://user:pass@example.org" }).ok, false);
});

test("sensitive query values are redacted before the draft is exported", () => {
  const result = normalizeAgentListingDraft({
    ...valid,
    documentationUrl: "https://docs.example.org/page?access_token=PRIVATE&view=full#fragment"
  });
  assert.equal(result.ok, true);
  assert.equal(result.draft.documentationUrl.includes("PRIVATE"), false);
  assert.equal(result.draft.documentationUrl.includes("#fragment"), false);
  assert.match(result.draft.documentationUrl, /access_token=REDACTED/);
});

test("only declared low-risk permissions survive normalization", () => {
  const result = normalizeAgentListingDraft({
    ...valid,
    permissions: [...DECLARED_PERMISSIONS, "wallet_sign", "send_pi", "execute_code", "database_write"]
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.draft.declaredPermissions, [...DECLARED_PERMISSIONS]);
  assert.equal(JSON.stringify(result.draft).includes("wallet_sign"), false);
});

test("free and contact-creator models carry no numeric price", () => {
  for (const pricingModel of ["free", "contact_creator"]) {
    const result = normalizeAgentListingDraft({ ...valid, pricingModel, pricePi: "999" });
    assert.equal(result.ok, true);
    assert.equal(result.draft.pricing.amount, null);
  }
});
