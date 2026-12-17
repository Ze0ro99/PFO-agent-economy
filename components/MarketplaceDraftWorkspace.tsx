"use client";

import { useMemo, useState } from "react";
import {
  DECLARED_PERMISSIONS,
  LISTING_CATEGORIES,
  LICENSES,
  PRICING_MODELS,
  normalizeAgentListingDraft
} from "@/lib/marketplace-draft.mjs";

type Permission = "read_public_data" | "analyze_user_supplied_content" | "create_draft_artifacts";
type DraftInput = {
  title: string;
  summary: string;
  description: string;
  assetType: "agent" | "contract";
  category: string;
  version: string;
  pricingModel: string;
  pricePi: string;
  license: string;
  permissions: Permission[];
  documentationUrl: string;
  sourceUrl: string;
  creatorRightsConfirmed: boolean;
};

const initialDraft: DraftInput = {
  title: "",
  summary: "",
  description: "",
  assetType: "agent",
  category: "research",
  version: "0.1.0",
  pricingModel: "contact_creator",
  pricePi: "",
  license: "personal_use",
  permissions: [],
  documentationUrl: "",
  sourceUrl: "",
  creatorRightsConfirmed: false
};

const categoryLabel: Record<string, string> = {
  forecasting: "Forecasting",
  research: "Research",
  data_analysis: "Data analysis",
  cybersecurity: "Cybersecurity",
  automation_drafts: "Automation drafts",
  governance: "Governance",
  translation: "Translation",
  other: "Other"
};

const permissionLabel: Record<Permission, string> = {
  read_public_data: "Read public data only",
  analyze_user_supplied_content: "Analyze content supplied by the user",
  create_draft_artifacts: "Create draft artifacts only"
};

export default function MarketplaceDraftWorkspace() {
  const [draft, setDraft] = useState<DraftInput>(initialDraft);
  const [errors, setErrors] = useState<string[]>([]);
  const [exported, setExported] = useState(false);

  const normalized = useMemo(
    () => normalizeAgentListingDraft(draft),
    [draft]
  );

  function update<K extends keyof DraftInput>(key: K, value: DraftInput[K]) {
    setDraft(current => ({ ...current, [key]: value }));
    setExported(false);
  }

  function togglePermission(permission: Permission, checked: boolean) {
    const next = checked
      ? [...draft.permissions, permission]
      : draft.permissions.filter(item => item !== permission);
    update("permissions", next);
  }

  function exportDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = normalizeAgentListingDraft({
      ...draft,
      createdAtUtc: new Date().toISOString()
    });
    setErrors(result.errors);
    if (!result.ok) return;

    const blob = new Blob([JSON.stringify(result.draft, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "pfo-agent-listing-draft.json";
    anchor.click();
    URL.revokeObjectURL(href);
    setExported(true);
  }

  const preview = normalized.draft;

  return (
    <section className="card marketplace-draft-card">
      <div className="marketplace-heading">
        <div>
          <p>CREATOR WORKSPACE · LOCAL DRAFT</p>
          <h2>Agent &amp; contract listing</h2>
          <p>Prepare an asset description, license and Pi-denominated price proposal for later human review.</p>
        </div>
        <span className="marketplace-status">UNREVIEWED DRAFT</span>
      </div>

      <div className="notice marketplace-warning">
        This form does not publish a marketplace listing, execute code, rent or sell an asset, send Pi, or change PFO/PFOs points. The draft stays in this browser session until exported. Creator rights, links and technical claims are not independently verified.
      </div>

      <form className="marketplace-form" onSubmit={exportDraft}>
        <div className="marketplace-grid">
          <label>Asset title
            <input required maxLength={100} value={draft.title} onChange={event => update("title", event.target.value)} placeholder="e.g. Event Evidence Review Agent" />
          </label>
          <label>Asset type
            <select value={draft.assetType} onChange={event => update("assetType", event.target.value as DraftInput["assetType"])}>
              <option value="agent">Agent draft</option>
              <option value="contract">Smart-contract draft</option>
            </select>
          </label>
          <label>Category
            <select value={draft.category} onChange={event => update("category", event.target.value)}>
              {LISTING_CATEGORIES.map(value => <option key={value} value={value}>{categoryLabel[value] || value}</option>)}
            </select>
          </label>
          <label>Version
            <input value={draft.version} maxLength={32} onChange={event => update("version", event.target.value)} placeholder="0.1.0" />
          </label>
        </div>

        <label className="marketplace-field">Short summary
          <input required maxLength={280} value={draft.summary} onChange={event => update("summary", event.target.value)} placeholder="What does this asset do, and what does it not do?" />
        </label>
        <label className="marketplace-field">Detailed description
          <textarea required rows={4} maxLength={3000} value={draft.description} onChange={event => update("description", event.target.value)} placeholder="Describe inputs, outputs, limits, data handling, dependencies and human-review requirements." />
        </label>

        <div className="marketplace-subsection">
          <div><h3>Price proposal</h3><p>Prices are creator-entered assumptions in Pi only. This does not create an offer or payment request.</p></div>
          <div className="marketplace-grid">
            <label>Pricing model
              <select value={draft.pricingModel} onChange={event => update("pricingModel", event.target.value)}>
                {PRICING_MODELS.map(value => <option key={value} value={value}>{({
                  free: "Free",
                  one_time_license: "One-time license",
                  per_run: "Per run",
                  monthly_rental: "Monthly rental",
                  contact_creator: "Contact creator"
                } as Record<string, string>)[value]}</option>)}
              </select>
            </label>
            {["one_time_license", "per_run", "monthly_rental"].includes(draft.pricingModel) ? (
              <label>Proposed price (Pi)
                <input inputMode="decimal" value={draft.pricePi} onChange={event => update("pricePi", event.target.value)} placeholder="0.0000000" />
              </label>
            ) : <div className="marketplace-price-note">No numeric price is attached to this model.</div>}
            <label>License model
              <select value={draft.license} onChange={event => update("license", event.target.value)}>
                {LICENSES.map(value => <option key={value} value={value}>{({
                  personal_use: "Personal use",
                  commercial_use: "Commercial use",
                  open_source: "Open source",
                  custom_terms: "Custom terms · review required"
                } as Record<string, string>)[value]}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className="marketplace-subsection">
          <div><h3>Declared permissions</h3><p>Only these bounded draft-time capabilities can be declared here. Execution, external writes, wallet and payment permissions are not available.</p></div>
          <div className="marketplace-permissions">
            {DECLARED_PERMISSIONS.map(value => (
              <label key={value}>
                <input
                  type="checkbox"
                  checked={draft.permissions.includes(value as Permission)}
                  onChange={event => togglePermission(value as Permission, event.target.checked)}
                />
                <span>{permissionLabel[value as Permission]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="marketplace-grid">
          <label>Documentation URL (HTTPS)
            <input type="url" value={draft.documentationUrl} onChange={event => update("documentationUrl", event.target.value)} placeholder="https://docs.example.org/agent" />
          </label>
          <label>Source / repository URL (HTTPS)
            <input type="url" value={draft.sourceUrl} onChange={event => update("sourceUrl", event.target.value)} placeholder="https://github.com/creator/project" />
          </label>
        </div>

        <label className="marketplace-attest">
          <input type="checkbox" checked={draft.creatorRightsConfirmed} onChange={event => update("creatorRightsConfirmed", event.target.checked)} />
          <span>I confirm that I have the rights to submit this asset for review. This is a creator declaration, not an independent ownership verification.</span>
        </label>

        {errors.length > 0 && (
          <ul className="marketplace-errors" role="alert">
            {errors.map((error, index) => <li key={index}>{error}</li>)}
          </ul>
        )}

        <div className="marketplace-actions">
          <button type="submit" className="marketplace-export">Validate &amp; export JSON</button>
          {exported ? <span role="status" className="marketplace-exported">Draft exported locally.</span> : null}
        </div>
      </form>

      <div className="marketplace-preview">
        <div><h3>Local preview</h3><span>{preview.assetType || "asset"} · {categoryLabel[preview.category] || "category"} · {preview.reviewStatus}</span></div>
        <strong>{preview.title || "Untitled asset"}</strong>
        <p>{preview.summary || "Your summary will appear here."}</p>
        <div className="marketplace-preview-meta">
          <span>{preview.pricing.model?.replaceAll("_", " ")}</span>
          <span>{preview.pricing.amount === null ? "No fixed price" : preview.pricing.amount + " Pi"}</span>
          <span>{preview.license?.replaceAll("_", " ")}</span>
        </div>
      </div>
    </section>
  );
}
