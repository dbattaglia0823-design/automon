# Mythbound: Arena

A mobile-first, offline creature-collecting auto-battler built in the selected AutoMon repository.

**Version:** 0.15.3 (Three-step Expedition setup and family-grouped codex).

- [Implementation, architecture, testing and limitations](docs/INDEX.md)
- [GitHub Actions](../../actions)
- Expected Pages URL after successful deployment: https://dbattaglia0823-design.github.io/automon/

## Install on iPhone
After deployment, open the website in Safari → Share → Add to Home Screen. Launch online and choose Install offline. Confirm that all required assets are cached before disconnecting.

## Build and test
```sh
npm ci
npm run check
npm test
npm run build
```
The dependency-free static production site is in `dist`. Serve it over HTTPS or localhost. For GitHub Pages, choose Settings → Pages → Source → GitHub Actions if automatic enablement fails. Browser smoke tests are configured for Chromium and WebKit. No real-device testing has been performed.

## Balance simulations
`npm run balance -- 1 30` runs seeded synthetic expeditions over every selectable trainer, region and four heuristic strategies. Arguments are repetitions per scenario and battle horizon. Results are diagnostics, not player telemetry.

## Expedition & profile progression

Expedition is the main game (Classic save ID), with an optional Guardian Gauntlet and Endless continuation. New runs start with four randomly drawn elemental packs, then trainer and region. Guardian Gauntlet is selected on the region screen. Seeds are generated automatically. Sandbox is retired; custom battles remain practice-only. Settled battles award XP; trainers, regional cosmetics, mastery shrines and titles unlock through the Progression screen. Existing saves remain supported. See [development handoff](docs/INDEX.md).
