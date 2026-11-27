# Full Court GM — Auction Finals

Personal basketball auction game hosted as a static site. Source of truth: this repository.

## Play
- Current NBA: 311 players rated 75+; All-Time Legends: 363 players rated 85+ (best available version per identity).
- $50 per manager, five starters, one adjacent position either way.
- $1 opening bids, +$1 / +$2 / +$5 raises, 20-second alternating turns.
- Five free opening passes; subsequent eligible skips cost $1 unless that would consume the minimum roster reserve. Exiting a bidding war is free. An unsigned lot can go unsold.
- Six category letter grades and starting-five comparison, tactical choices, best-of-seven finals, box scores and Finals MVP.

## Publish on personal GitHub Pages
Open Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save.
Expected URL: https://markymarknof.github.io/Full-court-gm/

CPU mode is local; online rooms use PeerJS public signaling and WebRTC data channels, with the host validating all moves. Keep both screens open. There is no game-state server or Vercel dependency in this version, but certain networks may prevent direct peer connectivity. The old server-backed Vercel game remains a fallback and has not been modified. Do not assume real two-phone connectivity has been verified.

## Tests
Run `node tests/regression.cjs` using Node.js 22+. Tests exercise rules, authorization, revision checks, reconnect state and 500 complete randomized draft/finals simulations. Browser-to-browser networking is not covered by this unit test.

## Ratings
The existing imported NBA 2K27 snapshot (November 2026) is preserved in players.js. Source: NBA 2K API / 2K Ratings; player photos are externally hosted. Future players not present in the dataset are not invented. Unofficial fan project; no NBA or 2K affiliation.
