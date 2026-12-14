# PFO Agent Economy

A catalog and creator workspace for publishing reviewed agent and smart-contract assets. Pi is the intended settlement currency only after approved payment rails; PFO/PFOs remain internal application points and are not transferable or redeemable.

## Scope
- Creator listings, licensing and IP permissions
- Agent and contract draft catalog
- Verified usage, reviews and reputation events
- Price transparency and rental/sale design
- Pi settlement gates; PFO/PFOs remain non-transferable accounting points

## Network separation
This repository supports explicit `PI_MAINNET_API_BASE_URL` and `PI_TESTNET_API_BASE_URL` configuration. Missing selected-network configuration fails closed; no cross-network fallback or record copying is allowed.

## Development
```bash
npm install
npm test
npm run lint
npm run build
```

Do not place secrets in browser variables. Keep all user-authorized actions, execution, payout and settlement disabled until an independent security and policy review is complete.
