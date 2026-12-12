// Full-page visual regression snapshots. Always save actual PNGs for review;
// --update explicitly replaces the checked-in reference images.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const update = process.argv.includes('--update');
const goldenDir = 'tests/golden';
const outputDir = 'test-results/golden';
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];
const pages = [
  { name: 'home', path: '/' },
  { name: 'projects', path: '/public/' },
  { name: 'project', path: '/public/cognithor/' },
  { name: 'about', path: '/private/about/' },
  { name: 'blog', path: '/private/blog/' },
  { name: 'values', path: '/private/core-values/' },
  { name: 'takedown', path: '/private/takedown/' },
  { name: 'contact', path: '/private/contact/' },
  { name: 'menu', path: '/', mobileOnly: true },
];
const port = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(error => error ? reject(error) : resolve(port));
  });
});
const server = spawn('./node_modules/.bin/astro', ['preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] });
let browser;
let failures = 0;
try {
  await mkdir(goldenDir, { recursive: true });
  await mkdir(outputDir, { recursive: true });
  let serverOutput = '';
  server.stderr.on('data', data => { serverOutput += data; });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Preview timeout\n${serverOutput}`)), 30000);
    server.stdout.on('data', data => {
      serverOutput += data;
      if (/Local:|Network:|ready in/i.test(String(data))) { clearTimeout(timer); resolve(); }
    });
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited: ${code}\n${serverOutput}`)); });
    server.on('error', reject);
  });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    for (const target of pages) {
      if (target.mobileOnly && viewport.name !== 'mobile') continue;
      const name = `${target.name}-${viewport.name}.png`;
      const response = await page.goto(`http://127.0.0.1:${port}${target.path}`, { waitUntil: 'load' });
      if (!response || response.status() !== 200) throw new Error(`${target.path}: HTTP ${response?.status()}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => window.Alpine !== undefined);
      if (target.mobileOnly) await page.locator('.nav-toggle').click();
      const actual = await page.screenshot({ path: join(outputDir, name), fullPage: true, animations: 'disabled' });
      const reference = join(goldenDir, name);
      if (update) {
        await writeFile(reference, actual);
        console.log(`updated ${reference}`);
        continue;
      }
      let expected;
      try { expected = await readFile(reference); }
      catch (error) {
        if (error.code !== 'ENOENT') throw error;
        console.error(`FAIL ${name}: missing baseline; run npm run test:visual:update`);
        failures++;
        continue;
      }
      const actualPNG = PNG.sync.read(actual);
      const expectedPNG = PNG.sync.read(expected);
      if (actualPNG.width !== expectedPNG.width || actualPNG.height !== expectedPNG.height) {
        console.error(`FAIL ${name}: dimensions ${expectedPNG.width}x${expectedPNG.height} -> ${actualPNG.width}x${actualPNG.height}`);
        failures++;
        continue;
      }
      const diff = new PNG({ width: actualPNG.width, height: actualPNG.height });
      const changed = pixelmatch(expectedPNG.data, actualPNG.data, diff.data, actualPNG.width, actualPNG.height, { threshold: 0.1 });
      const limit = Math.max(50, Math.floor(actualPNG.width * actualPNG.height * 0.0001));
      if (changed > limit) {
        await writeFile(join(outputDir, name.replace('.png', '-diff.png')), PNG.sync.write(diff));
        console.error(`FAIL ${name}: ${changed} pixels differ (limit ${limit})`);
        failures++;
      } else console.log(`ok ${name}: ${changed} pixels differ (limit ${limit})`);
    }
    await context.close();
  }
} catch (error) {
  console.error(error);
  failures++;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
console.log(`Actual screenshots: ${outputDir}/`);
if (failures) process.exitCode = 1;
