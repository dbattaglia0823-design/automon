# Mythbound: Arena v0.2.0 — Awakening update

## Gameplay
135 creature forms (41 families including Neutral), 12 fourth-stage branch forms in six families, 20 trainers, 6 regions, 48 equipment items, 30 consumables, 28 named status mechanics (some are related variants), 16 distinct encounters with 48 choices, 75 record/collection-based milestones. All previous content IDs remain stable. Awakening requires stage three, day 6+, ten permanent stat points and the appropriate Sun/Moon stone. Standard evolution stones cannot unlock apex forms. New consumable and encounter actions validate availability before mutation. Sandbox discoveries and completed runs no longer advance normal progression. Older records do not gain missing region metadata retroactively.

## Implementation
Rules in engine.mjs, UI and IndexedDB in game.mjs, original vector art in art.mjs. Added statuses to combat playback with expiry and inspection; summons are displayed. Equipment descriptions explain effects. AI equipment selection is role-aware and spends remaining gold; late scaling reduced. Stage-four art has branch-specific ornaments; underlying silhouettes still shared. All runtime files are local, no accounts, backend or API.

## Verification
Previous v0.1 CI run 48396950342 passed Node tests/build and three Chromium viewports, failed WebKit offline reload under emulated network loss. v0.2 changes worker navigation to canonical cached index, requires actual controller before readiness, and tests with the HTTP origin disconnected and a failed uncached request, including an offline new run and recovery. Initial v0.2 engine execution: 1,000 bounded simulations, 50 deterministic repeats, 48 encounter choices, all original IDs retained; 464 player-side wins in symmetric AI sample, longest 40.25 seconds. CI and physical iPhone validation are separate, not implied.

## Install
After Pages deployment: Safari → Share → Add to Home Screen. Launch online, Install offline → verify cache. Export regular JSON backups because iOS may evict storage. Service worker v0.2.0 activates an update only on user request when an older worker controls the game.

## Remaining limitations
Not the complete requested specification: 100 equipment / 50 consumables / 50 encounters not reached; no separate global trinket system, full trigger engine, regional bosses and unique full art/music tracks, interactive tutorial, multiple profiles/run slots, historical-team matchmaking, complete synergy database, controller support, fully distinct pixel art, Canvas/WebGL/TypeScript/Vite or measured real-phone FPS. Several modes share core rules. Some related status labels overlap (curse/vulnerability, reflect/thorns). Milestones are threshold-based, not a separate unlock/cosmetic economy. No physical iPhone testing.

## Build
Node 22: npm ci, npm run check, npm test, npm run build. Output dist. CI installs pinned Playwright on Ubuntu 24.04 and runs Chromium/WebKit smoke tests. Source has no third-party runtime dependencies. See README.
