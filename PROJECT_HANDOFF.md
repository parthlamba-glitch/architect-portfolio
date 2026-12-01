# Project Handoff: Architectural Portfolio

## 1. Purpose and current state

This is an existing single-page React portfolio for an interior designer / architecture student. It is a client-rendered Vite application with JSON-imported content, reusable React components, Tailwind CSS, Framer Motion, project galleries, a lightbox, a Formspree-ready contact form, and runtime SEO metadata.

The future portfolio direction is now **architectural process, working drawings, technical documentation, design development, and 3D visualisation**. Finished photographs are not a prerequisite. The site should present supplied, authentic work and clearly identify academic, conceptual, ongoing, and completed work.

**This is a handoff, not a feature implementation.** The current implementation is still based on generic sample projects and image galleries; it does not yet model drawing sheets or project status. Do not represent the desired future capabilities as existing features.

### Verified during this audit

- Current production build succeeds with `npm run build`.
- Package scripts provide `dev`, `build`, and `preview`; there is no test script.
- `public/images/` and `src/assets/` contain only `.gitkeep`; there are no real image assets.
- All five project records point to image paths that are not present in the repository.
- `site.json` contains generic identity, biography, education, and experience content, and `REPLACE_ME` configuration values.
- Git reports no commits on `master`; project files are untracked. Establish a baseline commit only with the owner's explicit approval.

The earlier development-session record includes historical phase checks. Those are identified below as historical reports and were not all rerun as part of this audit.

## 2. Directory tree

Generated from the current workspace. `node_modules/`, `dist/`, and `.git/` exist at the root but are generated/dependency/version-control directories, not application source. `node_modules/` and `dist/` are excluded by `.gitignore`.

```text
architect portfolio/
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── public/
│   └── images/
│       └── .gitkeep
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── assets/
    │   └── .gitkeep
    ├── components/
    │   ├── .gitkeep
    │   ├── BigNumber.jsx
    │   ├── Container.jsx
    │   ├── ImagePlaceholder.jsx
    │   ├── ImageWithLoader.jsx
    │   ├── Label.jsx
    │   ├── Lightbox.jsx
    │   ├── Navbar.jsx
    │   ├── Rule.jsx
    │   ├── SectionTitle.jsx
    │   ├── Seo.jsx
    │   ├── TagUnderline.jsx
    │   ├── ToolIcon.jsx
    │   ├── index.js
    │   ├── motion.js
    │   └── motion.jsx
    ├── data/
    │   ├── .gitkeep
    │   ├── projects.json
    │   └── site.json
    ├── hooks/
    │   └── .gitkeep
    ├── sections/
    │   ├── .gitkeep
    │   ├── About.jsx
    │   ├── Contact.jsx
    │   ├── Hero.jsx
    │   ├── ProjectSpread.jsx
    │   └── SelectedWorks.jsx
    └── utils/
        └── .gitkeep
```

### Root files

| File | Purpose and contents | Dependencies / consumers | Status and future work |
|---|---|---|---|
| `package.json` | ES module package metadata, React 18/Vite/Tailwind/Framer Motion dependencies, and `dev`, `build`, `preview` scripts. | npm and Vite workflows. | Functional. No automated test or lint scripts are defined. |
| `package-lock.json` | npm lockfile for the resolved dependency tree. | `npm ci` / `npm install`. | Present. Keep aligned with `package.json` if dependencies are intentionally changed. |
| `index.html` | Vite entry HTML, English language, viewport, static description, theme colour, title, and `#root`. | Vite loads `src/main.jsx`. | Works, but its title/description are generic placeholders until real content is supplied. |
| `vite.config.js` | Enables the Vite React plugin. | Vite dev/build/preview. | Complete for the current client-only app. |
| `tailwind.config.js` | Tailwind content globs, palette aliases, Quicksand font, and custom font weights. | Tailwind/PostCSS processes `src/`. | Complete for current styling; palette values duplicate CSS variables (see design audit). |
| `postcss.config.js` | Runs Tailwind CSS and Autoprefixer. | CSS build pipeline. | Complete. |
| `.gitignore` | Excludes `node_modules`, `dist`, `.DS_Store`, and `*.local`. | Git. | Present. It does not provide a committed baseline; current repository has no commits. |
| `PROJECT_HANDOFF.md` | This handoff document. | None. | Created by this inspection task; sole intended deliverable. |

### Source files

| File | Purpose and contents | Depends on / used by | Status and future work |
|---|---|---|---|
| `src/main.jsx` | Creates the React root, wraps the app in `StrictMode`, imports global CSS. | `App.jsx`, `index.css`, `index.html`. | Complete entry point. |
| `src/App.jsx` | Imports site/project JSON and composes SEO, navbar, hero, selected works, mapped project spreads, About, and Contact. | All top-level sections and data files. | Complete for the current section order. |
| `src/index.css` | Tailwind directives, Google Fonts import, CSS variables, box sizing, smooth-scroll/reduced-motion preference, body and heading resets. | Imported by `main.jsx`. | Functional. Future refinements should keep color definitions synchronized with Tailwind. |
| `src/data/site.json` | Site identity, biography, contact/social data, résumé, SEO and UI strings. | `App.jsx` passes it to sections/components. | Shape is in use, but most identity/content/configuration values are placeholders. |
| `src/data/projects.json` | Five sample project records with descriptions, tools, cover image path, and gallery items. | Imported by `App.jsx` and `SelectedWorks.jsx`. | Renders dynamically, but contains generic copy and nonexistent image paths; schema does not yet support technical deliverables or project status. |
| `src/components/` | Shared layout, labels, rules, counters, tool marks, image loading/fallback, navigation, lightbox, SEO and motion helpers. | Imported into sections and `App.jsx`; barrel at `index.js`. | Main shared component layer. `StaggerItem` and `ImagePlaceholder` are exported by the barrel but the former is not currently used by section code. |
| `src/sections/` | Hero, Selected Works, project spread, About and Contact page sections. | Composed by `App.jsx`; consume site/project data and shared components. | Complete as the current portfolio structure; future drawing-first changes are not implemented. |
| `src/hooks/`, `src/utils/` | Directories currently contain only `.gitkeep`. | None. | No custom hooks/utilities presently exist. |
| `src/assets/` | Source asset directory, currently only `.gitkeep`. | None. | No bundled source assets presently exist. |
| `public/images/` | Static asset location referenced by JSON paths. | Browser requests paths such as `/images/project-01-cover.jpg`. | Currently only `.gitkeep`; add only authentic owner-supplied assets. |

## 3. Application architecture and data flow

### Component hierarchy

```mermaid
flowchart TD
  HTML[index.html: #root] --> Main[src/main.jsx]
  Main --> App[src/App.jsx]
  App --> SEO[Seo]
  App --> Nav[Navbar]
  App --> MainContent[main]
  MainContent --> Hero[Hero]
  MainContent --> Works[SelectedWorks]
  MainContent --> Spreads[ProjectSpread × projects.length]
  MainContent --> About[About]
  MainContent --> Contact[Contact]
  Works --> SharedA[Container / SectionTitle / BigNumber / ImageWithLoader / motion]
  Spreads --> SharedB[Container / ImageWithLoader / Rule / ToolIcon / Lightbox / motion]
  About --> SharedC[Container / ImageWithLoader / ToolIcon / Rule / motion]
  Contact --> SharedD[Container / SectionTitle / Label / Rule / motion]
  ImageWithLoader --> Placeholder[ImagePlaceholder]
  Lightbox --> Placeholder
```

### JSON-to-React data flow

`src/App.jsx` statically imports `site.json` and `projects.json`. It passes `site` to the navbar, hero, About, Contact, and SEO. `ProjectSpread` instances are mapped from `projects.json` in `App.jsx`; `SelectedWorks` separately imports the same project list to render the selected-work cards. Each card links to `#project-${project.id}`, matching the corresponding spread section ID.

```mermaid
flowchart LR
  SiteJSON[src/data/site.json] --> App[src/App.jsx]
  ProjectsJSON[src/data/projects.json] --> App
  SiteJSON --> Nav[Navbar]
  SiteJSON --> Hero[Hero]
  SiteJSON --> About[About]
  SiteJSON --> Contact[Contact]
  SiteJSON --> SEO[Seo]
  ProjectsJSON --> Works[SelectedWorks]
  ProjectsJSON --> Map[projects.map]
  Map --> Spread[ProjectSpread]
  Works -->|#project-id anchor| Spread
```

This is build-time imported JSON, not a CMS, server API, runtime editor, or validated data schema. Keep both data files syntactically valid JSON. Do not rename keys without updating all consumers.

### Project presentation flow

```mermaid
flowchart TD
  ProjectJSON[Project JSON record] --> Card[SelectedWorks card]
  Card -->|anchor #project-id| Spread[ProjectSpread]
  Spread --> Cover[Project cover]
  Spread --> Gallery[Gallery items]
  Gallery -->|button click| Lightbox[Lightbox at selected index]
  Lightbox --> PrevNext[Keyboard / buttons / swipe navigation]
  PrevNext --> GalleryItem[Current gallery item]
  Lightbox -->|Escape / close / backdrop| Return[Restore focus to opener]
```

`ProjectSpread` renders text, tools, cover, and gallery using responsive order classes; the cover is image-first on mobile and text-first in its desktop grid. Clicking a gallery item opens a modal lightbox. The current schema has a separate `cover` and `gallery[]`; no types or section grouping for drawing sheets exist.

## 4. Image loading and fallback implementation

### Actual behavior

`ImageWithLoader.jsx` initializes status to `loading` if `src` is truthy and `error` otherwise. Its effect resets state when `src` changes. It renders an `<img>` only while the source has not failed; `onLoad` marks it loaded, and `onError` marks it failed. Thus a failed request removes the broken `<img>` and leaves the fallback. The placeholder is also visible while the image is still loading, so it acts as a visual loading surface as well as a missing-image fallback.

The outer container retains the requested `aspectRatio`, `objectFit`, width, overflow handling, and caller-supplied class. The image uses lazy loading by default, eager loading plus high fetch priority when `priority` is true, async decoding, and opacity transition. Real images display above the placeholder after successful load; no placeholder overlay remains when ready.

`ImagePlaceholder.jsx` draws an editorial composition from Tailwind utility styles: Soft Paper background, Natural Stone frame lines, a restrained Terracotta upper rule, Muted Olive lower rule, optional two-digit number, and an uppercase label. It is aria-hidden internally. On failed/empty loader images, the parent fallback wrapper uses `role="img"` and the supplied `alt` (or “Image unavailable”) as its accessible name. During loading, that wrapper is not exposed as an image. Project cards/spreads pass project labels and numbers; gallery items pass gallery labels/numbers; About passes “Portrait study”.

`Lightbox.jsx` maintains its own `imageStatus`. A failed gallery image is replaced with the same `ImagePlaceholder` component. It preloads adjacent gallery image sources. The modal preserves keyboard Escape/arrow navigation, previous/next controls, focus trapping, focus restoration, body scroll locking, backdrop closing, swipe navigation, Framer Motion transitions, and reduced-motion handling.

```mermaid
flowchart TD
  Source{src present?} -->|No| Error[status = error]
  Source -->|Yes| Loading[status = loading]
  Loading --> IMG[Render img at opacity 0]
  IMG -->|onLoad| Loaded[status = loaded]
  IMG -->|onError| Error
  Loading -->|while pending| Fallback[Render ImagePlaceholder]
  Error -->|Do not render failed img| Fallback
  Loaded -->|Hide fallback| Visible[Show real image]
```

### Current image asset paths to populate

Only `public/images/.gitkeep` exists. The following exact paths are referenced by current JSON:

- Portrait: `/images/portrait.jpg`
- Covers: `/images/project-01-cover.jpg` through `/images/project-05-cover.jpg`
- Galleries: for each project `01`–`05`, `/images/project-NN-gallery-01.jpg` and `/images/project-NN-gallery-02.jpg`

Do not fill these paths with stock or AI-generated work and do not imply placeholder artwork is project work. For the revised vision, actual supplied drawing sheets, sketches, diagrams, models, renders, or photographs can be added as project assets once the data model supports the deliverable types. Preserve the existing fallback system during any future image/viewer work.

## 5. Design system audit

### Palette and tokens

Current Tailwind `theme.extend.colors` in `tailwind.config.js`:

| Utility token | Value | Current meaning / examples |
|---|---|---|
| `cream` | `#F3EEE5` | Warm ivory page background; existing alias name is historical. |
| `primary` | `#292A26` | Deep charcoal text and controls. |
| `crimson` | `#925039` | Burnt Terracotta labels, accents, and focus outlines; alias name is historical. |
| `olive` | `#62684F` | Muted Olive details used in image placeholders. |
| `stone` | `#D8D0C2` | Rules, borders, placeholder line work. |
| `paper` | `#FBF9F5` | Soft Paper; About and Contact section backgrounds and placeholders. |
| `secondary` | `#68665F` | Secondary copy. |

`src/index.css` also declares `--color-background`, `--color-background-alt`, `--color-text`, `--color-text-secondary`, `--color-accent`, `--color-accent-secondary`, and `--color-border` with the same palette values. The components primarily use Tailwind color utilities; these CSS custom properties are not currently the source of the Tailwind values. This duplication can drift if one set is changed without the other.

### Typography and hierarchy

- Font family: Quicksand, loaded from Google Fonts in `src/index.css` at weights 300, 400, and 600.
- Tailwind weight aliases: `light: 300`, `body: 400`, `heading: 600`.
- Hero title: `text-6xl`, `sm:text-8xl`, `lg:text-9xl`.
- Section titles and project headings: generally `text-3xl sm:text-4xl`.
- Body copy ranges from `text-sm` to `text-lg`, commonly light-weight with relaxed leading.
- Labels and metadata use small uppercase text with expanded letter spacing.
- Font loading depends on external Google Fonts network access; the declared fallback is `sans-serif`.

### Spacing, backgrounds, borders, controls

- Layout uses Tailwind utility spacing rather than a separate spacing-token layer.
- Shared `Container` is full width, max-width `max-w-7xl`, with horizontal padding `px-6 sm:px-8 lg:px-12`.
- Main sections use `py-20 sm:py-28 lg:py-32`; project spreads use their own section spacing.
- `Rule` and most separators use thin `border-stone` rules.
- Main page background is `cream` (Warm Ivory); About and Contact use `paper` (Soft Paper).
- Buttons/links are mainly text links with underline or underline-rule treatment rather than filled cards/buttons.
- Hover/focus accents use Terracotta; explicit `focus-visible` outlines appear on navigation, gallery controls, links, and form controls.
- Project numbers are charcoal at reduced opacity (`text-primary/25`).
- No global custom button system or card/shadow system exists.

### Responsive and animation conventions

- Tailwind default breakpoints are used: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px.
- Selected Works is a horizontal snap scroller at narrow widths, switching to a two-/three-column grid at wider breakpoints.
- Project spread uses mobile image-first order and a three-column desktop grid.
- About and Contact use responsive grid layouts.
- `motion.jsx` supplies `Reveal`, `StaggerContainer`, `StaggerItem`, and `ImageReveal`. Reveal transitions use a shared ease curve, viewport-triggered entrance, and reduced-motion handling. Stagger children use a 0.14-second stagger.
- Hero, Navbar, Lightbox, and project/section wrappers also use Framer Motion directly.
- Reduced-motion support exists in global smooth scrolling and most reveal/menu/lightbox/hero animations. Contact status/button motion does not explicitly consult `useReducedMotion`; consider this a small accessibility consistency improvement, not a redesign prerequisite.

### Styling observations

- Existing class names `cream`, `primary`, and `crimson` are legacy semantic aliases; they now mean ivory, charcoal, and terracotta respectively. Preserve their current mappings unless deliberately renaming all usages consistently.
- The palette appears centralized in Tailwind, but CSS custom properties duplicate the same values and are currently unused by utility classes.
- Several inline JSX sections are long and compactly formatted, but this is not a functional blocker.
- Do not alter layouts or typography merely to implement the revised content direction; make a defined task and preserve existing responsive behavior.

## 6. JSON data schemas and current content

### `src/data/site.json`

| Field | Current value / format | Purpose and consumers | Placeholder / follow-up |
|---|---|---|---|
| `name` | `"Your Name"`; string | Navbar, Hero, About, SEO/schema. | Placeholder; replace with owner-approved name. |
| `role` | `"Interior Designer & Architect"`; string | Hero and Person JSON-LD. | Generic positioning; confirm accurate wording. |
| `tagline` | Lorem ipsum string | Hero. | Replace with authentic positioning copy. |
| `universityOrStudio` | `"Your University / Studio"`; string | Hero label. | Placeholder. |
| `bio` | Lorem ipsum string | About and SEO JSON-LD. | Replace with verified biography. |
| `portrait` | `/images/portrait.jpg`; string path | About image and SEO Person image. | File absent; add supplied portrait or retain fallback. |
| `email`, `phone`, `location` | `"REPLACE_ME"`; strings | Contact section; email/phone become `mailto:`/`tel:` links. | Configure only owner-approved contact values. |
| `social` | object with `behance`, `linkedin`, `instagram`, currently `"REPLACE_ME"` | Navbar and Contact external links; SEO `sameAs`. | Replace with real profile URLs; placeholder/empty values are hidden by current sections. |
| `interests` | string array | About list. | Includes generic `"Lorem ipsum"` and other generic entries. |
| `education` | array of `{degree, institution, year, details}` | About education and SEO alumni data. | Current degree/institution/details are placeholders; year is `REPLACE_ME`. |
| `designSkills` | string array | About skills list. | Generic capability labels; owner should verify. |
| `experience` | array of `{role, organization, duration, description}` | About experience. | Current role, organization and description are placeholders; duration is `REPLACE_ME`. |
| `certifications` | array of `{name, issuer, year}` | About certifications. | Name is placeholder; issuer/year are `REPLACE_ME`. |
| `competitions` | array of `{name, achievement, year}` | About competitions. | Name is placeholder; achievement/year are `REPLACE_ME`. |
| `softwareSkills` | array of `{name, icon}` | About tool list; `ToolIcon` maps supported icon strings. | Presently lists AutoCAD, SketchUp, Photoshop, Illustrator, Blender. Confirm actual proficiency; icon map has no dedicated Blender/Illustrator paths and renders letter fallback for unknown keys. |
| `resumeUrl` | `"REPLACE_ME"`; string path/URL | About download link; link is omitted for placeholder. | Supply only a real, owner-approved PDF location. |
| `siteUrl` | `"REPLACE_ME"`; absolute site URL expected | SEO canonical/OG URL and Person URL gating. | Configure on deployment. |
| `socialImage` | `"REPLACE_ME"`; URL/path expected | Open Graph and Twitter image metadata. | Add a real portfolio preview asset. |
| `formspreeEndpoint` | `"REPLACE_ME"`; Formspree endpoint URL | Contact form fetch submission. | Form is intentionally configuration-guarded until set. |
| `ui` | object of labels/copy | Navbar and all sections, including form states/validation. | Some copy is generic but not personal data. Keep keys aligned with consumers. |
| `seo` | `{title, description, canonicalUrl}` | SEO title, description, canonical metadata. | Title/description are placeholder; canonical is `REPLACE_ME`. |

The `ui` object currently defines: `greeting`, `homeLabel`, `worksLabel`, `aboutLabel`, `contactLabel`, `scrollLabel`, `worksTitle`, `worksSubtitle`, `aboutTitle`, `aboutSubtitle`, `educationTitle`, `designSkillsTitle`, `experienceTitle`, `certificationsTitle`, `competitionsTitle`, `softwareSkillsTitle`, `interestsTitle`, `contactTitle`, `contactSubtitle`, `contactIntro`, `socialLabel`, `contactFormTitle`, `nameLabel`, `namePlaceholder`, `emailLabel`, `emailPlaceholder`, `messageLabel`, `messagePlaceholder`, `submitLabel`, `sendingLabel`, `successMessage`, `errorMessage`, `configurationMessage`, `requiredMessage`, and `invalidEmailMessage`.

`Hero` and `Navbar` access some `site.ui` values directly; `About` and `Contact` use `site.ui || {}`. There is no runtime schema/default validation, so removing expected keys can result in missing labels or runtime errors. Keep the existing UI shape or update consumers in the same scoped change.

### `src/data/projects.json`

The file is an array of five records. Each record currently has:

| Field | Shape / meaning | Current values or caveat |
|---|---|---|
| `id` | Stable string used for React key and `#project-${id}` anchor. | `project-01` through `project-05`. Keep unique and stable. |
| `slug` | String intended as human-readable slug. | Present but not currently used by components. |
| `title` | Project display title. | `Project Title 01` through `Project Title 05`; placeholders. |
| `type` | Project type/description. | Generic residential/commercial/etc. values; not project status. |
| `category` | Category string. | `RESIDENTIAL`, `COMMERCIAL`, `HOSPITALITY`, or `WORKSPACE`. |
| `year` | String displayed as metadata. | All are `"2026"`; verify actual dates. |
| `descriptions` | String array shown in the project spread. | Lorem ipsum sample text. |
| `tools` | String array of tool keys/names. | `autocad`, `sketchup`, `photoshop`; displayed using a hardcoded name map plus `ToolIcon`. |
| `cover` | Static path string for the main image. | `/images/project-NN-cover.jpg`; all files absent. Empty/failing sources show placeholder. |
| `gallery` | Array of `{image, caption}`. | Two entries per sample project, both files absent and captions generic. |

#### Adding a project with the current schema

1. Add one valid JSON object to the `projects.json` array.
2. Provide a unique `id` (it defines the spread anchor), title, and content.
3. Use the existing `cover`, `gallery`, `descriptions`, and `tools` fields.
4. Put real supplied assets under `public/images/` at exactly the referenced paths.
5. Verify the Selected Works anchor points to the generated spread.

No separate component edits are needed to render another record under the current shape. However, the current shape cannot distinguish academic/conceptual/ongoing/completed work, attach many deliverable kinds, group process stages, add drawing-specific captions/scale/legibility metadata, or record provenance. A proposed extension is in section 10; it is not implemented.

## 7. Sections and reusable components

| File | Current responsibility | Future note |
|---|---|---|
| `Navbar.jsx` | Desktop anchors (`home`, `works`, `about`, `contact`), mobile menu with expanded state, initial menu-link focus, Escape close and focus return to menu button; displays configured social URLs in mobile menu. | No working-drawings or visualisation anchors currently exist. |
| `Hero.jsx` | Data-driven studio label, greeting, name, role, tagline, scroll link. Direct Framer Motion entrance with reduced-motion check. | Positioning copy needs to emphasize verified architectural process capability. |
| `SelectedWorks.jsx` | Maps all projects into numbered cover cards with title/year/category and anchor links. Mobile snap scroller, desktop grid. | Does not curate a subset; all records are included. |
| `ProjectSpread.jsx` | Renders one project title/category/year/descriptions/tools/cover/gallery; mobile image-first layout; manages which gallery image opens in Lightbox. | No technical drawing categories, project status, design stages, or drawing viewer. |
| `About.jsx` | Conditional portrait, name, bio, interests, education, skills, experience, competitions, certifications, software, and résumé. | Some placeholder content can render as literal text because not every field filters `"Your..."`/Lorem ipsum. Verify all credentials before publication. |
| `Contact.jsx` | Conditional contact/social details and accessible form; validates required fields/email, checks endpoint, sends JSON with Fetch, disables during loading, clears on successful HTTP response, retains values on failure, includes `_gotcha`. | Real delivery cannot be tested until endpoint is configured. Current `catch` displays generic error without logging details; no server/backend exists. |
| `ImageWithLoader.jsx` | Aspect-ratio wrapper, lazy/eager image loading, async decode, fetch priority, loading/error state and placeholder. | Preserve this contract for drawings and other media. |
| `ImagePlaceholder.jsx` | Warm editorial line-art fallback with label and optional number. | Reuse for any new image/drawing media fallbacks. |
| `Lightbox.jsx` | Accessible modal image viewer: focus/scroll control, keyboard and swipe navigation, adjacent-image preload, captions, backdrop closing, animated transitions. | Built for raster `<img>` gallery items, not high-resolution drawing pan/zoom or PDF pages. |
| `Seo.jsx` | Runtime title, description, theme-color, Open Graph, Twitter, canonical link, and Person JSON-LD. Filters some obvious placeholder values. | Verify final URLs/canonical config before deployment. |
| `motion.jsx`, `motion.js` | Framer Motion helpers and re-export entry point. | Keep `.jsx` for JSX implementations; `.js` is a barrel. |
| `Container.jsx` | Shared max-width and responsive horizontal padding. | Reuse for new content sections. |
| `SectionTitle.jsx` | Reusable section heading and optional subtitle. | Uses shared typography/color tokens. |
| `Label.jsx`, `TagUnderline.jsx`, `Rule.jsx`, `BigNumber.jsx` | Small shared editorial label, underline/category treatment, horizontal rule, and decorative number. | Keep restrained and accessible; number is aria-hidden. |
| `ToolIcon.jsx` | Inline SVG or initial-letter fallback for software/tool label. | Tool icon paths are a small fixed map, not a generic icon package. |

## 8. Historical development phases

The following phase progression comes from the earlier session history supplied with this task and is consistent with the current source for the implemented features. Phase-by-phase historical browser checks were not independently rerun during this handoff. The current build was rerun and passed.

| Phase | Implementation / files | Historical checks and current status |
|---|---|---|
| 1. Scaffold/configuration | React 18, Vite, Tailwind v3, PostCSS, global CSS, folder structure, `App.jsx`, `main.jsx`. | Earlier history reports dependency install, build, dev-server startup, HTTP 200. Current build also passes. **Implemented and verified** (current build verified; historical startup checks reported). |
| 2. Design system/reusable components | Shared Container, SectionTitle, Label, TagUnderline, BigNumber, Rule, ToolIcon, ImageWithLoader; temporary showcase. | Earlier history reports component/browser checks. Showcase was later replaced by actual portfolio sections and is not in current `App.jsx`. **Implemented and verified historically; preview is superseded.** |
| 3. JSON data architecture | `site.json`, `projects.json`. | Earlier history reports JSON shape/count/unique ID validation and build. Current JSON is inspected and parses as displayed. Data remains sample content. **Implemented and verified historically.** |
| 4. Navbar and Hero | `Navbar.jsx`, `Hero.jsx`, updates to `site.json`, `App.jsx`. | Earlier history reports menu, Escape, keyboard focus, responsive checks and build. **Implemented and verified historically.** |
| 5. Selected Works | `SelectedWorks.jsx`, UI copy in `site.json`; dynamic project links/cards. | Earlier history reports project count, empty data handling, anchors, responsive checks/build. **Implemented and verified historically.** |
| 6. Project spreads/galleries/lightbox | `ProjectSpread.jsx`, `Lightbox.jsx`, `App.jsx`; gallery/lightbox interaction. | Earlier history reports keyboard/focus/backdrop/swipe/navigation checks, responsive checks/build; synthetic touch coordinate issue was fixed. **Implemented and verified historically.** |
| 7. About | `About.jsx`, related `site.json` labels. | Earlier history reports conditional data checks, image fallback, responsive checks/build. **Implemented and verified historically.** |
| 8. Contact | `Contact.jsx`, `formspreeEndpoint` and form UI labels in `site.json`. | Earlier history reports validation, endpoint guard, mocked success, honeypot and responsive checks. The real endpoint remains `REPLACE_ME`; no real message delivery was tested. **Implemented and verified with mock/config guard historically.** |
| 9. Motion | `motion.jsx`, `motion.js`, Framer Motion use across sections/components. | Earlier history reports motion, reduced-motion, menu/lightbox checks and build. **Implemented and verified historically.** |
| 10. Performance/accessibility/SEO | `Seo.jsx`, image loading work, `index.html`, metadata/schema updates. | Earlier history reports metadata, JSON-LD, responsive, console and build checks; no Lighthouse audit was available. **Implemented and verified historically; Lighthouse not verified.** |
| Warm palette redesign | `tailwind.config.js`, `src/index.css`, visual class updates, `index.html`, `Seo.jsx`. | Current source uses specified warm palette. Prior session reports measured AA contrasts and responsive inspection. **Implemented; build independently verified during the image-placeholder task and this audit.** |
| Editorial image placeholders | `ImagePlaceholder.jsx`, `ImageWithLoader.jsx`, `Lightbox.jsx`, consumers and barrel exports. | Current source inspected; prior session reports rendered fallback/browser responsive checks. Current asset directory confirms files are absent. **Implemented and verified historically; current build passes.** |
| 11. Deployment and README | No deployment/README implementation identified in the current repository. | **Not implemented.** Deployment should wait for real content/assets and owner approval. |

## 9. Placeholder and configuration audit

No credentials or secrets were found or copied into this document. The values below are visible content/configuration placeholders.

| Item | Current value | File location | Required action | Priority |
|---|---|---|---|---|
| Owner name | `Your Name` | `src/data/site.json` (`name`), `seo.title`; `index.html` title | Replace with owner-approved name and final public title. | High |
| Role | `Interior Designer & Architect` | `src/data/site.json` (`role`) | Confirm exact professional/student positioning; do not overstate qualifications. | High |
| Hero studio/institution | `Your University / Studio` | `src/data/site.json` (`universityOrStudio`) | Replace or use a factual studio/institution label. | Medium |
| Tagline / bio / SEO description | Lorem ipsum | `src/data/site.json` (`tagline`, `bio`, `seo.description`); `index.html` description | Replace with accurate owner-supplied copy. | High |
| Education | `Your Degree`, `Your Institution`, lorem details, `REPLACE_ME` year | `src/data/site.json` (`education[]`) | Supply verified credentials and dates. | High |
| Experience | `Your Position`, `Your Organization`, lorem description, `REPLACE_ME` duration | `src/data/site.json` (`experience[]`) | Supply verified experience or remove the entry. | High |
| Certifications/competitions | Generic name and `REPLACE_ME` issuers/achievements/years | `src/data/site.json` (`certifications[]`, `competitions[]`) | Verify or remove; never invent qualifications/awards. | High |
| Interests/skills/software | Generic strings; software names include Blender/Illustrator where icon fallback is used | `src/data/site.json` (`interests`, `designSkills`, `softwareSkills`) | Confirm truthful skills and proficiency; optional icon refinement later. | Medium |
| Contact details | `REPLACE_ME` email, phone, location | `src/data/site.json` | Add only contact details owner wishes to publish. | High before launch |
| Social URLs | `REPLACE_ME` for Behance, LinkedIn, Instagram | `src/data/site.json` (`social`) | Add real profile URLs or leave unconfigured; current UI hides placeholders. | Medium |
| Contact endpoint | `REPLACE_ME` | `src/data/site.json` (`formspreeEndpoint`) | Configure a real Formspree endpoint and test safely. Do not put credentials in source. | High before launch |
| Résumé | `REPLACE_ME` | `src/data/site.json` (`resumeUrl`) | Add a real approved PDF URL/path or keep hidden. | Medium |
| Canonical/site URL | `REPLACE_ME` | `src/data/site.json` (`siteUrl`, `seo.canonicalUrl`) | Configure correct HTTPS production URL. Canonical field should not remain placeholder when `siteUrl` is configured. | High before deployment |
| Social preview image | `REPLACE_ME` | `src/data/site.json` (`socialImage`) | Supply a real share image and correct URL/path. | Medium before launch |
| Portrait | `/images/portrait.jpg` (file absent) | `src/data/site.json`; expected `public/images/portrait.jpg` | Add an owner-approved portrait or retain designed fallback. | Medium |
| Sample project names | `Project Title 01` … `Project Title 05` | `src/data/projects.json` | Replace with owner-supplied work, or remove sample records. | High |
| Sample project copy | Lorem ipsum descriptions/captions | `src/data/projects.json` | Replace with accurate briefs, process, and factual captions. | High |
| Project years/categories/types/tools | Generic sample records; all years currently 2026 | `src/data/projects.json` | Verify each value and distinguish academic/conceptual/ongoing/completed. | High |
| Project cover/gallery media | `/images/project-NN-cover.jpg`, `/images/project-NN-gallery-NN.jpg` (all files absent) | `src/data/projects.json`; expected under `public/images/` | Add only actual project drawings/models/renders/photos supplied by owner; never substitute stock/AI work as authored portfolio work. | High |
| Generic About labels | `"Lorem ipsum"` interest and generic degree/experience records | `src/data/site.json` | Replace/remove before publication. | High |

`site.json` and `projects.json` are content files; preserve their current shapes unless an agreed data migration is underway. No form endpoint or external social links are configured in the inspected data.

## 10. Proposed future project data architecture (not implemented)

The current `cover` plus `gallery[]` model is too narrow for a process-led technical portfolio. A scalable direction is to keep project identity and metadata at the project level and model each piece of work as a typed, ordered deliverable. Do not migrate until real examples and required metadata have been agreed with the owner.

Illustrative proposal only:

```json
{
  "id": "stable-project-id",
  "slug": "human-readable-project-slug",
  "title": "Owner-supplied project title",
  "status": "academic",
  "year": "owner-supplied year",
  "location": "",
  "brief": "Verified project brief",
  "designIntent": "Owner-supplied design intent",
  "scope": ["Owner-supplied scope item"],
  "tools": ["verified-tool-key"],
  "deliverables": [
    {
      "id": "unique-deliverable-id",
      "kind": "floor-plan",
      "stage": "technical-documentation",
      "title": "Ground floor plan",
      "asset": "/images/project-id/ground-floor-plan.jpg",
      "alt": "Accurate, concise description of the supplied drawing",
      "caption": "Owner-supplied caption",
      "mediaType": "image",
      "order": 1
    }
  ]
}
```

Recommended principles:

- Use an explicit status vocabulary such as `academic`, `conceptual`, `ongoing`, and `completed`, after confirming definitions with the owner.
- Use a flexible `deliverables[]` array so projects can have different numbers/types of plans, layouts, sketches, sections, elevations, details, boards, models, axonometrics, and renders.
- Keep each deliverable's media path, type, title, accessible alt text, caption, and ordering close together in data.
- Add optional fields only when an actual use case needs them; do not fabricate scale, dimensions, material specifications, or technical facts.
- Consider separate `stage`/`kind` fields for grouping process (concept, development, documentation, visualisation) and type (plan, section, detail, render, etc.).
- If PDFs or very large sheets are needed, explicitly represent media type and viewer behavior; do not force a full sheet through the current raster lightbox without validating legibility/performance.
- Preserve backwards compatibility during migration where practical: a short transition may read current `cover`/`gallery` and new `deliverables`, then remove legacy fields only after content and consumers are migrated.
- Build one data-driven case-study renderer around deliverable types rather than adding one React component per project.

### Recommended future content structure

Use Selected Works as the primary project index. Integrate drawings, design development, and visualisation into each project case study in a deliberate process order, so the visitor can follow the brief → thinking → technical development → visualisation. A standalone Working Drawings or 3D Visualisation overview may be added later as a curated index if there is enough authentic material, but it should link back to case studies instead of duplicating all content. Do not add a separate section solely to make the page appear fuller.

## 11. Proposed website evolution

The current Hero, Selected Works, ProjectSpreads, About, and Contact provide a reasonable shell. The future sequence can retain that structure while strengthening case studies:

1. **Hero:** use accurate name, role/student positioning, concise introduction, and process focus.
2. **Selected Works:** curate actual academic, conceptual, ongoing, or completed work with clear status labels.
3. **Project case studies:** present brief and design intent, then sketches/alternatives/space planning, technical drawings, 3D views/renders, and photography where available.
4. **Working Drawings overview:** optional curated index or featured drawing strip, not a substitute for project context.
5. **3D Visualisation overview:** optional curated index if it adds navigation value; avoid repeating all project images.
6. **About:** verified education, technical/design skills, software proficiency, and relevant experience.
7. **Contact:** retain conditional contact information and endpoint guard.

Keep project case studies as the source of truth; independent section indices should select/link to deliverables, not duplicate content. Drawing sheets need readable scale and detail at mobile and desktop sizes. Assess zoom/pan, downloadable sheets, and responsive image/PDF delivery as a defined future task.

## 12. Development workflow and regression checks

### Available commands

```powershell
npm install
npm run dev
npm run build
npm run preview
```

The dev server normally reports a local URL (Vite defaults to `http://localhost:5173`). `npm run preview` serves the production build after `npm run build`. `npm ci` is suitable for clean lockfile installs.

### Tests

- No automated unit, integration, or browser test framework/scripts are defined in `package.json`.
- This audit ran `npm run build`; it completed successfully.
- Prior phase reports mention manual browser checks, including 375px, 768px, and 1280px viewport checks, menu behavior, anchors, lightbox, form guards, reduced motion, metadata, and placeholders. Those are historical session reports, not a fresh end-to-end regression run for this handoff.
- No Lighthouse score is available; do not claim one.
- A real Formspree delivery cannot be validated until a legitimate endpoint is supplied. Historical browser tests used a mock endpoint, not actual email delivery.

### Regression checklist for future work

- Navbar anchors and mobile menu open/close, Escape, and keyboard focus.
- Selected Works renders every intended project, with unique stable IDs and valid spread anchors.
- Project spread responsive order and conditional content.
- Lightbox opens/closes; previous/next buttons and left/right/Escape keys work; focus returns to opener; swipe behavior remains safe.
- Form required fields, email validation, endpoint-not-configured guard, request loading/disable state, success clearing, and error preservation.
- Ensure no successful message is shown without a successful server response; verify the honeypot remains hidden and in submitted JSON.
- Image success, empty source, failed request, loading placeholder, aspect ratio, lazy/eager behavior, and lightbox failure placeholder.
- Reduced-motion behavior for all animation-bearing UI.
- SEO title/meta/OG/Twitter/canonical/JSON-LD after real data is configured.
- No horizontal overflow and readable technical sheets at 375px, 768px, and 1280px.
- Check browser console warnings/errors and React list-key warnings.

## 13. Technical debt and risk audit

These are inspection findings, not fixes.

| Severity | Finding | Evidence / impact | Classification |
|---|---|---|---|
| Critical | None identified in this bounded source/build audit. | Current production build passes. This is not a full security or deployment audit. | No confirmed critical issue. |
| High | Portfolio content is not launch-ready. | Generic identity, lorem ipsum, sample project titles/years, placeholder qualifications, unconfigured contact fields/form endpoint, and absent project media are present in JSON/assets. Publishing as-is would misrepresent incomplete work. | Confirmed issue. |
| High | No test/lint scripts or automated regression suite. | `package.json` exposes only dev/build/preview. Manual regression depends on a browser and reviewer. | Confirmed limitation; adding tests is a recommendation. |
| High | Project content model cannot express the revised vision. | `projects.json` supports cover plus captioned gallery only; no project status, stages, drawing types, or technical-sheet metadata. | Confirmed capability gap, not a current runtime bug. |
| Medium | Image files are absent. | `public/images` contains only `.gitkeep`; all current JSON paths will fall back. The fallback prevents broken-image UI but does not provide portfolio evidence. | Confirmed content limitation. |
| Medium | Color tokens are duplicated. | Palette is declared in Tailwind config and equivalent CSS custom properties; components use Tailwind tokens while CSS vars are not wired into those tokens. Future edits can drift. | Confirmed maintainability risk. |
| Medium | SEO canonical configuration has a placeholder edge case. | `Seo.jsx` gates canonical creation on configured `siteUrl`, then uses `site.seo?.canonicalUrl || siteUrl`; a truthy `"REPLACE_ME"` canonical value could be assigned if siteUrl is later filled without canonical being updated. | Confirmed configuration risk; test after final URLs are entered. |
| Medium | Form errors lose diagnostic detail. | Fetch errors are caught and replaced by generic UI text; no logging or response detail is retained. The owner sees a friendly error but developers may lack diagnosis. | Confirmed observability limitation. |
| Medium | Static JSON has no schema validation. | Components assume required properties (`site.ui` values and project fields); malformed/renamed data can cause missing UI or runtime issues. | Confirmed resilience limitation. |
| Low | Reduced-motion coverage is not entirely uniform. | Contact status/button Framer Motion does not explicitly call `useReducedMotion`, unlike shared reveal, Hero, Navbar, and Lightbox behavior. | Confirmed accessibility consistency opportunity. |
| Low | Software icon coverage is incomplete. | `ToolIcon` has explicit paths for AutoCAD, Figma, SketchUp, and Photoshop; other names fall back to their first letter. | Confirmed minor UI limitation. |
| Low | `slug` is currently unused; `StaggerItem` is exported but unused in current sections. | Source search and imports show no consumer. | Confirmed cleanup opportunity; do not remove without a scoped need. |
| Low | External font requires network access. | Quicksand is loaded via Google Fonts `@import`; offline/blocked requests use the generic sans-serif fallback. | Confirmed external dependency of presentation. |

This inspection did not establish a broken import, failed production build, or invalid current JSON. It does not constitute a complete accessibility, performance, security, or production hosting audit.

## 14. Development rules for continuation

The next assistant should:

1. Continue from this codebase; do not scaffold or rebuild it.
2. Keep React 18, Vite, Tailwind CSS v3, Framer Motion, and JSON content unless the owner explicitly approves a change.
3. Avoid adding a backend or React Router.
4. Preserve current anchors, component responsibilities, responsive behavior, accessibility, and motion/reduced-motion support when changing them.
5. Preserve the image loading/fallback contract and use only owner-supplied portfolio assets.
6. Treat technical drawings and process material as primary content, not decorative gallery attachments.
7. Clearly distinguish academic, conceptual, ongoing, and completed work based on owner-approved facts.
8. Never invent work, credentials, dimensions, specifications, awards, or experience.
9. Keep visible copy/data in `site.json` and `projects.json` or an agreed future data file.
10. Inspect current consumers before changing a JSON field; update dependent code in one scoped change.
11. Do not change unrelated files or install unnecessary dependencies.
12. Run the production build and test affected behavior at relevant breakpoints.
13. Ask for approval before major design changes, data migrations, deployment, or destructive operations.
14. Explain outcomes simply and distinguish tested behavior from assumptions.

## 15. Recommended roadmap

This roadmap is proposed and unfinished:

1. **Content refinement:** ask the owner for factual identity, positioning, education, experience, skills, contact links, and approved copy; remove generic entries rather than guessing.
2. **Portfolio strategy:** identify real projects and label each academic/conceptual/ongoing/completed; choose what each case study should communicate.
3. **Asset inventory:** gather owner-supplied plans, sketches, layouts, sections, elevations, details, boards, models, renders, and any photos; track provenance and captions.
4. **Data architecture proposal:** agree the flexible project/deliverable schema before coding; plan backward-compatible migration.
5. **Project presentation:** update project case studies to make process and technical documentation legible and coherent.
6. **Drawing viewer evaluation:** decide whether responsive raster, SVG, PDF, or a dedicated viewer best serves real sheet sizes and detail.
7. **Visual/accessibility refinement:** review typography, contrast, keyboard behavior, mobile drawing usability, loading, and empty/failure cases.
8. **Regression testing:** add or define appropriate tests; run functional, responsive, accessibility, and production checks.
9. **Phase 11:** prepare README and deployment only after content, real assets, URLs, endpoint, and owner approval are ready.

## 16. INSTRUCTIONS FOR THE NEXT AI CODING ASSISTANT

You are continuing an existing, partially completed architectural portfolio website. **Do not restart it.** Its main purpose is to show the owner's actual architectural thinking, design development, working drawings, technical documentation, and 3D visualisation. The portfolio should communicate both student experience and emerging professional capability without overstating either.

### Current technical architecture

- React 18 + Vite + Tailwind CSS v3 + Framer Motion.
- One-page app assembled in `src/App.jsx`.
- Static content imported from `src/data/site.json` and `src/data/projects.json`.
- Shared components are in `src/components/`; page sections are in `src/sections/`.
- No backend, router, CMS, or automated test suite.
- Current `npm run build` succeeds.

### Already implemented

- Responsive Navbar and Hero.
- Selected Works cards and per-project spreads.
- Project image gallery and accessible animated lightbox.
- Data-driven About and Contact sections.
- Formspree-ready form with placeholder guard and `_gotcha` honeypot.
- Warm Architectural Editorial colour palette.
- Reusable image loading and editorial placeholders.
- Runtime SEO metadata and Person JSON-LD.
- Framer Motion effects with reduced-motion handling in most animated components.

### Do not change without need/approval

- Do not recreate the project, replace working components wholesale, introduce a backend/router, or add dependencies casually.
- Do not modify unrelated sections or behavior.
- Do not remove the placeholder system.
- Do not invent completed projects, images, drawings, dimensions, specifications, qualifications, awards, or contact details.
- Do not show stock/AI-generated images as the owner's work.
- Do not claim Formspree delivery until a real endpoint and successful server response have been tested.
- Do not start deployment or a major schema/design migration without owner approval.

### Inspect these files first for future tasks

1. `src/App.jsx` — section composition and project mapping.
2. `src/data/site.json` — site content, labels, contact and SEO configuration.
3. `src/data/projects.json` — current sample project schema.
4. `src/sections/ProjectSpread.jsx` and `src/sections/SelectedWorks.jsx` — project presentation and anchors.
5. `src/components/ImageWithLoader.jsx`, `ImagePlaceholder.jsx`, and `Lightbox.jsx` — image/fallback/viewer behavior.
6. Root `tailwind.config.js` and `src/index.css` — palette and global styling.
7. `src/components/motion.jsx` — reusable animation and reduced-motion behavior.

### How to evolve project content safely

- First ask for actual project material and verified project details.
- Agree project status labels and deliverable categories with the owner.
- Propose a flexible `deliverables[]` model before changing existing JSON.
- Plan a backwards-compatible migration from `cover`/`gallery` and keep data rendering generic.
- Make floor plans, layouts, sections, elevations, details, sketches, boards, 3D views, and renders first-class deliverables where provided.
- Keep alt text, captions, type, stage, asset path, and ordering attached to each deliverable.
- Preserve anchor IDs or explicitly migrate every link that depends on them.
- Do not invent technical metadata or infer project completion status.

### Preserve image behavior and test changes

- Keep aspect-ratio reservation, loading state, lazy/eager options, error detection, and the fallback visible during loading or on failure.
- A successfully loaded real asset must replace the placeholder.
- Use the shared fallback for new image-bearing content.
- Keep Lightbox's focus, keyboard, swipe, and reduced-motion behavior if changing its media presentation.
- Run `npm run build`.
- Test the affected interactions and 375px, 768px, and 1280px layouts; inspect overflow, console errors, focus visibility, and missing-image behavior.
- Clearly say if only the placeholder/configuration guard was tested and real image/form delivery was not available.

### Communicate implementation results

State which files changed, describe visible and behavioral impact in plain language, list commands and manual checks actually performed, and disclose unverified items. Keep the task narrow and wait for owner confirmation before major design or data migrations.

**The immediate next task is content refinement and an owner-provided asset/project inventory—not implementation of the new drawing-focused architecture until the real content and desired schema are agreed.**

## 17. Phase 5 approval and Phase 7 validation

The owner approved Phase 5, Drawing and PDF Viewer. The historical next-task note above has been superseded by the later phase approvals.

Outstanding Phase 7 validation:

- [ ] On a physical multi-touch device, test pinch-to-zoom, touch dragging, and the transition from two-finger pinch to one-finger pan. The Phase 7 browser reported zero touch points.
- [ ] With a screen reader, verify spoken announcements for loading, errors, page changes, and zoom status. Phase 7 verified the accessible live-region contents in the browser.
- [ ] Test the viewer with the operating system's reduced-motion preference enabled. The Phase 7 JavaScript preference simulation passed, but the operating system preference was not changed.
- [x] During performance optimisation, recheck PDF.js lazy loading and the sizes of emitted support files. Production request tracing confirmed that the viewer waits for activation and PDF.js and its worker wait for a PDF. Removing the unused scripting payload reduced PDF support files from 3,369,297 to 2,893,960 bytes.

Preserve the approved project data, the current portfolio structure, and all 19 original illustration files. Keep original illustrations private and add media only after separate owner approval.

## 18. Phase 6 approval and Phase 7 start

The owner approved Phase 6, Visual Refinement. The completed refinements tightened the hero and navigation, replaced the mobile Selected Works carousel with an ordered vertical list, distinguished technical and visualisation entries with the existing palette, improved drawing-index tap targets and title wrapping, and clarified the About and Contact layouts. Entrance motion was shortened. The approved project records, anchors, drawing viewer behaviour, and all 19 original illustrations were preserved. The production build and browser regression at 1440 × 900, 768 × 1024, and 390 × 844 passed.

The owner authorised Phase 7, Testing and Optimisation. Deployment and Phase 8 await separate approval.

Phase 7 corrected keyboard focus after section navigation, added a keyboard bypass for the navigation, fixed 320 px horizontal overflow, and made social metadata available in the initial HTML. The drawing dialog now updates persistent live regions for loading, errors, and settled zoom and page status. The initial page loads the font stylesheet from the document head, and the drawing dialog itself is loaded on demand.

The local production Chromium regression covered all eight project links, 22 drawing links and 25 unavailable previews at 1440 × 900, 768 × 1024 and 390 × 844. A 320 px reflow check also passed after correction. An isolated production fixture verified image and multipage PDF rendering, fallback, Escape and focus restoration, and browser live-region contents. A second browser engine could not be connected. The remaining physical-device, spoken screen-reader, and operating-system preference checks are listed above. No approved public media was present to inspect for title-block or metadata redaction.

## 19. Phase 7 core accepted, final validation open

The owner accepted the Phase 7 core implementation. The production build, Chromium regression, responsive checks, performance improvements, and privacy checks passed within the tested scope. Phase 7 remains open pending the checks below and the owner's explicit approval. Phase 8 and deployment remain paused.

### Final validation checklist

- [ ] **Physical touch.** Use a real multi-touch phone or tablet that can reach the local fixture preview. Verify pinch zoom, touch dragging, a smooth transition from two fingers to one, and drawing boundaries. The managed browser reported zero touch points.
- [ ] **Screen reader.** Use an actual screen reader with audible output or a speech transcript. Verify announcements for loading, page changes, zoom, fallback, and errors. Verify the dialog name, focus containment, closing, and restoration to the launch control. Chromium confirmed live-region updates and keyboard behaviour. Spoken output remains unverified.
- [ ] **OS reduced motion.** Enable the operating system's reduced-motion preference and confirm the browser detects it. Check the portfolio entrances and drawing viewer. The simulated JavaScript preference passed, but there has been no OS-level test.
- [x] **Automated Edge and Firefox checks.** The Playwright suite ran in Chromium, Firefox, and installed Microsoft Edge against the local production build and isolated viewer fixtures. Navigation, responsive layout, PDF rendering, keyboard behaviour, and modal interactions passed. Edge and Chromium passed synthetic touch; the Chromium-specific test was skipped in Firefox.

### Public media status and privacy gate

A read-only recheck found eight project records, 25 deliverables with empty media, zero public assets apart from the repository marker, and 19 original illustrations. All 25 unavailable-media states must be preserved. No photographs, renders, or drawing previews have been approved for public use. Stock images, placeholders presented as real work, and original source files are excluded. Public media preparation is separate work after Phase 7.

Before any derivative becomes public, review its visible title blocks and annotations, hidden PDF text, embedded metadata, attachments, and layers. Keep the 19 originals private and in place. Review applies to each proposed derivative before it is approved for publication.

## 20. Phase 7 automated regression

Run `npm run test:browsers` for browser setup and `npm test` for the production and isolated fixture suite. The final run recorded 53 passes, no failures and one intentional Firefox skip. The suite caught and verified fixes for project-number contrast, Selected Works link names, and repeated drawing landmark names. See `PHASE_7_AUTOMATED_TEST_REPORT.md` for measured bundle sizes, axe evidence and the exact scope. Physical Android gestures, spoken screen-reader announcements and OS-controlled reduced motion remain open. Phase 7 is not approved as complete.

## 21. Phase 8.6 identity and media approval

The owner marked Phase 7 complete and directed Phase 8 content preparation. The earlier Phase 7 status above records the state at that stage. Physical-device gestures, spoken screen-reader output and OS-level reduced motion were outside Phase 8.6 automated verification.

The site now presents Lakshay Jaggi’s approved name, title, hero introduction, three-paragraph biography and public email. Contact opens the visitor’s email app. The configured form path is still supported by the component. No social links, qualifications or portrait were supplied. The initial HTML and runtime metadata identify the same portfolio.

The eight projects and 25 deliverables remain in their approved order. All previews remain unavailable. The 11 private derivatives cover 24 deliverables and have no publication approvals. The ceiling sheet is blocked pending review of adjacent-room layout shown in the key plan. The wall-profile deliverable has no selected source. The exact staged files, fingerprints and individual statuses are recorded in `PHASE_8_FINAL_APPROVAL_LEDGER.md`. Review `PHASE_8_COMPLETION_REPORT.md` for the verification scope and results.

After explicit approval of a particular export, use the approved file and neutral public path, preserve existing project data IDs and mapping order, and reuse each shared full-sheet image. Confirm alt text, captions and issue labels against approved facts. Rerun the production and privacy checks with the approved media in place before considering deployment.

## 22. Phase 8.8 approved media integration

The owner approved the ten candidate files listed in the final approval ledger. The local portfolio now displays seven technical PNG sheets and three independent renders across seven projects. Twenty of the 25 deliverables link to approved media. The project order, deliverable order, captions, drawing issues, anchors and professional identity were preserved.

Shared technical sheets appear once inline under their main deliverable. Related entries retain their own drawing links and viewer controls. The existing lounge entry shows the first-floor lounge and formal lounge sheets in that order. The schema supports optional image dimensions and additional labelled previews. Existing records without these fields remain supported.

The wall-profile deliverable and all four bedroom-ceiling deliverables remain unavailable. The ceiling key plan contains dimensioned adjacent-room context. The 19 original files and private gallery stay outside the production output. See `PHASE_8_FINAL_INTEGRATION_REPORT.md` for the production media allowlist, verification evidence and remaining deployment review.
