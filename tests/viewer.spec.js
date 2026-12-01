import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const fixture = 'http://127.0.0.1:4187/tests/fixtures/index.html';
const launcher = (page, name) => page.getByRole('button', { name: 'View drawing: ' + name, exact: true });
const surface = (dialog) => dialog.getByRole('region', { name: 'Drawing surface' });

async function open(page, name) {
  await launcher(page, name).press('Enter');
  const dialog = page.getByRole('dialog', { name, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  return dialog;
}

async function box(locator) {
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  return bounds;
}

async function checkFit(dialog, element, ratio) {
  await expect(element).toBeVisible();
  const [area, image] = await Promise.all([box(surface(dialog)), box(element)]);
  expect(image.x).toBeGreaterThanOrEqual(area.x - 1);
  expect(image.y).toBeGreaterThanOrEqual(area.y - 1);
  expect(image.x + image.width).toBeLessThanOrEqual(area.x + area.width + 1);
  expect(image.y + image.height).toBeLessThanOrEqual(area.y + area.height + 1);
  expect(image.width / image.height).toBeCloseTo(ratio, 2);
  expect(await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
}

for (const [name, ratio, viewport] of [
  ['Landscape', 1.5, { width: 1440, height: 900 }],
  ['Portrait', 0.625, { width: 390, height: 844 }],
  ['Wide', 4, { width: 320, height: 720 }],
]) {
  test(`fits a full ${name.toLowerCase()} image with an accessible alternative`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(fixture);
    const dialog = await open(page, name);
    const image = dialog.getByRole('img', { name: name + ' geometry fixture' });
    await checkFit(dialog, image, ratio);
    await expect(image).toHaveAttribute('alt', name + ' geometry fixture');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(launcher(page, name)).toBeFocused();
  });
}

test('dialog focus, keyboard controls, mouse pan, wheel zoom and sheet boundaries', async ({ page }) => {
  await page.goto(fixture);
  const dialog = await open(page, 'Landscape');
  const drawing = surface(dialog);
  const image = drawing.locator('img');
  await expect(image).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(drawing).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  const initial = await box(image);
  await drawing.press('+');
  await expect(dialog.getByRole('status')).toHaveText('Zoom 125% of fit.');
  for (let i = 0; i < 6; i++) await drawing.press('+');
  const area = await box(drawing);
  const zoomed = await box(image);
  await drawing.press('ArrowRight');
  expect((await box(image)).x).toBeLessThan(zoomed.x);
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width / 2 + 80, area.y + area.height / 2 + 60, { steps: 5 });
  await page.mouse.up();
  expect((await box(image)).y).toBeGreaterThan(zoomed.y);
  await drawing.press('0');
  await expect(dialog.getByRole('status')).toHaveText('Zoom 100% of fit.');
  expect((await box(image)).width).toBeCloseTo(initial.width, 2);
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
  await page.mouse.wheel(0, -140);
  await expect.poll(async () => (await box(image)).width).toBeGreaterThan(initial.width);
  for (let i = 0; i < 10; i++) await drawing.press('+');
  await expect(dialog.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
  async function dragTo(x, y) {
    const centerX = area.x + area.width / 2;
    const centerY = area.y + area.height / 2;
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 4 });
    await page.mouse.up();
  }
  for (let i = 0; i < 14; i++) await dragTo(area.x + area.width - 2, area.y + area.height - 2);
  const topLeft = await box(image);
  expect(topLeft.x).toBeCloseTo(area.x, 0);
  expect(topLeft.y).toBeCloseTo(area.y, 0);
  for (let i = 0; i < 24; i++) await dragTo(area.x + 2, area.y + 2);
  const bottomRight = await box(image);
  expect(bottomRight.x + bottomRight.width).toBeCloseTo(area.x + area.width, 0);
  expect(bottomRight.y + bottomRight.height).toBeCloseTo(area.y + area.height, 0);
  await dialog.getByRole('button', { name: 'Fit to sheet' }).click();
  await expect(dialog.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  await drawing.press('Escape');
  await expect(launcher(page, 'Landscape')).toBeFocused();
});

test('single and multipage PDF render after activation, including rapid page changes', async ({ page }, info) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  const requests = [];
  const errors = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().endsWith('qa-phase7-missing.svg')) errors.push(response.url());
  });
  await page.goto(fixture);
  await expect(launcher(page, 'Single page')).toBeVisible();
  const pdfRequests = () => requests.filter((p) => /\.pdf$|\/assets\/pdf[.-]|\/pdfjs\//.test(p));
  expect(pdfRequests()).toEqual([]);
  const raster = await open(page, 'Landscape');
  await expect(raster.locator('img')).toBeVisible();
  expect(pdfRequests()).toEqual([]);
  expect(requests.some((p) => p.includes('DrawingViewer-'))).toBe(true);
  await page.keyboard.press('Escape');
  const single = await open(page, 'Single page');
  await checkFit(single, single.locator('canvas'), 1.5);
  await expect(single.getByRole('group', { name: 'PDF pages' })).toHaveCount(0);
  expect(pdfRequests().some((p) => p.includes('qa-phase7-single.pdf'))).toBe(true);
  expect(pdfRequests().some((p) => /\/assets\/pdf-/.test(p))).toBe(true);
  // Firefox's Playwright request surface can omit worker-scoped requests.
  await info.attach('asset-requests', { contentType: 'application/json', body: JSON.stringify(requests) });
  await page.keyboard.press('Escape');
  const multi = await open(page, 'Multiple pages');
  await expect(multi.getByRole('status')).toHaveText('Page 1 of 3. Zoom 100% of fit.');
  const next = multi.getByRole('button', { name: 'Next page' });
  await next.press('Enter');
  await next.press('Enter');
  await expect(multi.getByRole('status')).toHaveText('Page 3 of 3. Zoom 100% of fit.');
  await expect(next).toBeDisabled();
  await checkFit(multi, multi.locator('canvas'), 3);
  await multi.getByRole('button', { name: 'Previous page' }).press('Enter');
  await expect(multi.getByRole('status')).toHaveText('Page 2 of 3. Zoom 100% of fit.');
  await checkFit(multi, multi.locator('canvas'), 2 / 3);
  expect(errors).toEqual([]);
});

test('broken image, PDF fallback and terminal error have correct states', async ({ page }) => {
  await page.goto(fixture);
  const fallback = await open(page, 'Invalid PDF with fallback');
  await expect(fallback.locator('img')).toBeVisible();
  await expect(fallback.getByRole('status')).toContainText('Showing the approved preview.');
  await expect(fallback.getByRole('status')).toHaveAttribute('aria-atomic', 'true');
  await page.keyboard.press('Escape');
  for (const name of ['Broken image', 'All media fail']) {
    const figure = launcher(page, name).locator('..');
    await expect(figure.getByText('Preview unavailable', { exact: true })).toBeVisible();
    const dialog = await open(page, name);
    await expect(dialog.getByRole('alert')).toHaveText('The drawing and its preview could not be loaded.');
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeEnabled();
    await page.keyboard.press('Escape');
    await expect(launcher(page, name)).toBeFocused();
  }
});

test('Escape during an intentionally held PDF request restores focus', async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route('**/qa-phase7-single.pdf', async (route) => {
    await gate;
    await route.abort().catch(() => {});
  });
  try {
    await page.goto(fixture);
    const requested = page.waitForRequest('**/qa-phase7-single.pdf');
    const dialog = await open(page, 'Single page');
    await requested;
    await expect(dialog.getByRole('status')).toHaveText('Loading drawing…');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(launcher(page, 'Single page')).toBeFocused();
  } finally {
    release();
  }
});

test('viewer respects emulated reduced motion and passes axe in image, PDF and error states', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fixture);
  const results = [];
  for (const name of ['Portrait', 'Multiple pages', 'All media fail']) {
    const dialog = await open(page, name);
    if (name === 'All media fail') await expect(dialog.getByRole('alert')).not.toBeEmpty();
    else {
      const drawing = surface(dialog);
      await expect(drawing.locator('img,canvas')).toBeVisible();
      await drawing.press('+');
      await expect(dialog.getByRole('status')).toContainText('Zoom 125%');
      await expect(drawing).toHaveCSS('transition-duration', '0s');
      await expect(drawing.locator(':scope > div')).toHaveCSS('transition-duration', '0s');
    }
    const { violations, incomplete } = await new AxeBuilder({ page }).include('dialog').analyze();
    results.push({ state: name, violations, incomplete: incomplete.map(({ id, impact, nodes }) =>
      ({ id, impact, targets: nodes.map((node) => node.target) })) });
    await page.keyboard.press('Escape');
  }
  await info.attach('axe-viewer', { contentType: 'application/json', body: JSON.stringify(results, null, 2) });
  expect(results.flatMap(({ state, violations }) => violations.map(({ id, impact, nodes }) =>
    ({ state, id, impact, targets: nodes.map((node) => node.target) })))).toEqual([]);
});

test('simulated touch pinch and one-finger continuation', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'Synthetic multi-touch uses Chromium CDP');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fixture);
  const dialog = await open(page, 'Landscape');
  const drawing = surface(dialog);
  const image = drawing.locator('img');
  await expect(image).toBeVisible();
  const b = await box(drawing);
  const x = Math.round(b.x + b.width / 2);
  const y = Math.round(b.y + b.height / 2);
  const client = await page.context().newCDPSession(page);
  const send = (type, points = []) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const finger = (dx, dy, id) => ({ x: x + dx, y: y + dy, id });
  await drawing.evaluate((element) => {
    window.qaPointerTrace = [];
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) {
      element.addEventListener(type, (event) => window.qaPointerTrace.push([type, event.pointerId, event.clientX]));
    }
  });
  const fit = await box(image);
  try {
    await send('touchStart', [finger(-30, 0, 1), finger(30, 0, 2)]);
    await send('touchMove', [finger(-105, 0, 1), finger(105, 0, 2)]);
    await expect.poll(async () => (await box(image)).width).toBeGreaterThan(fit.width * 2);
    const pinched = await box(image);
    await send('touchEnd', [finger(105, 0, 2)]);
    expect((await box(image)).x).toBeCloseTo(pinched.x, 0);
    await send('touchMove', [finger(-65, 0, 1)]);
    await expect.poll(async () => (await box(image)).x).toBeGreaterThan(pinched.x + 20);
  } finally {
    await info.attach('simulated-pointer-events', { contentType: 'application/json',
      body: JSON.stringify(await page.evaluate(() => window.qaPointerTrace)) });
    await send('touchEnd');
    await client.detach();
  }
});
