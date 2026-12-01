import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { getPublicSiteUrls } from '../src/data/siteMetadata.js';

const records = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url), 'utf8'));
const site = JSON.parse(readFileSync(new URL('../src/data/site.json', import.meta.url), 'utf8'));
const sizes = [
  { width: 1440, height: 900 }, { width: 768, height: 1024 },
  { width: 390, height: 844 }, { width: 320, height: 720 },
];
const drawingId = (project, item) => `project-${project.id}--drawing-${item.id}`;
const drawingPaths = [
  '01-bedroom-sheet.png', '01-lounge-first-floor.png', '01-lounge-formal.png', '01-dining-sheet.png',
  '02-bedroom-furniture-sheet.png', '03-bathroom-sheet.png', '04-residential-bar-sheet.png',
].map((name) => '/portfolio-media/drawings/' + name);
const renderPaths = [
  '06-salon-makeup-station.png', '07-bedroom-and-study.png', '08-living-and-dining.png',
].map((name) => '/portfolio-media/visualisations/' + name);
const approvedPathOrder = [...drawingPaths, ...renderPaths];
const mapping = [
  [0, 0, 1, null, 3], [4, 4, 4, 4, 4, 4], [5, 5, 5, 5], [6, 6, 6],
  [null, null, null, null], [7], [8], [9],
];
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function expectImage(image, asset) {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute('src', asset.src);
  await expect.poll(() => image.evaluate((node) => [node.naturalWidth, node.naturalHeight]))
    .toEqual([asset.width, asset.height]);
  await expect(image).toHaveAttribute('alt', /\S/);
}

for (const viewport of sizes) {
  test(`portfolio regression at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !message.location().url.startsWith('https://')) errors.push(message.text());
    });
    page.on('requestfailed', (request) => {
      if (request.url().includes('/portfolio-media/')) errors.push(request.url());
    });
    page.on('response', (response) => {
      if (response.status() >= 400 && response.url().includes('/portfolio-media/')) errors.push(response.url());
    });
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lakshay Jaggi');
    await expect(page.locator('#home').getByText('Interior Designer | Site Execution & Project Management', { exact: true })).toBeVisible();
    await expect(page.locator('#home').getByText('Thoughtful spaces, technical precision and execution-driven design.', { exact: true })).toBeVisible();
    await expect(page.locator('#about p')).toHaveText(site.bio.split('\n\n'));
    const contact = page.locator('#contact');
    const address = contact.getByRole('link', { name: 'jaggilakshey@gmail.com', exact: true });
    await address.evaluate((link) => link.addEventListener('click', (event) => {
      // Observe the actual click without invoking the workstation's mail app.
      event.preventDefault();
      link.dataset.testClickedMailto = link.href;
    }, { once: true }));
    await address.click();
    await expect(address).toHaveAttribute('data-test-clicked-mailto', 'mailto:jaggilakshey@gmail.com');
    await expect(contact.getByRole('form')).toHaveCount(0);
    const cards = page.locator('#works a[href^="#project-"]');
    await expect(cards).toHaveCount(8);
    await expect(page.locator('main figure')).toHaveCount(25);
    await expect(page.locator('main figure').getByText('Preview unavailable', { exact: true })).toHaveCount(5);
    await expect(page.locator('main figure').getByRole('button', { name: /^View drawing:/ })).toHaveCount(18);
    await expect(page.locator('main figure').getByRole('button', { name: /^Enlarge image:/ })).toHaveCount(3);
    const renderedPaths = [];
    expect(await page.locator('main > section[id^="project-"]').evaluateAll((sections) => sections.map((s) => s.id)))
      .toEqual(records.map((p) => 'project-' + p.id));
    for (const [index, project] of records.entries()) {
      const sectionId = 'project-' + project.id;
      const section = page.locator('#' + sectionId);
      const card = cards.nth(index);
      const cover = project.deliverables.find((item) => item.id === project.coverDeliverableId);
      const figures = section.locator('figure');
      await expect(card).toHaveAccessibleName(
        `${project.group === 'technical-documentation' ? 'Technical Documentation' : 'Interior Visualisation'} ${project.title} ${cover.media.preview ? cover.alt : 'Preview unavailable'}`,
      );
      await expect(card).toHaveAttribute('href', '#' + sectionId);
      if (cover.media.preview) {
        await expectImage(card.locator('img'), cover.media.preview);
        await expect(card.locator('img')).toHaveCSS('object-fit', 'contain');
      } else {
        await expect(card.getByText('Preview unavailable', { exact: true })).toBeVisible();
      }
      await card.press('Enter');
      await expect(page).toHaveURL(new RegExp('#' + sectionId + '$'));
      await expect(section).toBeFocused();
      expect(await figures.evaluateAll((figures) => figures.map((figure) => figure.id)))
        .toEqual(project.deliverables.map((item) => drawingId(project, item)));
      for (const [position, item] of project.deliverables.entries()) {
        const figure = figures.nth(position);
        const expected = mapping[index][position];
        if (expected === null) {
          expect(item.media).toEqual({});
          await expect(figure.getByText('Preview unavailable', { exact: true })).toBeVisible();
          await expect(figure.getByRole('button')).toHaveCount(0);
          continue;
        }
        expect(item.media.preview.src).toBe(approvedPathOrder[expected]);
        const owner = cover.media.preview?.src === item.media.preview.src
          ? cover : project.deliverables.find((other) => other.media.preview?.src === item.media.preview.src);
        if (owner === item) {
          await expectImage(figure.locator('img').first(), item.media.preview);
          await expect(figure.locator('img').first()).toHaveAttribute('width', String(item.media.preview.width));
          await expect(figure.locator('img').first()).toHaveAttribute('height', String(item.media.preview.height));
          const view = await figure.locator('img').first().boundingBox();
          expect(view.width / view.height).toBeCloseTo(item.media.preview.width / item.media.preview.height, 2);
          renderedPaths.push(item.media.preview.src);
        } else {
          await expect(figure.getByRole('link', { name: owner.title, exact: true })).toHaveAttribute('href', '#' + drawingId(project, owner));
          await expect(figure.locator('img')).toHaveCount(0);
        }
        if (item.id === 'lounge-elevations') {
          await expect(figure.getByRole('heading', { level: 4 })).toHaveText(['First-floor lounge', 'Formal lounge']);
          const formal = item.media.additionalPreviews[0];
          expect(formal.src).toBe(drawingPaths[2]);
          await expectImage(figure.locator('img').nth(1), formal);
          renderedPaths.push(formal.src);
        }
      }
      const links = section.locator('nav a');
      await expect(links).toHaveCount(project.group === 'technical-documentation' ? project.deliverables.length : 0);
      for (const [drawingIndex, link] of (await links.all()).entries()) {
        const id = drawingId(project, project.deliverables[drawingIndex]);
        await expect(link).toHaveAttribute('href', '#' + id);
        await link.press('Enter');
        await expect(page.locator('#' + id)).toBeFocused();
        await expect(page).toHaveURL(new RegExp('#' + id + '$'));
      }
    }
    expect(renderedPaths).toEqual(approvedPathOrder);
    expect(await page.locator('a[href^="#"]').evaluateAll((nodes) => nodes
      .map((a) => a.hash.slice(1)).filter((id) => !document.getElementById(id)))).toEqual([]);
    expect(await page.locator('h1, h2, h3, nav a, main figure p').evaluateAll((nodes) => nodes
      .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim()))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('a fresh bookmarked drawing URL scrolls to its rendered target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = 'project-project-01--drawing-lounge-elevations';
  await page.goto('/#' + id);
  const figure = page.locator('#' + id);
  await expect(figure).toBeFocused();
  await expect.poll(async () => Math.abs((await figure.boundingBox()).y - 80)).toBeLessThan(16);
});

test('approved drawing sheets and visualisations open with the correct image and restore focus', async ({ page }, info) => {
  const requests = [];
  const errors = [];
  const audits = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const launchers = page.getByRole('button', { name: /^View drawing:/ });
  for (const [position, launcher] of (await launchers.all()).entries()) {
    const expectedPaths = [
      0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6,
    ];
    const title = (await launcher.getAttribute('aria-label')).replace('View drawing: ', '');
    await launcher.press('Enter');
    const dialog = page.getByRole('dialog', { name: title, exact: true });
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    const surface = dialog.getByRole('region', { name: 'Drawing surface' });
    const image = surface.locator('img');
    await expect(image).toHaveAttribute('src', drawingPaths[expectedPaths[position]]);
    await expect(dialog.getByRole('status')).toHaveText('Zoom 100% of fit.');
    if (position === 2) {
      audits.push(await new AxeBuilder({ page }).include('dialog').analyze());
      const fit = await image.boundingBox();
      const area = await surface.boundingBox();
      expect(fit.height).toBeLessThanOrEqual(area.height + 1);
      expect(fit.width / fit.height).toBeCloseTo(3509 / 4963, 2);
      for (let i = 0; i < 5; i++) await surface.press('+');
      const zoom = await image.boundingBox();
      expect(zoom.width).toBeGreaterThan(fit.width);
      await surface.press('ArrowRight');
      expect((await image.boundingBox()).x).toBeLessThan(zoom.x);
      await surface.press('-');
      expect((await image.boundingBox()).width).toBeLessThan(zoom.width);
      await surface.press('0');
      await expect(dialog.getByRole('status')).toHaveText('Zoom 100% of fit.');
      expect((await image.boundingBox()).width).toBeCloseTo(fit.width, 2);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(launcher).toBeFocused();
  }
  for (const [position, launcher] of (await page.getByRole('button', { name: /^Enlarge image:/ }).all()).entries()) {
    await launcher.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: 'Close image gallery' })).toBeFocused();
    await expect(dialog.locator('img')).toHaveAttribute('src', renderPaths[position]);
    await expect(dialog.locator('img')).toHaveCSS('opacity', '1');
    if (position === 0) audits.push(await new AxeBuilder({ page }).include('[aria-modal="true"]').analyze());
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(launcher).toBeFocused();
  }
  expect(errors).toEqual([]);
  expect(requests.filter((url) => /\/assets\/pdf[.-]|\/pdfjs\//.test(url))).toEqual([]);
  await info.attach('axe-approved-media', { contentType: 'application/json',
    body: JSON.stringify(audits.map(({ violations, incomplete }) => ({ violations, incomplete }))) });
  expect(audits.flatMap(({ violations }) => violations.map(({ id, impact, nodes }) =>
    ({ id, impact, targets: nodes.map((node) => node.target) })))).toEqual([]);
});

test('keyboard, names, heading order, landmarks and email contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(1);
  const drawingNavs = page.getByRole('navigation', { name: /^Drawings in this project / });
  await expect(drawingNavs).toHaveCount(5);
  for (const project of records.filter((p) => p.group === 'technical-documentation')) {
    await expect(page.getByRole('navigation', { name: 'Drawings in this project ' + project.title, exact: true })).toHaveCount(1);
  }
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const headings = await page.getByRole('heading').evaluateAll((nodes) => nodes.map((el) => Number(el.tagName.slice(1))));
  expect(headings[0]).toBe(1);
  expect(headings.filter((level) => level === 1)).toHaveLength(1);
  expect(headings.every((level, index) => index === 0 || level <= headings[index - 1] + 1)).toBe(true);
  for (const control of await page.getByRole('link').or(page.getByRole('button')).or(page.getByRole('textbox')).all()) {
    await expect(control).toHaveAccessibleName(/\S/);
  }
  const contact = page.locator('#contact');
  const email = contact.getByRole('link', { name: 'jaggilakshey@gmail.com', exact: true });
  await expect(email).toHaveAttribute('href', 'mailto:jaggilakshey@gmail.com');
  await expect(email).toHaveAccessibleDescription('This link opens your email app to start a message.');
  await expect(contact.getByRole('form')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^(behance|linkedin|instagram) profile$/i })).toHaveCount(0);
  await page.locator('#contact').focus();
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS('outline-style', 'solid');
});

test('mobile navigation passes axe, focuses the first link, closes on Escape and transfers focus', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  const menu = nav.locator('button[aria-controls]');
  await menu.press('Enter');
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeFocused();
  const audit = await new AxeBuilder({ page }).include('nav[aria-label="Primary navigation"]').analyze();
  await info.attach('axe-mobile-nav', { contentType: 'application/json',
    body: JSON.stringify({ violations: audit.violations, incomplete: audit.incomplete }) });
  expect(audit.violations.map(({ id, impact, nodes }) =>
    ({ id, impact, targets: nodes.map((node) => node.target) }))).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.press('Enter');
  await nav.getByRole('link', { name: 'Contact', exact: true }).press('Enter');
  await expect(page.locator('#contact')).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('browser reduced-motion emulation affects CSS and React', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  const offscreen = page.locator('#living-and-dining-title').locator('..');
  await expect(offscreen).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  await expect(offscreen).toHaveCSS('opacity', '0');
});

test('production requests, metadata and build isolation', async ({ page }, info) => {
  const issues = [];
  const requestUrls = [];
  const external = [];
  const local = (url) => url.startsWith('http://127.0.0.1:4186/');
  page.on('request', (request) => requestUrls.push(request.url()));
  page.on('pageerror', (error) => issues.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !message.location().url.startsWith('https://')) issues.push(message.text());
  });
  page.on('requestfailed', (request) => (local(request.url()) ? issues : external)
    .push(request.url() + ': ' + request.failure()?.errorText));
  page.on('response', (response) => {
    if (response.status() >= 400) (local(response.url()) ? issues : external).push(response.status() + ' ' + response.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle('Lakshay Jaggi | Interior Designer');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Lakshay Jaggi | Interior Designer');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', site.seo.description);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#F3EEE5');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.png');
  expect((await page.request.get('/favicon.png')).headers()['content-type']).toContain('image/png');
  const { canonicalUrl, socialImage } = getPublicSiteUrls(site);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content', socialImage ? 'summary_large_image' : 'summary',
  );
  const rawHtml = await (await page.request.get('/')).text();
  if (canonicalUrl) {
    expect(rawHtml).toContain(canonicalUrl.href);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalUrl.href);
  } else {
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }
  if (socialImage) expect(rawHtml).toContain(socialImage.href);
  expect(requestUrls.some((url) => /\/assets\/quicksand-latin-[^/]+\.woff2$/.test(url))).toBe(true);
  expect(requestUrls.some((url) => /fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url))).toBe(false);
  const person = JSON.parse(await page.locator('script[data-seo-person]').textContent());
  expect(person).toMatchObject({ name: 'Lakshay Jaggi', jobTitle: site.role, email: 'mailto:jaggilakshey@gmail.com' });
  expect(person).not.toHaveProperty('sameAs');
  expect(requestUrls.filter((url) => /DrawingViewer-|\/assets\/pdf[.-]|\/pdfjs\/|qa-phase7/.test(url))).toEqual([]);
  expect(issues).toEqual([]);
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
  const files = walk('dist');
  expect(files.filter((f) => /illustrations|fixtures|qa-phase7|android-touch-test|portfolio-media-review/i.test(f))).toEqual([]);
  const mediaFiles = files.map((f) => f.replaceAll('\\', '/').slice('dist'.length))
    .filter((f) => f.startsWith('/portfolio-media/'));
  expect(mediaFiles.sort()).toEqual([...approvedPathOrder].sort());
  for (const path of mediaFiles) {
    expect(digest(readFileSync('dist' + path))).toBe(digest(readFileSync('public' + path)));
  }
  for (const file of files.filter((f) => /\.(html|js|mjs|css)$/.test(f))) {
    expect(readFileSync(file, 'utf8')).not.toMatch(/qa-phase7|android-touch-test|Temporary viewer fixtures/);
  }
  const bundles = files.filter((f) => /[\\/]assets[\\/]/.test(f)).map((f) => {
    const bytes = readFileSync(f);
    return { name: basename(f), bytes: bytes.length, gzip: gzipSync(bytes).length };
  });
  const support = files.filter((f) => /[\\/]pdfjs[\\/]/.test(f));
  await info.attach('performance', { contentType: 'application/json', body: JSON.stringify({
    bundles, pdfSupportFiles: support.length, pdfSupportBytes: support.reduce((n, f) => n + statSync(f).size, 0),
    requestUrls, external,
  }, null, 2) });
});

test('axe checks the full page and each portfolio section', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto('/');
  const scopes = [null, '#home', '#works', ...records.map((p) => '#project-' + p.id), '#about', '#contact'];
  const results = [];
  for (const scope of scopes) {
    const audit = new AxeBuilder({ page });
    if (scope) audit.include(scope);
    const { violations, incomplete } = await audit.analyze();
    results.push({ scope: scope ?? 'full page', violations, incomplete: incomplete.map(({ id, impact, nodes }) =>
      ({ id, impact, targets: nodes.map((node) => node.target) })) });
  }
  await info.attach('axe-portfolio', { contentType: 'application/json', body: JSON.stringify(results, null, 2) });
  expect(results.flatMap((result) => result.violations.map(({ id, impact, nodes }) =>
    ({ scope: result.scope, id, impact, targets: nodes.map((node) => node.target) })))).toEqual([]);
});
