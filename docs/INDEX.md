# Mythbound: Arena v0.3.3 — Regional Guardians

## v0.3.3 — Viewport-first UI
Reserve bench above the active formation without changing slot IDs. Desktop Team + Shop side-by-side; mobile Shop is a separate screen. Setup selection pages, paginated inventory, records/help and battle report, tabbed settings. CSS responds to viewport width and height, no document clipping; archive remains scrollable, accessibility/very small viewports and long detail dialogs may scroll. Browser tests now assert vertical and horizontal document fit for principal screens, preserve selections across pages and exercise 1280×720 in addition to prior sizes. Results pending CI.

## Expedition setup
Three explicit stages: mode, trainer, region. Each requires a selection; Next and Back preserve in-memory choices, with a fixed safe-area-aware footer and summary. All 20 trainers use large responsive square tiles with their passive ability visible; region cards show favored elements and guardians. Mode cards explain actual rules; custom seed is optional and daily seed is UTC. Cancel does not replace an active run; only final Enter the arena creates a run. No save schema or game rules changed. Browser tests cover both online and offline setup, stage guards, backtracking, seed retention, cancellation and non-default selections at three viewports.

## Content and game rules
135 creature forms, 41 families, 12 stage-four branching forms, 20 trainers, 6 regions, 48 equipment items, 30 consumables, 28 named status mechanics, 16 encounters / 48 choices, 75 record-based milestones. Existing IDs and save schema remain unchanged.
- Six unique boss mechanics run every 5 seconds while the boss is alive. Classic-style modes face their region boss every fifth day; Boss Rush rotates the six guardians. Winning awards 5 gold and a random equipment item, once at settlement.
- 30 data-driven synergies qualify from active abilities, roles, position, equipment, trainers and selected elements. Only actual effects fired in battle are recorded as discovered after settlement. Sandbox does not advance permanent discovery records. The grimoire shows requirements, active eligibility and discoveries. Old saves without the new optional arrays are supported.
- The UI displays boss previews, battle boss portraits, regional scenes, a synergy preview and result report. Battle initial HP and attack come from the engine (including opening synergy effects). A bounded Canvas overlay draws elemental particles and short projectiles, separate from deterministic simulation, and respects reduced motion. Idle/hit motion and six regional synthesized melodies plus a boss motif are local.

## Artwork provenance
All visuals generated from original authored SVG paths in art.mjs. Each of 41 families has an additional individually authored motif; each of 135 creature forms has a distinct SVG result. Six environments and six boss portraits use separate authored scene/silhouette paths. Still stylized procedural illustrations using shared base anatomy, not 135 individually painted pixel-art assets. No external art or audio. No physical device or artistic approval claimed.

## Verification
v0.2 run 48399862741 passed production build and Chromium/WebKit disconnected-origin offline run and recovery on 390x844, 320x667 and 1024x768. Deployment failed because the GitHub integration could not create a Pages site. The original integration could not create the Pages site; subsequently branch publishing was enabled and deployed v0.2. The owner can select GitHub Actions as Pages source for test-gated deployment.
v0.3 engine checks include all six boss pulses, 30 synergy eligibility/activation fixtures, 135 unique SVG strings and 1,000 mixed battles. CI status must be checked separately; no physical iPhone testing or measured real-device FPS.

## Build and install
Node 22: npm ci, npm run check, npm test, npm run build. Production dist has all local assets; browser smoke uses Playwright on Ubuntu 24.04. Open deployed site in Safari → Share → Add to Home Screen → launch online → Install offline → confirm cache. Export backups because iOS may evict local data. User-controlled worker update preserves IndexedDB.

## Remaining limitations
100 equipment / 50 consumables / 50 encounters not reached; no separate global trinket or set bonus system, exhaustive trigger engine, historical-team matchmaking, interactive tutorial, multiple profiles/run slots, complete controller support, full bespoke pixel art or soundtracks, TypeScript/Phaser/Vite, measured mobile FPS or physical iPhone tests. Regional music is short procedural motifs, and boss portraits are stylized original vector art. Synergies are implemented rules rather than an unrestricted emergent combination engine. Several modes share core rules. GitHub Pages was enabled via branch publishing; v0.2 branch deployment 48407187637 succeeded. v0.3.3 includes committed PNG icons and .nojekyll for root publishing. Select GitHub Actions as Pages source for deployment only after successful CI. Public URL direct access not independently confirmed.
