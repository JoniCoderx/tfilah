# Microsoft Clarity integration

Project: zq2f2iaf0m. The Pages middleware adds the loader to matching public static readers and the four public hubs, and provides a consent settings control on /pratiyut/. The main SPA is intentionally excluded because private prayer requests and personal tools share its document. No script loads until explicit consent, and advertising consent is always denied. The consent choice can be revoked on /pratiyut/. DNT/GPC and admin sessions are respected. No tag loads on previews, query/fragment URLs, or sensitive paths. Content is masked in eligible pages.

Cloudflare: root middleware introduces Functions invocations for HTML routes. _routes.json excludes the principal static asset directories and root SPA; monitor the Pages Functions quota and billing. Existing dynamic API and protection functions remain included. No account or deployment configuration is changed by this commit.

Before approving production: confirm in Clarity Settings > Setup that Consent Mode is enabled (cookies off by default), use Strict masking in the Clarity dashboard, and check Microsoft consent/usage terms for this audience. On https://tfilah.com/adon-olam/ verify no request to clarity.ms before consent, then accept and verify the tag and collect requests, no CSP errors, and ad_Storage denied; reject via /pratiyut/ and verify future requests stop. Check admin, private prayer, main app, and query URL exclusions and existing APIs. Review policy text with site owner. The repo does not have automated browser/deployment validation for this change.

## Consent loader reliability
The home app now displays consent preferences directly but never loads the Clarity tag. The privacy page and selected public pages include the local loader directly; the generator includes it for eligible future static reader pages. Middleware remains a fallback for already-generated pages and supplies the existing static CSP when absent. All recording restrictions still apply. The loader version is 2.

## Inline consent loader
The loader now waits for DOMContentLoaded and is embedded in HTML so it cannot be lost to an asset request or cache failure. Visitors with browser privacy signals or admin state see a disabled approval option rather than an unexplained missing consent prompt. No recording is enabled for the homepage. Middleware uses the same inline loader for older generated pages.

## 9 December: slim consent bar, no server function
- The consent prompt on reading pages is one slim bar at the bottom (76px on a phone, was 224px). The full wording and both choices stay on /pratiyut/.
- The home app no longer carries the loader and never asks: nothing is recorded there.
- Visitors whose browser sends DNT/GPC are not asked at all (the control on /pratiyut/ still shows the blocked state).
- All eligible pages were rebuilt with the loader inline (1,097 pages), so `functions/_middleware.js` and `_routes.json` were removed: no Function runs on ordinary page views. The Clarity hosts are allowed by the site-wide CSP in `_headers`.
- After changing `analytics/clarity.js`, run the usual build (prerender, build, brachot) so every page gets the new loader.
