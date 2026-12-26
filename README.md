[![Luma · Arabic RFQ routes in Next.js · 2 languages · 6 routes](docs/cover.svg)](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/products/ln-240/)

# Keep a quote draft across real language routes

**Luma**　 /　 Arabic & RTL engineering　 /　 03 of 12　 ·　 Next.js · React · static export

**[Open demo](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/products/ln-240/)** · [التجربة بالعربية](https://ethanchen7vm.github.io/nextjs-arabic-rfq/ar/products/ln-240/) · [Reproduce the issue](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/inquiry/?baseline=1) · [Visual walkthrough](https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/) · [شرح بالعربية](https://ethanchen7vm.github.io/ethanchen7vm/ar/nextjs-arabic-rfq/) · [Run tests](#verification)

A buyer can land directly on a product through a shared link. Both the product and the inquiry must survive a refresh below a repository path. A full navigation to the Arabic quote used to discard the draft.

The comparison opens a deliberately reconstructed fault. The regular demo starts in the repaired state. [Open the English inquiry directly](https://ethanchen7vm.github.io/nextjs-arabic-rfq/en/inquiry/).

**Control labels**　Request a quote / طلب عرض سعر · Clear / مسح

![Product · LN-240 → English draft · 12 units → Arabic preview · 12 units](docs/sequence.svg)

## Try it

1. Open the English **LN-240** route and reload. Expand the product details. Switch languages, reload the Arabic product and check that the product code is unchanged.
2. Start an English inquiry, choose **Clear**, enter `0` units and `studio@example.invalid`. Submit to see the quantity error.
3. Change the quantity to `12`, follow the Arabic language link in the same tab and preview the inquiry. It should show the product and 12 units. **Clear** removes both saved fields.

<table>
<tr>
<td width="50%" valign="top"><a href="evidence/before.png"><img src="evidence/before.png" width="100%" alt="The comparison leaves both fields empty after navigation. Submitting exposes the missing draft."></a><br><b>Lost fields</b><br>The comparison leaves both fields empty after navigation. Submitting exposes the missing draft.</td>
<td width="50%" valign="top"><a href="evidence/after.png"><img src="evidence/after.png" width="100%" alt="The Arabic form restores both fields and previews LN-240 × 12."></a><br><b>Arabic preview</b><br>The Arabic form restores both fields and previews LN-240 × 12.</td>
</tr>
</table>

[Compare these states in the interactive viewer](https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/#frame-before) · [View all 7 screenshots](#screens)

## How it works

[The route module](app/%5Blang%5D/%5B%5B...slug%5D%5D/page.jsx) defines the exported locale and product paths. [next.config.mjs](next.config.mjs) sets the project prefix and trailing slashes. [landing.mjs](landing.mjs) provides an entry page for the repository root.

[app/studio.jsx](app/studio.jsx) reads two session keys after mount and stores each edit before navigation. The comparison skips storage. Request controls wait for initialization, so a visitor cannot submit a draft while it is still being restored. The tests reload both product URLs, inspect the two language alternates and exercise both quote routes.

### The key decision

An ordinary link loads a fresh page. Writing each edit to session storage lets the next route read it after mounting. The inquiry waits for this step to finish before accepting input.

```jsx
let before = new URLSearchParams(location.search).get('baseline') === '1'
B(before)
if (form && !before) {
  Q(sessionStorage.getItem('luma.units') || '')
  M(sessionStorage.getItem('luma.demoEmail') || '')
}
A(true)
```

[Read this block in app/studio.jsx](app/studio.jsx#L22-L28) · [Follow the test](test.mjs)

## What can go wrong

| Condition | Reproduce | Expected result |
| --- | --- | --- |
| Direct link | Reload each language’s product path | LN-240 and the localized product remain visible. |
| Form navigation | Move the draft to Arabic in the same tab | The preview contains 12 units. |
| Intentional clearing | Clear the inquiry, then reload | Both fields remain empty. |

## Screens

The lighting catalog starts a buyer on the route to the LN-240 fixture. Open any image at full size, or [follow the sequence with captions](https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/#viewer).

[![Luma at desktop and mobile widths](docs/preview.png)](https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/#viewer)

[Original desktop view](evidence/overview.png)　 ·　 [Original mobile view](evidence/mobile.png)　 ·　 The illustration and quote form stack in one reading column on a phone.

<table>
<tr>
<td width="33%" valign="top"><a href="evidence/product.png"><img src="evidence/product.png" width="100%" alt="The Arabic product loads directly after refresh. Its code and 24 W specification are unchanged."></a><br><b>Arabic deep link</b><br>The Arabic product loads directly after refresh. Its code and 24 W specification are unchanged.</td>
<td width="33%" valign="top"><a href="evidence/invalid.png"><img src="evidence/invalid.png" width="100%" alt="Zero units trigger a form-level message before any preview appears."></a><br><b>Rejected quantity</b><br>Zero units trigger a form-level message before any preview appears.</td>
<td width="33%" valign="top"><a href="evidence/draft.png"><img src="evidence/draft.png" width="100%" alt="The corrected draft contains 12 units and a synthetic email address before navigation."></a><br><b>English draft</b><br>The corrected draft contains 12 units and a synthetic email address before navigation.</td>
</tr>
</table>

## Verification

Use Node.js 24 with npm. The [lockfile](package-lock.json) pins the dependency tree. Tests look for Chrome or Chromium, including an executable specified by `CHROME_PATH`. If needed, run `npx playwright-core install chromium` after installing dependencies.

```sh
git clone https://github.com/ethanchen7vm/nextjs-arabic-rfq.git
cd nextjs-arabic-rfq
npm ci
npm run build
npm test
npm start
```

Open [the local demo](http://127.0.0.1:7103/). Stop the server with Ctrl+C. Tests run their own temporary server.

The [browser test](test.mjs) recorded **11 named checks** in [the local run](evidence/checks.json) with Chromium 159.0.8154.113 and Node.js v24.22.3 on Windows. The page-width check covers 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. The log gives the exact states covered.

- `npm run capture` refreshes the local browser evidence after a build and copies the listed images to the static output.
- `node test.mjs --online` exercises the hosted demo in a fresh browser context.

## Scope

This static export assumes the repository prefix in next.config.mjs. Change it and the landing page, metadata, test and server paths together if relocating the app. Drafts need session storage in the current tab. Use sample values only. The preview sends no email or lead.

This is an independent VerisMetric example with synthetic data. Please use sample inputs.

## Check the first page load

Open the Arabic product URL in a fresh tab and inspect the initial HTML. The [Next.js App Router guide to Arabic RTL](https://verismetric.com/guides/nextjs-app-router-arabic-rtl/) covers server-rendered language and direction, component direction and reciprocal links between translated pages.

---

**Keep exploring**　[Nocturne · Keep stage left on the same side](https://ethanchen7vm.github.io/ethanchen7vm/rtl-theatre-seating/)　 ·　 [Export Desk · Give each paid order one credit grant](https://ethanchen7vm.github.io/ethanchen7vm/stripe-fulfillment-ledger/)

[All 12 case studies](https://ethanchen7vm.github.io/ethanchen7vm/)　 ·　 [Ethan on GitHub](https://github.com/ethanchen7vm)　 ·　 [Contact VerisMetric](mailto:ethan@verismetric.com)
