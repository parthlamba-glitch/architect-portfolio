# Phase 8.7 — Media Integration Plan

**Private plan.** All 25 website deliverables currently display the unavailable-media state. These mappings are proposed for integration only after explicit approval of the exact export in the [owner ledger](PHASE_8_FINAL_APPROVAL_LEDGER.md). Project IDs, deliverable IDs, issue labels, captions, order and anchors stay as recorded.

| Project | Order | Deliverable ID | Full-sheet or render asset | Integration note |
|---|---:|---|---|---|
| `project-01` Residential Interior | 1 | `bedroom-key-plan` | `01-bedroom-sheet.png` | Shares the bedroom sheet with the next entry. |
| | 2 | `bedroom-elevations` | `01-bedroom-sheet.png` | Same sheet. Existing cover deliverable. |
| | 3 | `lounge-elevations` | `01-lounge-first-floor.png` and `01-lounge-formal.png` | One existing deliverable, two distinct complete sheets. |
| | 4 | `wall-profiles` | — | BLOCKED. Source unresolved. |
| | 5 | `dining-elevations` | `01-dining-sheet.png` | Complete dining sheet. |
| `project-02` Custom Bedroom Furniture | 1 | `bedroom-elevation` | `02-bedroom-furniture-sheet.png` | Shared sheet. Existing cover deliverable. |
| | 2 | `bed-plan` | `02-bedroom-furniture-sheet.png` | Same sheet. |
| | 3 | `bed-elevations` | `02-bedroom-furniture-sheet.png` | Same sheet. |
| | 4 | `bed-corner` | `02-bedroom-furniture-sheet.png` | Same sheet. |
| | 5 | `bedside-table` | `02-bedroom-furniture-sheet.png` | Same sheet. |
| | 6 | `ottoman` | `02-bedroom-furniture-sheet.png` | Same sheet. |
| `project-03` Bathroom Interior | 1 | `bathroom-layout` | `03-bathroom-sheet.png` | Shared sheet. Owner to confirm retained product labels. |
| | 2 | `tile-setting-out` | `03-bathroom-sheet.png` | Same sheet. Existing cover deliverable. |
| | 3 | `bathroom-elevations` | `03-bathroom-sheet.png` | Same sheet. |
| | 4 | `niche-section` | `03-bathroom-sheet.png` | Same sheet. |
| `project-04` Residential Bar | 1 | `bar-plan` | `04-residential-bar-sheet.png` | Shared sheet. |
| | 2 | `bar-elevation` | `04-residential-bar-sheet.png` | Same sheet. Existing cover deliverable. |
| | 3 | `bar-notes` | `04-residential-bar-sheet.png` | Same sheet. |
| `project-05` Bedroom Ceiling | 1 | `room-plan` | `05-bedroom-ceiling-sheet.png` | BLOCKED. Adjacent-room context. |
| | 2 | `ceiling-plan` | `05-bedroom-ceiling-sheet.png` | BLOCKED. Same asset. |
| | 3 | `section-aa` | `05-bedroom-ceiling-sheet.png` | BLOCKED. Same asset. |
| | 4 | `ceiling-profile` | `05-bedroom-ceiling-sheet.png` | BLOCKED. Same asset. |
| `salon-makeup-station` Salon Makeup Station | 1 | `main-view` | `06-salon-makeup-station.png` | Single independent image. |
| `bedroom-and-study` Bedroom and Study | 1 | `main-view` | `07-bedroom-and-study.png` | Single independent image. Owner to review the book and screen fills. |
| `living-and-dining` Living and Dining | 1 | `main-view` | `08-living-and-dining.png` | Single independent image. |

## Implementation after approval

- Store each approved file once under a neutral `/portfolio-media/` path with its verified MIME type. Use the complete PNG as `media.preview` under the current schema. A new public thumbnail or revised derivative needs separate review. Use the existing image renderer and preserve each sheet’s full proportions.
- Reuse the same path for the bedroom, furniture, bathroom and bar entries that share a complete sheet. Keep each deliverable anchor and label. Present a shared cover sheet once in its project sequence, with related entries able to reach that sheet from their own anchors.
- The current schema accepts one `media.preview` per deliverable. If both lounge sheets are approved, the integration needs a small, separately implemented multi-sheet presentation within the existing `lounge-elevations` figure, with a keyboard-accessible action for each sheet. Use the first-floor sheet first and the formal lounge second. Keep one figure ID. If only one is approved, use only that sheet and defer the other. Treat both as full sheets.
- Preserve the three independent single-image presentations. Use factual image alternatives and only the verified captions. On technical entries, retain current drawing-issue labels and keep image-only opens independent of PDF.js.
- If all ten reviewable assets are eventually approved, seven project sections gain media and 20 deliverables can be mapped. Five remain unavailable: the wall profiles and the four ceiling deliverables. No unambiguous edit is required for any reviewable file now. If the owner asks to remove the bathroom material names or change the bedroom redactions, keep those affected assets private until revised exports have been inspected and approved. The ceiling needs a privacy decision before any revision or publication.
- After integration, verify every approved mapping, all project and drawing links, viewer focus and fit, image failures, responsive layout and production exclusion of originals, staging material and unapproved derivatives.
