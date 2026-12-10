# Mythbound: Arena

A mobile-first, offline creature-collecting auto-battler built in the selected AutoMon repository.

**Version:** 0.4.5 (Regional Guardians update; not the full one-prompt specification).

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
