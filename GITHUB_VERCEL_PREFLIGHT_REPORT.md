# GitHub and Vercel preflight

**GitHub upload is blocked by tracked private material.** The local Vite build passes. The repository in its current form is unsafe to push or connect to Vercel, even if the destination is private. No index, branch, commit, remote, history or website file was changed during this preflight.

## Local repository findings

| Check | Result |
|---|---|
| Project root | `C:/Users/Parth/Desktop/architect portfolio` |
| Branch and tip | `main` at `7f0ed91`, tracking `origin/main` |
| History | Nine commits in local refs. Three commits touch the private illustrations or handoff paths. |
| Current index and `HEAD` | All 19 original illustration files and `PROJECT_HANDOFF.md` are tracked. |
| Cached remote-tracking ref | Local `origin/main` also points to `7f0ed91` and contains all 19 originals and the handoff. This is evidence the remote-tracking snapshot already includes them. Current GitHub contents, visibility and access are unverified. |
| Working tree | 23 tracked files modified, 65 untracked and unignored files, and zero staged changes. |
| Current ignore check | `git check-ignore --no-index` confirms `illustrations/` has no matching Git ignore rule. A new rule would still leave all committed copies in history. The existing `.vercelignore` controls Vercel CLI source selection and has no effect on GitHub uploads. |
| GitHub | An `origin` URL points to GitHub. GitHub CLI is unavailable, and no remote was contacted. |

All 19 originals match the previous SHA-256 snapshot. The preflight stopped at the history finding, before editing `.gitignore` or preparing anything to stage. The private reports and review artifacts cannot be certified as excluded from a future commit until the clean export and its ignore rules are reviewed.

## Build and candidate files

The preceding local Vercel preflight build ran `npm run build` successfully and recreated `dist`. The Phase 9 production regression recorded 59 passes and one expected skip, including image loading, navigation, drawing viewer behaviour and PDF.js lazy loading. The approved build contains eight projects, 20 deliverables with media and five unavailable deliverables. The ten approved PNGs are present in `public/portfolio-media/` and are currently untracked and eligible for a later clean export. No new Vercel or canonical settings are needed for this check. Use framework **Vite**, build command `npm run build` and output directory `dist`. The route structure uses fragments, so no catch-all rewrite or `vercel.json` is necessary. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

The candidate first commit for a **separate clean repository** would contain `src/`, the production assets under `public/`, `index.html`, `package.json`, `package-lock.json`, the Vite, Tailwind and PostCSS configurations, and reviewed Git and deployment ignore files. The production media allowlist is the seven drawing PNGs and three visualisation PNGs recorded in the Phase 8 approval ledger. This is a proposed file selection, with no files staged or committed.

Exclude the original `illustrations/` folder, private review gallery and staged derivatives, blocked media, private PDFs and JPEGs, `PROJECT_HANDOFF.md`, all Phase reports and this report, screenshots and recordings, temporary exports, tests and fixtures, `.android-touch-test/`, test results, `node_modules/`, `dist/`, `.vercel/`, environment files, credential files and local caches. The first upload requires checking its actual staged tree and its entire history after a safe approach is authorised.

## Owner action before any upload

1. Open the existing GitHub repository and check its visibility and who has access. Check whether the originals are visible in the file tree or at commit `7f0ed91`. If the repository is public, restrict access promptly if you control it. Existing copies or public forks may still exist. [GitHub repository visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)
2. Keep this repository local and choose how to proceed. The recommended route is a separate clean project export with no inherited history. It preserves the current local repository and lets the first upload be audited independently. A new private GitHub repository is appropriate for that route. Create it as **Private**, then copy the HTTPS URL from **Quick setup → HTTPS**, or from **Code → Local → HTTPS** if that menu is available. Leave it empty until the clean export is verified and the first upload is approved. [Create a GitHub repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
3. Wait to connect GitHub to Vercel until the clean repository has been reviewed and approved. Leave `siteUrl` unset until the final production address is chosen.

Optional read-only checks from this project directory are below. Keep path and remote details private.

```powershell
git --no-optional-locks log --all --oneline -- illustrations/ PROJECT_HANDOFF.md
git --no-optional-locks ls-tree -r --name-only refs/remotes/origin/main -- illustrations/ PROJECT_HANDOFF.md
```

Upload and history-rewrite commands are on hold pending the owner’s decision.
