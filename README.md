# Automan automation framework

An agentic Playwright test automation **shell** with per-application **app packs**.
The practice application is [Sauce Demo](https://www.saucedemo.com/).

Status: under construction. Start with `docs/00-start-here/`.

## Quick start

```bash
npm ci
npx playwright install chromium
npm run check
npm run test:public
```

Signed-in tests need credentials in `~/.config/automan/.env`; see `.env.example`.
