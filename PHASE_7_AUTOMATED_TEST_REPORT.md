# Phase 7 automated test report

**Run date:** 1 December 2026. **Phase status:** Open for physical-device and assistive-technology validation.

## Final run

| Browser | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Playwright Chromium | 18 | 0 | 0 |
| Playwright Firefox | 17 | 0 | 1 |
| Microsoft Edge | 18 | 0 | 0 |
| **Total** | **53** | **0** | **1** |

The run took approximately four minutes. The Firefox skip is the Chromium-specific CDP touch simulation. All 51 axe scans reported zero violations at each severity. Axe also returned review-only entries for contrast on decorative arrows and symbol controls, and label matching on the viewer's symbol buttons. Those entries are retained in the evidence. The tests separately check accessible control names, and the portfolio errors found on the first run no longer appear.

## Reproduce

```powershell
npm run test:browsers
npm test
```

The suite uses Playwright 1.65.1 and axe-core 4.14.1 as development tools. It runs the production portfolio on loopback port 4186 and a separate fixture build on loopback port 4187. On Windows, it includes Edge when the standard installation is available. The fixtures exercise the real project-to-viewer integration. Generated SVGs and PDFs are emitted only to `.test-results/fixtures/`. The regular build uses its normal entry point and the tests assert that its output contains no fixture, original illustration, or temporary Android test assets.

Playwright writes raw results and attachments to `.test-results/results.json`. The initial failing run's JSON evidence is preserved in `.test-results/initial-results.json`. The JSON contains axe issue IDs and impacts, element selectors, contrast evidence, incomplete checks, and viewer and portfolio request logs. A failing run also writes Playwright traces to the current run output directory.

## Coverage

| Area | Checks |
|---|---|
| Portfolio structure | All eight card destinations and approved project order; all 22 drawing-index destinations and keyboard focus targets; all 25 figures in their approved sequences; unavailable states; no drawing launch button for empty media; no broken fragment links. |
| Responsive | 1440 × 900, 768 × 1024, 390 × 844, and 320 × 720. Checks for horizontal viewport overflow and clipped heading, navigation, and figure text. |
| Keyboard and semantics | Accessible control names, H1 and heading order, main and distinct navigation landmarks, visible skip-link focus, mobile menu focus and Escape, and contact form configuration guard. |
| Axe | Full portfolio plus Home, Selected Works, eight individual projects, About, and Contact. Also runs against the opened mobile menu and drawing dialog in image, PDF, and error states. |
| Viewer | Full-sheet fit and correct aspect ratio for three image formats, text alternatives, buttons and keyboard commands, mouse drag, wheel zoom, limits, pan boundaries, PDF loading and rapid page changes, broken media and fallback, Escape during a deliberately held PDF request, focus trapping and restoration, and live-region content. |
| Simulated preferences/input | Browser-emulated reduced motion in CSS and React with a transition-free viewer surface. Chromium CDP injects touch points for pinch and one-finger continuation. The Chromium-specific simulation is intentionally skipped in Firefox. |
| Network and build | Successful production build, page metadata, unexpected local HTTP errors, failed requests and console errors or warnings on the portfolio, fixture isolation and lazy viewer/PDF resources. Third-party font request failures, if observed, are recorded separately. |

## First run and fixes

The first full run recorded 48 passes, 5 failures and 1 intentional skip. Chromium and Edge reported the same three axe rules. Firefox's aggregated portfolio axe test exceeded its original 60-second test budget. The viewer axe checks passed on all three browsers in that run.

| Severity | Evidence | Correction |
|---|---|---|
| Serious | Axe `color-contrast` on the eight project numbers. The measured contrast was **1.62:1**, below the 3:1 threshold for the large numbers. | Increased the existing charcoal tint from 25% to 55%, preserving the palette and layout. The resulting contrast is approximately **3.33:1**. |
| Serious | Axe `label-content-name-mismatch` on eight Selected Works links. The custom name omitted visible card text. | Let each link derive its name from the visible category, title and preview status. All URLs and approved project titles remain the same. |
| Moderate | Axe `landmark-unique` on the repeated drawing-index labels. | Included each project's title in its drawing landmark's accessible name. |
| Test harness | Simulated pinch worked, but the first run released the pointer that the test then attempted to drag. | Corrected which touch point the test releases. The targeted Chromium rerun passed without a viewer implementation change. |
| Test harness | Firefox exceeded the aggregate axe time budget. | Increased the budget for the full portfolio audit to 120 seconds. |

The targeted Chromium rerun passed the scoped axe audit, 320 px portfolio regression, and simulated touch sequence. The full rerun passed those regressions across all applicable engines.

## Bundle and delivery checks

| Asset | Minified | Gzip |
|---|---:|---:|
| Initial portfolio JavaScript | 313.8 kB | 99.2 kB |
| Drawing viewer chunk | 12.3 kB | 4.9 kB |
| PDF.js module | 501.3 kB | 150.1 kB |
| PDF.js worker | 1.27 MB | 380.1 kB |

The build emits 200 optional PDF support files, totalling 2,893,960 bytes. Vite retains its existing warning about the lazy PDF.js module exceeding 500 kB. The request tests confirmed that the initial portfolio skips the viewer and PDF chunks, an image launch loads the viewer without PDF.js, and a PDF launch requests the sheet, module, and worker. All three engines recorded zero unexpected local errors and zero third-party request failures in the production delivery check.

## Manual checks still open

- Test on a physical Android phone or tablet, including pinch zoom, drag, two-finger release into one-finger pan, and sheet boundaries. The injected browser touch events are a simulation.
- Listen to TalkBack or another real screen reader for loading, page, zoom, fallback, and error announcements, and verify actual user focus behaviour. Axe and the live-region assertions do not verify speech.
- Enable the OS reduced-motion setting and test with a browser that reads it. Playwright emulates the browser preference.
- Review any future approved public derivative separately. All real deliverables retain their unavailable state.
