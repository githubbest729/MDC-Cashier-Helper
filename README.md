# MDC Cashier Helper

Offline-first PWA for Mercury Drug cashiers. React + Vite + Tailwind + DaisyUI, with `vite-plugin-pwa`.

Live URL: https://githubbest729.github.io/MDC-Cashier-Helper/

## Features

- **Home:** quick-access buttons to every tool, today's sales, medicine mastery and best practice score, quick notes, recent medicines, offline badge, install prompt, About.
- **Medicine:** Quick Search (brand / generic / barcode) and the Trainer: flashcards, multiple-choice and typed quizzes, category and "Commonly sold at Mercury" filters, spaced repetition (Leitner boxes), progress per category and overall mastery.
- **Cashier:** Change Calculator with peso breakdown, Payment & Receipt Validator (checklist, counterfeit tips, common errors), Cash Slip Checker (pass/fail).
- **Shift:** sales log, opening/closing cash count, Daily Cost Report (PNG/PDF), Return/Exchange quick reference, promo reminders.
- **Practice:** POS simulator (scan, payment, change, cost report), speed + accuracy score, session history.

All data is stored in localStorage and everything works offline.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173/MDC-Cashier-Helper/
npm run build && npm run preview
```

## Deploy to GitHub Pages (existing repo)

The `base` path is already set to `/MDC-Cashier-Helper/` in `vite.config.js`.

1. In this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MDC Cashier Helper Phase 1"
   git branch -M main
   git remote add origin https://github.com/githubbest729/MDC-Cashier-Helper.git
   git push -u origin main
   ```
   (If the repo already has commits, use `git pull origin main --allow-unrelated-histories` first, or `git push -f` if you want to replace it.)
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` builds and publishes on every push to `main`. Check the **Actions** tab; when it turns green the app is live at the URL above.

Alternative without Actions: `npm run deploy` (publishes `dist` to a `gh-pages` branch; then set Pages source to that branch).

## Branding & icons

The logo is an original design (green pharmacy cross + red peso coin), not the Mercury Drug logo. Source: `public/icons/logo.svg`.
Regenerate every icon and the social image after editing the logo or the text in `scripts/generate-icons.mjs`:

```bash
npm run icons      # writes favicon.ico, icons/*.png, og-image.png into public/
```

After redeploying, Facebook caches link previews: re-scrape with https://developers.facebook.com/tools/debug/ .

## Install on a phone

Open the live URL in Chrome (Android) or Safari (iOS), then use **Install App** or **Add to Home Screen**. Open it once online so the app can cache itself; after that it works fully offline.

## Notes

- Data lives in the device's localStorage (keys prefixed `mdc:`). Clearing browser data erases it.
- The medicine list is sample training data with placeholder barcodes, not an official Mercury Drug catalog.
