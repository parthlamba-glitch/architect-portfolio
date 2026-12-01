# Phase 8.8 — Final Media Integration Report

**Status** Ten owner-approved PNGs are integrated into the local production build. Seven projects show media and 20 of 25 deliverables have a drawing or render. The build is ready for final deployment review.

## Public media and mapping

| Public path | Project and deliverables |
|---|---|
| `/portfolio-media/drawings/01-bedroom-sheet.png` | Residential Interior · `bedroom-key-plan`, `bedroom-elevations`. Shared sheet displayed under Bedroom wall elevations. |
| `/portfolio-media/drawings/01-lounge-first-floor.png` | Residential Interior · `lounge-elevations`. First sheet in the figure. |
| `/portfolio-media/drawings/01-lounge-formal.png` | Residential Interior · `lounge-elevations`. Second sheet in the same figure. |
| `/portfolio-media/drawings/01-dining-sheet.png` | Residential Interior · `dining-elevations`. |
| `/portfolio-media/drawings/02-bedroom-furniture-sheet.png` | Custom Bedroom Furniture · `bedroom-elevation`, `bed-plan`, `bed-elevations`, `bed-corner`, `bedside-table`, `ottoman`. Shared sheet displayed under Overall bedroom elevation. |
| `/portfolio-media/drawings/03-bathroom-sheet.png` | Bathroom Interior · `bathroom-layout`, `tile-setting-out`, `bathroom-elevations`, `niche-section`. Shared sheet displayed under Floor tile setting-out. |
| `/portfolio-media/drawings/04-residential-bar-sheet.png` | Residential Bar · `bar-plan`, `bar-elevation`, `bar-notes`. Shared sheet displayed under Bar-unit elevation. |
| `/portfolio-media/visualisations/06-salon-makeup-station.png` | Salon Makeup Station · `main-view`. |
| `/portfolio-media/visualisations/07-bedroom-and-study.png` | Bedroom and Study · `main-view`. |
| `/portfolio-media/visualisations/08-living-and-dining.png` | Living and Dining · `main-view`. |

The five unavailable entries are Residential Interior’s `wall-profiles` and Bedroom Ceiling Design’s `room-plan`, `ceiling-plan`, `section-aa` and `ceiling-profile`. The wall profiles lack a confirmed source. The ceiling sheet stays private because the key plan exposes dimensioned adjacent rooms. Each unavailable figure shows a plain placeholder with no viewer control.

## Implementation

- Project records now contain the approved media paths, verified image dimensions and descriptive alternatives. IDs, titles, summaries, captions, drawing issue labels, existing anchors and approved order were preserved. The identity and contact data in `site.json` are byte-for-byte unchanged.
- Related technical deliverables link to the shared inline sheet and can each launch the existing drawing viewer. Deduplication applies to single-image sheets so a shared preview does not hide a distinct PDF, full-resolution detail or multi-sheet presentation. Both labelled lounge sheets keep their own viewer controls under the existing lounge anchor.
- The schema and runtime validator accept optional image dimensions and labelled additional previews. Existing records and media fields remain supported. The new figures reserve image space, decode asynchronously and load lazily. Project cards contain complete images within their existing frames, and the existing Lightbox presents each independent render separately.
- Updated the production browser checks for the approved mapping while retaining the legacy viewer fixtures. The first regression found two issues. Preview deduplication grouped distinct fallback fixtures, and Firefox flagged a low-contrast duplicate number in card loading placeholders. Narrowing deduplication and removing the redundant number resolved both on retest.

## Build and regression

`npm run build` passed. The existing PDF chunk size warning remains. The ten PNGs total 9,202,055 bytes. Initial JavaScript is 321,316 bytes raw and 101,264 bytes gzip. The viewer chunk is 12,309 bytes raw and 4,942 bytes gzip. No PDF.js requests occurred when opening approved images.

| Browser | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Chromium | 19 | 0 | 0 |
| Firefox | 18 | 0 | 1 |
| Microsoft Edge | 19 | 0 | 0 |

- All three browsers passed at 1440 × 900, 768 × 1024, 390 × 844 and 320 × 720. Tests covered eight cards and project sections, 25 figures, 22 drawing-index links, all ten PNGs, shared-sheet relationships, aspect ratios, unavailable states and no horizontal overflow. No local runtime errors or failed media requests were detected. Desktop Selected Works and mobile lounge captures were also visually inspected.
- All 18 technical viewer controls and three render controls opened the expected asset and restored focus on Escape. The public viewer passed fit, keyboard zoom, pan and reset. The isolated suite also passed mouse and wheel controls, image and PDF fallbacks, loading and error behaviour, multipage PDFs, and simulated touch in Chromium and Edge. The Firefox skip is the Chromium-only synthetic touch case.
- All 57 axe scans reported zero violations across the portfolio, mobile navigation, public media dialogs and isolated viewer states. Actual spoken screen-reader output, physical-device touch and the operating system’s own reduced-motion setting were outside this run. Browser-emulated reduced motion passed.

## Privacy and deployment review

Verified that the public media directory and the 218-file production output contain exactly the ten approved PNGs, matching their staged SHA-256 fingerprints. Each PNG contains only the image header, pixel data and end chunks. Build paths and application files were checked for private source names, known client and studio identifiers and staging and fixture markers. The output contains no private original PDF or JPEG, blocked ceiling sheet, staged gallery, private review document or test fixture. Hash checks confirmed all 19 originals and all 11 staged derivatives are unchanged.

For final deployment review, confirm the public domain and canonical URL, review the populated build at the intended host path and verify media responses, navigation and the email link on that host. Deploy only the production build output. The five unavailable entries can remain in their current state until the owner supplies a wall-profile source and clears the ceiling privacy issue.
