const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SECRET_QUERY_KEY = /(?:^|[_-])(token|access_token|refresh_token|secret|password|passwd|api_key|apikey|signature|sig|session|auth|code|key)(?:$|[_-])/i;

export const LISTING_TYPES = Object.freeze(["agent", "contract"]);
export const LISTING_CATEGORIES = Object.freeze([
  "forecasting",
  "research",
  "data_analysis",
  "cybersecurity",
  "automation_drafts",
  "governance",
  "translation",
  "other"
]);
export const PRICING_MODELS = Object.freeze([
  "free",
  "one_time_license",
  "per_run",
  "monthly_rental",
  "contact_creator"
]);
export const LICENSES = Object.freeze([
  "personal_use",
  "commercial_use",
  "open_source",
  "custom_terms"
]);
export const DECLARED_PERMISSIONS = Object.freeze([
  "read_public_data",
  "analyze_user_supplied_content",
  "create_draft_artifacts"
]);

export function cleanListingText(value, limit = 1000) {
  return String(value ?? "").replace(CONTROL, "").trim().slice(0, limit);
}

function normalizeHttpsReference(value) {
  const raw = cleanListingText(value, 2048);
  if (!raw) return { ok: true, url: null, redactedKeys: [] };
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return { ok: false, reason: "https_required" };
    if (url.username || url.password) return { ok: false, reason: "embedded_credentials" };
    const redactedKeys = [];
    for (const key of new Set(url.searchParams.keys())) {
      if (SECRET_QUERY_KEY.test(key)) {
        url.searchParams.set(key, "REDACTED");
        redactedKeys.push(key.slice(0, 80));
      }
    }
    url.hash = "";
    return { ok: true, url: url.toString(), redactedKeys };
  } catch {
    return { ok: false, reason: "invalid_url" };
  }
}

function normalizePiPrice(value) {
  const raw = cleanListingText(value, 32);
  if (!/^(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,7})?$/.test(raw)) return null;
  return raw;
}

/**
 * Create a bounded, local-only marketplace listing draft.
 * The function never publishes, prices against a market feed, executes an agent,
 * or creates a payment/settlement instruction.
 */
export function normalizeAgentListingDraft(input = {}) {
  const errors = [];
  const title = cleanListingText(input.title, 100);
  const summary = cleanListingText(input.summary, 280);
  const description = cleanListingText(input.description, 3000);
  const assetType = LISTING_TYPES.includes(input.assetType) ? input.assetType : null;
  const category = LISTING_CATEGORIES.includes(input.category) ? input.category : null;
  const pricingModel = PRICING_MODELS.includes(input.pricingModel) ? input.pricingModel : null;
  const license = LICENSES.includes(input.license) ? input.license : null;
  const version = cleanListingText(input.version || "0.1.0", 32);
  const pricePi = pricingModel && ["one_time_license", "per_run", "monthly_rental"].includes(pricingModel)
    ? normalizePiPrice(input.pricePi)
    : null;

  if (title.length < 3) errors.push("Title must contain at least 3 characters.");
  if (summary.length < 12) errors.push("Summary must contain at least 12 characters.");
  if (!description) errors.push("A detailed description is required.");
  if (!assetType) errors.push("Choose an agent or contract draft.");
  if (!category) errors.push("Choose a valid category.");
  if (!pricingModel) errors.push("Choose a valid pricing model.");
  if (pricingModel && ["one_time_license", "per_run", "monthly_rental"].includes(pricingModel) && pricePi === null) {
    errors.push("Enter a Pi price using up to 7 decimal places.");
  }
  if (!license) errors.push("Choose a license model.");
  if (!/^\d+\.\d+\.\d+$/.test(version)) errors.push("Version must use the numeric major.minor.patch format.");
  if (input.creatorRightsConfirmed !== true) errors.push("Confirm that you have the rights to submit this asset for review.");

  const docs = normalizeHttpsReference(input.documentationUrl);
  const source = normalizeHttpsReference(input.sourceUrl);
  if (!docs.ok) errors.push("Documentation URL must be HTTPS without embedded credentials.");
  if (!source.ok) errors.push("Source URL must be HTTPS without embedded credentials.");

  const permissions = Array.isArray(input.permissions)
    ? [...new Set(input.permissions.filter(value => DECLARED_PERMISSIONS.includes(value)))].slice(0, DECLARED_PERMISSIONS.length)
    : [];

  return {
    ok: errors.length === 0,
    errors,
    draft: {
      schemaVersion: 1,
      title,
      summary,
      description,
      assetType,
      category,
      version,
      pricing: {
        model: pricingModel,
        amount: pricePi,
        currency: "Pi"
      },
      license,
      declaredPermissions: permissions,
      documentationUrl: docs.ok ? docs.url : null,
      sourceUrl: source.ok ? source.url : null,
      rightsConfirmed: input.creatorRightsConfirmed === true,
      reviewStatus: "draft_unreviewed",
      executionEnabled: false,
      marketplacePublished: false,
      settlementEnabled: false,
      pfoPfosTransferability: false,
      evidenceDisclosure: "Creator-supplied information only. Source links and ownership claims have not been independently verified.",
      createdAtUtc: cleanListingText(input.createdAtUtc, 40) || null
    }
  };
}
