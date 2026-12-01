import { readFileSync, readdirSync, statSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { normaliseProjects } from './src/data/normaliseProjects.js';
import { getPublicSiteUrls } from './src/data/siteMetadata.js';

function validatePortfolio() {
  return {
    name: 'validate-portfolio-data',
    buildStart() {
      const records = JSON.parse(readFileSync(new URL('./src/data/projects.json', import.meta.url), 'utf8'));
      normaliseProjects(records, {
        has(src) {
          return statSync(new URL('./public' + src, import.meta.url), { throwIfNoEntry: false })?.isFile();
        },
      });
    },
  };
}

function pdfResources() {
  return {
    name: 'portfolio-pdf-resources',
    apply: 'build',
    generateBundle() {
      for (const directory of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
        const folder = new URL(`./node_modules/pdfjs-dist/${directory}/`, import.meta.url);
        for (const file of readdirSync(folder, { withFileTypes: true })) {
          if (!file.isFile()) continue;
          // The viewer renders PDF pages without loading the PDF.js scripting sandbox.
          if (directory === 'wasm' && file.name.startsWith('quickjs-eval.')) continue;
          this.emitFile({
            type: 'asset',
            fileName: `pdfjs/${directory}/${file.name}`,
            source: readFileSync(new URL(file.name, folder)),
          });
        }
      }
    },
  };
}

export function portfolioMetadata(site = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'))) {
  const { canonicalUrl, socialImage } = getPublicSiteUrls(site);
  const meta = (attribute, key, content) => ({ tag: 'meta', attrs: { [attribute]: key, content } });

  return {
    name: 'portfolio-metadata',
    transformIndexHtml() {
      const tags = [meta('name', 'twitter:card', socialImage ? 'summary_large_image' : 'summary')];
      if (canonicalUrl) {
        tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: canonicalUrl.href } },
          meta('property', 'og:url', canonicalUrl.href),
        );
      }
      if (socialImage) {
        tags.push(
          meta('property', 'og:image', socialImage.href),
          meta('name', 'twitter:image', socialImage.href),
        );
      }
      return tags;
    },
    generateBundle() {
      if (!canonicalUrl) return;
      const location = canonicalUrl.href.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${location}</loc></url></urlset>\n`,
      });
      this.emitFile({
        type: 'asset', fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', canonicalUrl).href}\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), validatePortfolio(), pdfResources(), portfolioMetadata()],
  server: {
    fs: { deny: [
      '.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/illustrations/**',
      '**/.test-results/**', '**/.android-touch-test/**', '**/PROJECT_HANDOFF.md', '**/PHASE_*.md',
    ] },
  },
});
