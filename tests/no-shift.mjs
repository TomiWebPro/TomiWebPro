// Layout checks preserve the existing interaction contract: filtering and CV
// selection can change content height, but restoring them must restore layout.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import { readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { createServer } from 'node:net';

const port = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(error => error ? reject(error) : resolve(port));
  });
});
const base = `http://127.0.0.1:${port}`;
const widths = [1440, 1024, 768, 390, 320];
const paths = ['/', '/public/', '/private/about/', '/private/contact/'];
const server = spawn('./node_modules/.bin/astro', ['preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] });
let browser;
async function indexRoutes(dir = 'site') {
  const routes = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) routes.push(...await indexRoutes(path));
    else if (entry.name.endsWith('.html')) {
      const folder = relative('site', dir).split(sep).join('/');
      if (entry.name === 'index.html') routes.push(folder ? `/${folder}/` : '/');
      else routes.push(`/${folder ? `${folder}/` : ''}${entry.name}`);
    }
  }
  return routes;
}
const failures = [];
function check(condition, message) {
  console.log(`${condition ? 'ok' : 'FAIL'} ${message}`);
  if (!condition) failures.push(message);
}
async function snapshot(page) {
  return page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    tops: [...document.querySelectorAll('main > *, footer')].map(el => Math.round(el.getBoundingClientRect().top + scrollY)),
  }));
}
function stable(a, b) { return a.height === b.height && JSON.stringify(a.tops) === JSON.stringify(b.tops); }
try {
  let serverError = '';
  server.stderr.on('data', data => { serverError += String(data); });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview did not start')), 30000);
    server.stdout.on('data', data => { const output = String(data); serverError += output; if (/Local:|Network:|ready in/i.test(output)) { clearTimeout(timer); resolve(); } });
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited: ${code}\n${serverError}`)); });
    server.on('error', reject);
  });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const routes = await indexRoutes();
  const routePage = await browser.newPage();
  for (const route of routes) {
    const response = await routePage.request.get(base + route);
    check(response.status() === 200, `${route} HTTP 200`);
  }
  await routePage.close();
  for (const width of [320, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: 'load' });
      const { overflow } = await snapshot(page);
      check(overflow <= 0, `${width} ${route} no horizontal overflow (${overflow}px)`);
    }
    await page.close();
  }
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    for (const path of paths) {
      const response = await page.goto(base + path, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => window.Alpine !== undefined);
      const initial = await snapshot(page);
      check(response.status() === 200, `${width} ${path} HTTP 200`);
      check(initial.overflow <= 0, `${width} ${path} no horizontal overflow (${initial.overflow}px)`);
      if (path === '/public/') {
        await page.locator('[data-filter="ai"]').click();
        check(await page.locator('.project-item:visible').count() < await page.locator('.project-item').count(), `${width} project filter works`);
        await page.locator('[data-filter="all"]').click();
        check(stable(initial, await snapshot(page)), `${width} project filter restores layout`);
      }
      if (path === '/private/about/') {
        await page.locator('input[data-cv-target="block-edu"]').uncheck();
        check(await page.locator('#block-edu').isHidden(), `${width} CV module hides`);
        await page.locator('#btn-select-all').click();
        check(await page.locator('#block-edu').isVisible(), `${width} select all restores CV`);
        check(stable(initial, await snapshot(page)), `${width} CV selection restores layout`);
        await page.emulateMedia({ media: 'print' });
        check(await page.locator('header.site-nav').isHidden() && await page.locator('footer').isHidden(), `${width} print hides chrome`);
        await page.emulateMedia({ media: 'screen' });
      }
      if (path === '/') {
        check(await page.evaluate(() => !window.spatialInstance || !window.spatialInstance.animId), `${width} reduced motion disables animation`);
        if (width <= 700) {
          const menu = page.locator('.nav-toggle');
          await menu.click();
          check(await menu.getAttribute('aria-expanded') === 'true' && await page.locator('#primary-nav').isVisible(), `${width} mobile navigation opens`);
          check(stable(initial, await snapshot(page)), `${width} mobile navigation does not shift content`);
          await page.locator('#primary-nav a').first().focus();
          await page.keyboard.press('Escape');
          check(await menu.getAttribute('aria-expanded') === 'false' && await page.locator('#primary-nav').isHidden(), `${width} Escape closes navigation`);
          check(await menu.evaluate(el => document.activeElement === el), `${width} Escape returns focus to menu button`);
        }
      }
    }
    await page.close();
  }
} catch (error) {
  console.error(error);
  failures.push(String(error));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
if (failures.length) process.exitCode = 1;
else console.log(`PASS: layout checks at ${widths.join('/')}`);
