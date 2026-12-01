# Phase 9 — Production Readiness Audit

The portfolio is a single static React 18 page built by Vite. It uses fragment navigation, approved PNG media and a separate on-demand drawing/PDF viewer. The clean build passed and stays local. A final host and HTTPS address still need owner confirmation.

## Changes made

| Finding | Evidence | Correction and verification |
|---|---|---|
| Unused animation code in startup bundle | The site uses reveal, exit and viewport animation. The full Motion component also shipped feature code for interactions the site does not use. | Reused the existing library with the smaller `LazyMotion`/DOM-animation feature set. Preserved the original movement and reduced-motion code. Ran production and fixture regression. [Motion documentation](https://motion.dev/docs/react-lazy-motion) |
| External typography dependency | The baseline production browser could not load the Google stylesheet. The request delayed rendering in that environment. | Self-hosted the same Quicksand weights and three character subsets under the original OFL. Preloaded the Latin WOFF2, kept `font-display: swap`, and verified that production no longer requests the Google stylesheet. [Quicksand upstream files](https://github.com/google/fonts/tree/main/ofl/quicksand) |
| Empty favicon and JavaScript-only optional share URLs | The previous favicon was an empty data URL. Optional sharing and canonical URL values needed JavaScript before they appeared. | Added a 96 × 96 Lakshay Jaggi initials favicon. The build now emits configured canonical and sharing tags in the raw HTML. A configured final URL also produces a one-page sitemap and robots file. Tested the configured case using a reserved test hostname and left the production domain unset. |
| Fresh drawing bookmark did not reach the drawing | A direct production URL with the lounge fragment remained at the top after the figure rendered. | Added initial fragment focus and scrolling after the app mounts. Existing in-page navigation still uses native links. Added a fresh-load test. |
| Private documents and fixture folders were within the Vite project root | Development server file serving can reach workspace paths unless explicitly blocked. Originals already had a deny rule. | Extended the main dev server deny list to the handoff, phase documents and temporary fixture folders. Local requests to those paths and an original drawing returned 403. The development homepage and approved media still returned 200. |
| Hosted headers were unspecified | Current local Vite preview does not apply provider-specific response rules. | Added the minimal Netlify `_headers` file for framing protection, content-type and referrer hardening, immutable hashed assets and revalidation of stable drawing/PDF paths. Verified the file is copied into the production folder. Verify HTTP response headers on the host after deployment. |

Dependencies and the lockfile are unchanged. `npm ls --depth=0` found the declared packages installed. The registry’s `npm audit` response reported zero advisories for the installed dependency graph. No runtime dependency was demonstrated to be unused. The empty public image-folder marker is harmless. Browser test dependencies and both fixture sets remain development-only. The PDF.js support files remain because future approved PDF media depends on that viewer path.

## Build and performance

Verified with Node 24.19.0 and npm 11.17.0. A clean `npm run build -- --emptyOutDir` recreates `dist`. No broken imports, missing local media paths, or local runtime errors were found in the production browser run. The existing size warning applies to the lazy PDF library and worker.

| Asset | Before | Phase 9 result |
|---|---:|---:|
| Initial JavaScript, gzip | 101.26 kB | 89.05 kB, about 12% smaller |
| Main CSS, gzip | 5.28 kB | 5.65 kB |
| Latin Quicksand WOFF2 | External request | 29.52 kB locally |
| Drawing viewer, gzip | 4.94 kB | 4.94 kB |
| PDF library and worker, gzip | 150.11 kB and 380.09 kB | 150.11 kB and 380.09 kB |
| Approved PNGs | 9,202,055 bytes | 9,202,055 bytes |

The ten PNGs range from 506,788 to 1,550,255 bytes. Their original approved bytes and drawing proportions were preserved. Explicit intrinsic dimensions, asynchronous decoding and browser lazy loading remain in place. Shared sheets reuse the same URL and appear once inline per project. The desktop browser still fetched seven near-viewport images in the first four seconds, about 7.17 MB of image bodies. The throttled mobile sample completed no image downloads in that window. Requests and data use vary by browser and viewport. A future smaller card-thumbnail set would require review of new derivatives.

One cold Chromium loopback sample at each size measured the following. Mobile used 150 ms simulated latency, 200,000 bytes/s download and 4× CPU slowdown. These are local comparisons, with an external font request failure in the baseline, and do not predict hosted field performance.

| Sample | First contentful paint before → after | Largest contentful paint before → after | Layout shift before → after |
|---|---:|---:|---:|
| Desktop, 1440 × 900 | 2840 → 96 ms | 3408 → 676 ms | 0 → 0 |
| Mobile, 390 × 844 | 1272 → 1356 ms | 1856 → 1948 ms | 0 → 0 |

The local desktop render benefited from removing the failed external request. The measured mobile render was slightly slower in this sample, which also loads the actual font locally. The verified bundle reduction stands independently of those timings. Initial navigation made no viewer or PDF.js request. Images opened in the drawing viewer and Lightbox without loading PDF.js. The isolated fixture still loads PDF.js only when opening a PDF.

## SEO, contact and privacy

- The raw HTML has the Lakshay Jaggi page title and approved description, website Open Graph type, title, description, theme colour, icon and a summary card. The app maintains semantic main, navigation and project regions, approved image alternatives, `mailto:` contact and person structured data. No placeholder identity text was found in the interface.
- The actual production URL is unset. Set `siteUrl` to the selected HTTPS address. Set `seo.canonicalUrl` only for an explicit override. Set `socialImage` only after selecting a public sharing image. The configured build lists one canonical page, since section fragments are part of that page. Until then, the build omits host-specific tags, robots and sitemap files. [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- The contact link activates `mailto:jaggilakshey@gmail.com` on tested desktop and mobile viewport clicks and is keyboard reachable. The suite captures the action before handing it to the operating system. No form, backend submission or outbound email was used.
- The 224-file production inventory contains exactly ten approved portfolio PNGs, matching the approved ledger hashes and containing only image header, pixel data and end chunks. The other public files are site assets, fonts and licence, header configuration, and PDF.js runtime support. No private drawings, JPEG originals, blocked ceiling image, private filenames, review folder, deployment credentials, environment files, source maps or fixture files were detected. The credential scan checked common key formats and project references. All 19 original files match the prior SHA-256 snapshot.

## Production review scope

The desktop hero and Selected Works and the mobile lounge viewer were visually inspected from the built site. The approved name and role, layout, available portfolio media and drawing controls appeared as expected. Contact uses the email link and the five unavailable entries show their existing placeholders. Tests exercise every project card, drawing-index link and media action.

The final `npm test` run recorded 59 passes, zero failures and one expected skip. Each browser passed the production regression at 1440 × 900, 768 × 1024, 390 × 844 and 320 × 720.

| Browser | Passed | Skipped | Axe scans | Violations |
|---|---:|---:|---:|---:|
| Chromium | 20 | 0 | 19 | 0 |
| Firefox | 19 | 1 | 19 | 0 |
| Microsoft Edge | 20 | 0 | 19 | 0 |

The Firefox skip is the Chromium-only simulated pinch test. The first bookmark-fix run revealed a Firefox warning on ordinary URLs with no fragment. The final empty-fragment guard resolved it without changing test expectations. No local console errors, missing assets or horizontal overflow were recorded in the final run. Keyboard navigation, focus restoration, viewer loading and fallback, and browser-emulated reduced motion passed. Spoken screen-reader output, physical touch, OS-level reduced motion and the actual mail-app handoff were outside this run.

The code changes are in `src/App.jsx` for bookmark handling, `src/main.jsx`, `src/components/motion.jsx`, `src/components/Navbar.jsx`, `src/components/Lightbox.jsx`, `src/sections/Hero.jsx` and `src/sections/Contact.jsx` for Motion, and `index.html`, `src/index.css` and `src/assets/quicksand-*.woff2` for local fonts. `public/quicksand-OFL.txt` carries the upstream font licence. `public/favicon.png` is the favicon. `vite.config.js`, `src/data/siteMetadata.js` and `src/components/Seo.jsx` handle the metadata and dev-server exclusions, and `public/_headers` configures Netlify. `tests/fixtures/main.jsx` supplies the same animation features to the independent viewer test app. `tests/portfolio.spec.js` covers the new bookmark, contact activation, font and SEO checks. The site and project data, approved imagery and dependencies are unchanged.

## Hosting assessment

| Provider | Fit for this portfolio |
|---|---|
| **Netlify** | Recommended. The owner can drag the already inspected `dist` folder into the dashboard without a Git connection. Custom domains, HTTPS and rollback to a retained successful deployment are supported. The credit-based Free plan is suitable for a modest launch if traffic stays within its cap. The documented plan has 300 credits per month with a hard limit, so monitor usage. Current fragment navigation needs no SPA catch-all. [Manual deployment](https://docs.netlify.com/deploy/create-deploys/) · [Free plan](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/) · [Rollback](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/) |
| **Vercel** | Vite-compatible with CLI deployment, custom domains and HTTPS. It needs no custom SPA rewrite for this project’s fragment links. The Hobby plan is restricted to personal, non-commercial use, which should be assessed before using it for a portfolio that invites professional work. [Vite support](https://vercel.com/docs/frameworks/frontend/vite) · [CLI deployment](https://vercel.com/docs/projects/deploy-from-cli) · [Hobby eligibility](https://vercel.com/docs/plans/hobby) |
| **Cloudflare Pages** | Direct Upload accepts the built folder. The Free plan fits a small static site, and custom domains are supported. An apex domain requires Cloudflare nameservers. Pages’ default SPA behaviour can serve HTML for an unmatched asset, so check missing-file handling if choosing it. Cloudflare also directs new static-site CLI deployments toward Workers Static Assets. [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Limits](https://developers.cloudflare.com/pages/platform/limits/) · [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Serving behaviour](https://developers.cloudflare.com/pages/configuration/serving-pages/) |

See the [deployment guide](PHASE_9_DEPLOYMENT_GUIDE.md) and [launch checklist](PHASE_9_FINAL_CHECKLIST.md). No host account was used and no site was uploaded.
