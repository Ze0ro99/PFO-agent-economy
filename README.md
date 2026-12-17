# PFO Agent Economy

A creator workspace for Pi-denominated planning and locally drafted agent/contract listings. PFO and PFOs remain internal application points, separate from Pi, and are not transferable or redeemable.

## Current local workspace
- Estimate project setup/operating costs, expected Pi revenue assumptions and break-even thresholds.
- Split a user-entered PFOs planning budget across delivery stages without reading or charging any points balance.
- Prepare an agent or smart-contract listing draft with category, version, description, declared low-risk permissions, license model and a proposed Pi pricing model.
- Validate price formatting and creator rights acknowledgement.
- Redact sensitive query-string values from HTTPS documentation/source references.
- Export a bounded JSON draft from the browser.

## Marketplace and execution boundaries
- Listing drafts are not published or discoverable in a live catalog.
- No agents or contracts are executed, rented, sold or installed.
- No Pi payment, creator payout, wallet signing or settlement occurs.
- PFO/PFOs balances are not read, issued, transferred or redeemed.
- Creator rights, documentation URLs, source URLs, security claims and price assumptions are not independently verified.
- Declared permissions are limited to public-data reading, analysis of user-supplied content and draft-artifact creation. Wallet, payment, execution and external-write permissions are not available in the draft schema.
- Draft content stays in the current browser session until exported; it is not uploaded to an account or database.

## Network separation
This repository keeps explicit `PI_MAINNET_API_BASE_URL` and `PI_TESTNET_API_BASE_URL` configuration. Missing selected-network configuration fails closed; no cross-network fallback or record copying is allowed.

## Development
```bash
npm install
npm test
npm run lint
npm run build
```

Do not place secrets in browser variables. Keep all user-authorized actions, execution, payout and settlement disabled until an independent security and policy review is complete.
