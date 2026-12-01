# Phase 9 — Final Launch Checklist

## Completed locally

- [x] Clean production build generated from the existing Vite project.
- [x] Chromium, Firefox and Edge regression passed across four viewport sizes. All 57 axe scans reported zero violations.
- [x] All 8 projects, 25 deliverables, 20 populated entries and 5 unavailable entries verified.
- [x] Ten approved PNGs match the approval ledger. Private originals, blocked material, fixtures and source maps excluded.
- [x] Creator identity, email action, typography, sitemap generation and sharing metadata configuration checked.
- [x] Deployment settings, cache and security headers, manual upload and rollback documented.
- [x] The unresolved wall profile and blocked bedroom-ceiling media still use their existing placeholders.

## Owner decisions before release

- [ ] Authorise the first public deployment.
- [ ] Confirm Netlify as the host and review the chosen account’s usage allowance.
- [ ] Choose the final HTTPS address. Decide whether to use an assigned address or a domain you control.
- [ ] Select an approved social sharing image if desired. The site can use a text sharing card.

## Release and hosted checks

- [ ] Set `siteUrl` once the final address is known. Use `seo.canonicalUrl` only for an explicit override. Rebuild with any approved `socialImage` setting.
- [ ] Open the local production preview and check the exact folder to be released. Keep a private rollback copy.
- [ ] Upload only `dist` to the selected project after approval.
- [ ] Verify expected HTTPS and hostname redirects. Check response headers and make sure a missing asset returns 404.
- [ ] Open at desktop and mobile sizes. Reload a project fragment, test both lounge sheets and drawing fit, zoom, Escape and focus restoration.
- [ ] Open the contact action from a desktop and a phone and confirm the draft recipient is `jaggilakshey@gmail.com`.
- [ ] Verify the final canonical URL, `robots.txt`, `sitemap.xml`, favicon and sharing preview. Browser behaviour, DNS, certificates and social caches must be checked on the actual host.
- [ ] Record the live URL, date, and deployment ID or rollback folder.

Physical touch, spoken screen-reader output and operating-system reduced motion were outside the Phase 9 automated browser run. The checks can use the local production preview without publishing.
