# Phase 9 — Deployment Guide

The portfolio is a static React/Vite site. The recommended first release is a manual upload of the verified `dist` folder to Netlify. The owner needs a Netlify account to manage and update the site. A custom domain and a Git connection are optional. The upload makes the site public, so do it only after explicit owner approval. [Netlify manual deployment](https://docs.netlify.com/deploy/create-deploys/)

## Settings

| Setting | Value |
|---|---|
| Local Node | Node 24 LTS. Verified with 24.19.0 and npm 11.17.0. The installed PDF.js engine range is `>=22.13.0 \|\| >=24`. |
| Dependency install | `npm ci` |
| Build command | `npm run build -- --emptyOutDir` |
| Publish directory | `dist` from the project root |
| Hosting path | Domain root `/` |
| Hosted environment variables | None for manual deployment. If using a hosted build later, select Node 24 or set `NODE_VERSION=24` if needed. |
| Backend and credentials in source | None |
| Routing | Sections use fragments such as `/#works`. There are no pathname routes and no wildcard rewrite is needed. Missing asset paths should return 404. |
| Headers | Vite packages `public/_headers` as `dist/_headers`. Netlify applies the rules to static resources. |

For a hosted build later, set base directory to the project root, build command to `npm run build`, and publish directory to `dist`. The initial workflow builds locally, so these fields do not need to be entered in Netlify for a manual deployment. [Vite on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) · [Netlify Node versions](https://docs.netlify.com/build/configure-builds/available-software-at-build-time/) · [Static headers](https://docs.netlify.com/manage/routing/headers/)

## Prepare the first release

1. Decide whether to use the assigned Netlify address as the primary URL or attach a custom domain. When the final HTTPS address is known, set `siteUrl` in `src/data/site.json` to that address. Leave `seo.canonicalUrl` unset if it matches `siteUrl`. Set `socialImage` only when an approved public sharing image has been selected. A root-relative path to an approved public asset or an absolute HTTPS URL is accepted. The final URL enables canonical and Open Graph URL tags in the HTML, plus `robots.txt` and a one-page sitemap. A configured sharing image adds static Open Graph and Twitter image tags.
2. From PowerShell in the project folder, run the commands below. If dependencies are already installed from the lockfile and the browser binaries are already available, the install commands can be skipped. The preview process stays active until you press Ctrl+C.

   ```powershell
   npm ci
   npm run test:browsers
   npm test
   npm run build -- --emptyOutDir
   npm run preview -- --host 127.0.0.1
   ```

3. Open the loopback address printed by Vite. Review the build and follow the [final checklist](PHASE_9_FINAL_CHECKLIST.md). The top-level file in the folder to upload must be `dist/index.html`. Keep a private copy of the verified release folder for recovery.
4. After publication is authorised, sign in to Netlify. In the team’s Projects page, choose **Add new project**, then **Deploy manually**. Drag the **dist** folder into the drop zone. Select just the built folder so the website root contains `index.html`, `assets` and `portfolio-media`. Open the assigned HTTPS address after publishing. If this becomes the final URL and was unknown at build time, set `siteUrl`, rebuild, and upload the updated `dist) to the same project. [Add a Netlify project](https://docs.netlify.com/manage/projects/add-new-project/)

## Connect a custom domain and verify HTTPS

1. If you own a domain, go to the existing Netlify project’s **Domain management** and add it as a production domain. Select the preferred primary hostname. Use the exact DNS records shown beside **Pending DNS verification** in your Netlify project. Leave unrelated email records intact. [Configure external DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/)
2. Wait for DNS verification and certificate issuance. In a browser, verify that the final HTTPS address loads without a certificate warning, HTTP redirects to HTTPS, and alternate hostnames land on the intended primary one. Update `siteUrl` if the primary address changed, then rebuild and replace the release folder. [Netlify HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/)
3. In a private browser window, check the home page, a bookmarked drawing fragment, all ten approved media responses, the two lounge sheets, mobile menu and one viewer interaction. On desktop and phone, tap the contact address and confirm the mail draft’s recipient. Check the hosted response headers and any configured canonical URL, sitemap, robots directives and social preview. No email needs to be sent. 

## Update and roll back

- Make changes locally and add media only after approval. Keep the same project and deliverable IDs so bookmarked links remain valid. Rebuild, run the tests, and drag the new `dist` folder into the deployment drop zone on the **existing project’s Deploys page**. Repeat the hosted checks. [Netlify manual updates](https://docs.netlify.com/deploy/create-deploys/)
- If a release is broken, open the previous successful deployment in **Deploys** and choose **Publish Deploy** if available. Alternatively, re-upload the private copy of the previous verified build to the same project. Repeat the HTTPS, navigation and media checks. If the fault involved privacy, avoid rolling back to any version that contains the withdrawn material. [Netlify rollback](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/)
