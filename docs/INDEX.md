# Mythbound: Arena v0.1.0 — initial playable build

This is the AutoMon repository selected by the owner. All code is local, with no runtime network dependencies. Static ES modules and DOM/SVG were chosen instead of TypeScript/Phaser/Vite to make a working dependency-free build within the available execution environment. 

## Play
Host the static files over HTTPS (GitHub Pages). On iPhone Safari use Share → Add to Home Screen, launch once online, and check Install offline → cache verified. Export JSON backups because browser storage can be evicted.

## Implemented
- 40 creature families / 120 three-stage forms, 20 trainers, 6 region shop biases, 16 equipment entries, 10 consumables, 10 status mechanics, 21 ability types.
- Seeded 6-slot combat and 6 reserves, economy, shop locks/freezing, merging and stones, equipment, consumables, local heuristic AI, replay and analytics.
- Eight run modes, custom battle, instructional help, local records and six milestones. Modes share most rules; boss rush uses stronger AI rather than bespoke bosses.
- IndexedDB primary storage, fallback, backup and JSON import/export, service worker cache verification, synthesized audio, procedural SVG art.

## Verification
Initial engine execution: 1,035 successful assertions including 1,000 AI-vs-AI battles, 25 deterministic replays, and shop/merge/settlement checks. Player side won 463/1000; longest battle 38.25 seconds. This is a stability sample, not a balance certification. Browser tests and CI must be assessed separately; no physical iPhone testing.

## Known limitations
Not the full requested specification: no level-four/branching evolutions, 100 trinkets/50 consumables/50 unique encounters, 25 statuses, 75 achievements, regional bosses/art/music tracks, profile/run slots, fully interactive tutorial, exhaustive trigger engine, formal type checks, WebGL/Canvas or advanced effects, touch drag/long-press, historical-team matchmaking, true competitive ratings, per-creature usage statistics, full accessibility/controller support or performance measurement. Artwork is original procedural vector sprites using shared silhouettes, not hand-pixelled unique designs for every form. Combat uses individual HP with aggregate team totals. Some modes are rule variants rather than independent systems. Offline behavior and installation must be verified in CI and on a device.

## Development
Node 22: npm test, npm run check, npm run build. Browser smoke uses Playwright installed in CI. Build output is dist. Content arrays and all game rules reside in engine.mjs, artwork in art.mjs, interface/persistence in game.mjs. No third-party art or music. 

## Toolkit
Read Game-Dev-Toolkit knowledge/INDEX.md, standards/web.md, workflows/verification.md, references/ui-library/USAGE.md and docs/VALIDATION.md. Followed separation of simulation from UI, local save schema, mobile target sizes and truthful verification. No toolkit assets copied.
