// The check of this site. It builds the site as the deploy does (tools/site.sh), then:
// JSON and inline scripts parse, local links and #anchors resolve, each tab button has its panel,
// and each page loads in Chromium with no script error, also after a click on each button.
// No request leaves the machine: external links are only read as addresses.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import vm from 'node:vm';
import { chromium } from 'playwright';

const site = mkdtempSync(join(tmpdir(), 'site-'));
execFileSync('sh', ['tools/site.sh', site]);

const faults = [];
const fault = (file, what) => faults.push(`${file}: ${what}`);
const files = readdirSync(site, { recursive: true }).map(String).filter((f) => statSync(join(site, f)).isFile());
const pages = files.filter((f) => f.endsWith('.html'));
if (!pages.length) fault('site', 'no page');

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined);
const ids = (html) => new Set([...html.matchAll(/\sid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]));
const target = (path) => (existsSync(path) && statSync(path).isDirectory() ? join(path, 'index.html') : path);

for (const file of files.filter((f) => /\.(json|webmanifest)$/.test(f))) {
  try { JSON.parse(readFileSync(join(site, file), 'utf8')); } catch (e) { fault(file, e.message); }
}
for (const file of files.filter((f) => /\.m?js$/.test(f))) {
  try { execFileSync(process.execPath, ['--check', join(site, file)], { stdio: 'pipe' }); } catch (e) { fault(file, String(e.stderr)); }
}

let links = 0;
for (const page of pages) {
  const html = readFileSync(join(site, page), 'utf8');
  for (const [, open, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const type = attr(open, 'type') ?? '';
    try {
      if (/json/.test(type)) JSON.parse(code);
      else if (type !== 'module' && attr(open, 'src') === undefined) new vm.Script(code, { filename: page });
    } catch (e) { fault(page, `script does not parse: ${e.message}`); }
  }
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>').replace(/<!--[\s\S]*?-->/g, '');
  for (const [tag] of markup.matchAll(/<(a|link|script|img|source)\b[^>]*>/gi)) {
    const raw = attr(tag, 'href') ?? attr(tag, 'src');
    if (raw === undefined) continue;
    const link = raw.replaceAll('&amp;', '&');
    links++;
    if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(link)) {
      try { new URL(link, 'https://x.invalid'); } catch { fault(page, `bad address ${link}`); }
      continue;
    }
    // The site is served under /<repo>/, so a link that starts with / leaves it.
    if (link.startsWith('/')) { fault(page, `link from the root ${link}`); continue; }
    const [path, hash] = link.split('#');
    const file = path ? target(resolve(site, dirname(page), decodeURIComponent(path.split('?')[0]))) : join(site, page);
    if (relative(site, file).startsWith('..') || !existsSync(file)) fault(page, `link to nothing ${link}`);
    else if (hash && !ids(readFileSync(file, 'utf8')).has(hash)) fault(page, `no element #${hash} for ${link}`);
  }
  for (const [tag] of markup.matchAll(/<[a-z]+\b[^>]*\sdata-tab\s*=[^>]*>/gi)) {
    if (!ids(markup).has(attr(tag, 'data-tab'))) fault(page, `no panel for the tab ${attr(tag, 'data-tab')}`);
  }
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  const file = target(join(site, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
try {
  for (const page of pages) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route((url) => !url.href.startsWith(base), (route) => route.fulfill({ body: '', contentType: 'text/css' }));
    const tab = await context.newPage();
    tab.on('pageerror', (e) => fault(page, `script error: ${e.message}`));
    tab.on('console', (m) => { if (m.type() === 'error') fault(page, `console error: ${m.text()}`); });
    tab.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) fault(page, `${r.status()} ${r.url()}`); });
    await tab.goto(base + page.replaceAll('\\', '/'), { waitUntil: 'load' });
    for (const button of await tab.locator('button').all()) {
      if (await button.isVisible()) await button.click({ timeout: 5000 });
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
  rmSync(site, { recursive: true, force: true });
}

// Chromium asks for /favicon.ico by itself; its 404 is also a console message.
const real = faults.filter((f) => !/console error: Failed to load resource/.test(f));
for (const f of real) console.log(`FAIL ${f}`);
console.log(`check: ${real.length ? 'FAIL' : 'OK'} · ${pages.length} pages, ${links} links`);
process.exit(real.length ? 1 : 0);
