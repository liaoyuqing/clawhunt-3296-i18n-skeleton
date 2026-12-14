#!/usr/bin/env node
/**
 * Browser evidence for the language switch.
 *
 * Serves the production build, opens it in Chromium, captures the workbench in
 * zh-CN, then switches the language through the real select control and
 * captures the English state. The html lang attribute and the TDesign
 * pagination copy are asserted and written to docs/checks/screenshots.log.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const SHOTS = join(ROOT, 'docs', 'screenshots');
const LOGS = join(ROOT, 'docs', 'checks');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist/index.html is missing; run `pnpm build` first');
  process.exit(1);
}
mkdirSync(SHOTS, { recursive: true });
mkdirSync(LOGS, { recursive: true });

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  let filePath = join(DIST, decodeURIComponent(url.pathname));
  if (url.pathname === '/' || !existsSync(filePath)) filePath = join(DIST, 'index.html');
  response.writeHead(200, { 'content-type': MIME[extname(filePath)] ?? 'application/octet-stream' });
  createReadStream(filePath).pipe(response);
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const lines = [];
const log = (line) => {
  lines.push(line);
  console.log(line);
};

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1360, height: 1000 },
    locale: 'zh-CN',
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(`${origin}/workbench`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="pagination-card"]');
  await page.waitForSelector('.t-pagination');

  const chineseLang = await page.evaluate(() => document.documentElement.lang);
  const chinesePagination = await page.innerText('[data-testid="pagination-card"]');
  log(`zh-CN html lang: ${chineseLang}`);
  log(`zh-CN pagination text: ${chinesePagination.replace(/\s+/g, ' ').trim()}`);
  await page.screenshot({ path: join(SHOTS, 'workbench-zh-CN.png'), fullPage: true });

  await page.click('[data-testid="language-switcher"] .t-select');
  await page.waitForSelector('.t-select-option');
  await page.getByText('English', { exact: true }).click();
  await page.waitForFunction(() => document.documentElement.lang === 'en-US');
  await page.waitForFunction(() =>
    (document.querySelector('[data-testid="pagination-card"]')?.textContent ?? '').includes('items'),
  );

  const englishLang = await page.evaluate(() => document.documentElement.lang);
  const englishPagination = await page.innerText('[data-testid="pagination-card"]');
  const stored = await page.evaluate(() => window.localStorage.getItem('member-space.workbench.language'));
  log(`en-US html lang: ${englishLang}`);
  log(`en-US pagination text: ${englishPagination.replace(/\s+/g, ' ').trim()}`);
  log(`stored language: ${stored}`);
  await page.screenshot({ path: join(SHOTS, 'workbench-en-US.png'), fullPage: true });

  const problems = [];
  if (chineseLang !== 'zh-CN') problems.push(`expected zh-CN, got ${chineseLang}`);
  if (!/共\s*137\s*条数据/.test(chinesePagination)) problems.push('Chinese pagination total text missing');
  if (!chinesePagination.includes('跳至')) problems.push('Chinese pagination jump label missing');
  if (englishLang !== 'en-US') problems.push(`expected en-US, got ${englishLang}`);
  if (!englishPagination.includes('137 items')) problems.push('English pagination total text missing');
  if (!englishPagination.includes('Jump to')) problems.push('English pagination jump label missing');
  if (stored !== 'en-US') problems.push(`localStorage holds ${stored}`);

  if (problems.length > 0) {
    log('FAILED');
    for (const problem of problems) log(`  - ${problem}`);
    process.exitCode = 1;
  } else {
    log('screenshots captured and language assertions passed');
  }

  await context.close();
} finally {
  await browser.close();
  server.close();
  writeFileSync(join(LOGS, 'screenshots.log'), `${lines.join('\n')}\n`, 'utf8');
}
