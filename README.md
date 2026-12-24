# Luma · Arabic RFQ routes in Next.js

**Arabic & RTL engineering　/　03**　 ·　 Next.js · React · static export

[Open interactive demo](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/products/ln-240/) · [العربية](https://ethanchen7vm.github.io/nextjs-arabic-rfq/ar/products/ln-240/) · [Inquiry](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/inquiry/) · [Reproduce the issue](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/inquiry/?baseline=1) · [Verification](#verification)

## Keep a quote draft across real language routes

A buyer can land directly on a product through a shared link. Both the product and the inquiry must survive a refresh below a repository path. A full navigation to the Arabic quote used to discard the draft.

The comparison link opts into a reconstructed fault. The normal entry opens the repaired view.

**English / العربية**　Request a quote / طلب عرض سعر · Clear / مسح

## Try it

1. Open the English **LN-240** route and reload. Expand the product details. Switch languages, reload the Arabic product and check that the product code is unchanged.
2. Start an English inquiry, choose **Clear**, enter `0` units and `studio@example.invalid`. Submit to see the quantity error.
3. Change the quantity to `12`, follow the Arabic language link in the same tab and preview the inquiry. It should show the product and 12 units. **Clear** removes both saved fields.

| The translated inquiry lost its quantity | A quote preview retains 12 units |
| --- | --- |
| ![The translated inquiry lost its quantity](evidence/before.png) | ![A quote preview retains 12 units](evidence/after.png) |

[Full preview](evidence/overview.png) · [Mobile capture](evidence/mobile.png)

## How it works

[The route module](app/%5Blang%5D/%5B%5B...slug%5D%5D/page.jsx) defines the exported locale and product paths. [next.config.mjs](next.config.mjs) sets the project prefix and trailing slashes. [landing.mjs](landing.mjs) provides an entry page for the repository root.

[app/studio.jsx](app/studio.jsx) reads two session keys after mount and stores each edit before navigation. The comparison skips storage. Request controls wait for initialization, so a visitor cannot submit a draft while it is still being restored. The tests reload both product URLs, inspect the two language alternates and exercise both quote routes.

## Verification

Use Node.js 24 with npm. The tests use an installed Chrome or Chromium browser, or an executable selected by `CHROME_PATH`. With no suitable system browser, run `npx playwright-core install chromium` after installing dependencies. The lockfile pins the dependency tree.

```sh
git clone https://github.com/ethanchen7vm/nextjs-arabic-rfq.git
cd nextjs-arabic-rfq
npm ci
npm run build
npm test
npm start
```

Open [the local demo](http://127.0.0.1:7103/) after starting the server. Stop it with Ctrl+C. The test suite launches a separate temporary server automatically.

The [browser test](test.mjs) records **10 named checks** in [the local run](evidence/checks.json) with Chromium 159.0.8154.113 on Windows and Node.js v24.22.3. The page-width check covers 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. See the log for the exact states checked at each size.

- `node test.mjs --capture` refreshes the local browser evidence after a build.
- `node test.mjs --online` exercises the hosted demo in a fresh browser context.

## Scope

This static export assumes the repository prefix in next.config.mjs. Change it and the landing page, metadata, test and server paths together if relocating the app. Drafts need session storage in the current tab. Use sample values only. The preview sends no email or lead.

An independent [VerisMetric](https://verismetric.com/) engineering example with synthetic data. [Browse all twelve projects](https://github.com/ethanchen7vm).
