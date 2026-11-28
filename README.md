# Full Court GM — Auction Finals

Personal basketball auction game hosted as a static site. Source of truth: this repository.

## Play
- Category Roulette: draw a new category each lot from franchises, primary positions, overall tiers and attribute strengths; all-time 85+ pool.
- Mystery Draft: bid using position, overall band and six letter grades; names, exact overall ratings and portraits are concealed until both lineups are full. Online snapshots hide player IDs during the auction (the host still runs the actual game engine, so not a competitive anti-cheat system).
- Current NBA: 311 players rated 75+; All-Time Legends: 363 players rated 85+ (best available version per identity).
- $50 per manager, five starters, one adjacent position either way.
- $1 opening bids, +$1 / +$2 / +$5 raises, 20-second alternating turns.
- Five free opening passes; subsequent eligible skips cost $1 unless that would consume the minimum roster reserve. Exiting a bidding war is free. An unsigned lot can go unsold.
- Six category letter grades and starting-five comparison, tactical choices, best-of-seven finals, box scores and Finals MVP.

## Publish on personal GitHub Pages
Open Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save.
Expected URL: https://markymarknof.github.io/Full-court-gm/

CPU mode is local; private rooms and public matchmaking use PeerJS public signaling and WebRTC data channels, with the host validating all moves. Matchmaking uses one temporary rendezvous ID per each of the four modes and a random room per paired game; cancel or automatically time out after two minutes. After a series both players can vote for a rematch. Keep both screens open. No Supabase database, Vercel backend or paid hosting is required; some networks may prevent peer connectivity. There is no authoritative global online-player count. Real two-phone connectivity still needs verification. The old Vercel deployment is no longer used.

## Tests
Run `node tests/regression.cjs` using Node.js 22+. Tests exercise rules, authorization, revision checks, reconnect state and 500 complete randomized draft/finals simulations. Browser-to-browser networking is not covered by this unit test.

## Ratings
The existing imported NBA 2K27 snapshot (November 2026) is preserved in players.js. Source: NBA 2K API / 2K Ratings; player photos are externally hosted. Future players not present in the dataset are not invented. Unofficial fan project; no NBA or 2K affiliation.

## Expanded roulette
Five modes: Current NBA, All-Time Legends, Category Roulette, Mystery Draft and Mystery Roulette. Roulette picks a category family first, then a playable category, avoiding consecutive repeats when alternatives exist. Categories include historical playing decades (NBA/ABA), MVP and Rookie of the Year winners, positions, rating bands, skills and franchises. The 2026 draft-class category includes existing current-player records rated 75+, even below the normal all-time 85+ threshold. All other roulette categories use the 85+ pool. Historical decade tags indicate career participation, not era-specific ratings. Career years are based on the public NBA-playerlist.csv snapshot through 2018, plus current 2026-27 player pool for the 2020s and verified historical aliases; players retiring between the snapshot and current season may be missing later era tags. Awards: https://www.nba.com/news/history-mvp-award-winners and https://www.nba.com/news/history-rookie-of-the-year-winners (through 2025-26). Draft class: https://www.nba.com/news/2026-nba-draft-order. Career snapshot: https://github.com/PrathyushaVattikuti/NBA-Player-Performance-and-Salary-Analytics/blob/master/NBA-playerlist.csv. Mystery Roulette reveals the category and rating band/position/letter grades while concealing identities and photos until the auction ends. Host runs actual state; peer snapshots are redacted, not a competitive anti-cheat system.
