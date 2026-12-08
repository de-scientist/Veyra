/**
 * JB Mercantile — Production-Browser SEO, GEO, AEO & Responsive Verification Suite.
 *
 * Uses local Chrome/Edge via Chrome DevTools Protocol (CDP) against a running
 * Next.js production server (`npm run start --workspace @veyra/web`).
 *
 * Usage:
 *   node scripts/seo-browser-verify.mjs
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const WEB_BASE = process.env.E2E_WEB_URL || 'http://127.0.0.1:3000';
const CDP_PORT = Number(process.env.CDP_PORT || 9231);

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No local Chrome or Edge binary found.');
}

async function waitForHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.consoleErrors.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
    });
  }

  static async connect(wsUrl) {
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });
    return new CDPClient(ws);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJs(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`JS error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  async navigate(url) {
    this.consoleErrors = [];
    await this.send('Page.navigate', { url });
    for (let i = 0; i < 40; i += 1) {
      await new Promise((r) => setTimeout(r, 150));
      const ready = await this.evalJs('document.readyState');
      if (ready === 'complete') break;
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  async setViewport(width, height, mobile = width <= 768) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile,
    });
  }

  close() {
    this.ws.close();
  }
}

const STATIC_INDEXABLE_ROUTES = [
  '/',
  '/shop',
  '/categories',
  '/guides',
  '/guides/footwear-sizing-and-care',
  '/guides/fashion-fit-and-care',
  '/guides/shopping-with-mpesa-in-kenya',
  '/about',
  '/contact',
  '/faq',
  '/shipping-policy',
  '/returns-policy',
  '/privacy-policy',
  '/terms-and-conditions',
];

const NOINDEX_ROUTES = [
  '/login',
  '/register',
  '/cart',
  '/checkout',
  '/search',
  '/returns',
  '/wishlist',
];

const VIEWPORTS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440];

async function main() {
  const failures = [];
  const report = {
    webBase: WEB_BASE,
    crawlEndpoints: {},
    indexablePages: [],
    noindexPages: [],
    responsiveViewports: [],
    failures,
  };

  // 1. Crawl endpoints
  for (const ep of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt']) {
    const res = await fetch(`${WEB_BASE}${ep}`);
    const body = await res.text();
    let valid = res.status === 200;
    if (ep === '/robots.txt') {
      valid = valid && body.includes('OAI-SearchBot') && body.includes('Sitemap:');
    } else if (ep === '/sitemap.xml') {
      valid =
        valid &&
        body.includes('<urlset') &&
        body.includes('/guides/footwear-sizing-and-care') &&
        !body.includes('/admin') &&
        !body.includes('/checkout');
    } else {
      valid = valid && body.includes('https://jbmercantile.co.ke') && body.includes('infor@jbmercantile.co.ke');
    }
    report.crawlEndpoints[ep] = { status: res.status, bytes: body.length, valid };
    if (!valid) failures.push(`Crawl endpoint failed: ${ep} (status=${res.status})`);
  }

  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jb-seo-cdp-'));
  const chrome = spawn(
    browserBin,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let client;
  try {
    const targetsRes = await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    client = await CDPClient.connect(pageTarget.webSocketDebuggerUrl);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.setViewport(1440, 900, false);

    // Discover real category and product routes dynamically from live API or rendered DOM.
    let discoveredCategoryPath = '';
    try {
      const catRes = await fetch('http://127.0.0.1:3001/api/v1/catalog/categories');
      if (catRes.ok) {
        const catJson = await catRes.json();
        const firstChild = catJson?.data?.[0]?.children?.[0]?.slug || catJson?.data?.[0]?.slug;
        if (firstChild) discoveredCategoryPath = `/categories/${firstChild}`;
      }
    } catch {
      // Fall back to DOM discovery when API is offline
    }
    if (!discoveredCategoryPath) {
      await client.navigate(`${WEB_BASE}/categories`);
      discoveredCategoryPath = await client.evalJs(
        `document.querySelector('a[href^="/categories/"]')?.getAttribute('href') || ''`,
      );
    }
    await client.navigate(`${WEB_BASE}/shop`);
    const discoveredProductPath = await client.evalJs(
      `document.querySelector('.product-card a[href^="/products/"]')?.getAttribute('href') || ''`,
    );
    const INDEXABLE_ROUTES = [
      ...STATIC_INDEXABLE_ROUTES,
      ...(discoveredCategoryPath ? [discoveredCategoryPath] : []),
      ...(discoveredProductPath ? [discoveredProductPath] : []),
    ];

    const seenTitles = new Set();
    const seenDescs = new Set();

    for (const route of INDEXABLE_ROUTES) {
      const httpRes = await fetch(`${WEB_BASE}${route}`);
      await client.navigate(`${WEB_BASE}${route}`);
      const audit = await client.evalJs(`(() => {
        const lang = document.documentElement.getAttribute('lang') || '';
        const title = document.title.trim();
        const desc = document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
        const h1Count = document.querySelectorAll('h1').length;
        const jsonLdScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(s => {
          try { return JSON.parse(s.textContent || '{}'); } catch { return { __parseError: true }; }
        });
        return { lang, title, desc, canonical, robots, ogImage, h1Count, jsonLdScripts };
      })()`);

      const jsonLdValid =
        audit.jsonLdScripts.length >= 2 &&
        audit.jsonLdScripts.every((item) => !item.__parseError && item['@context'] === 'https://schema.org');
      const ok =
        httpRes.status === 200 &&
        audit.lang === 'en-KE' &&
        audit.title.length > 0 &&
        audit.desc.length > 20 &&
        audit.canonical.startsWith('https://jbmercantile.co.ke') &&
        !audit.robots.includes('noindex') &&
        audit.ogImage.startsWith('https://') &&
        audit.h1Count === 1 &&
        jsonLdValid &&
        client.consoleErrors.length === 0;

      if (seenTitles.has(audit.title)) {
        failures.push(`Duplicate title on ${route}: ${audit.title}`);
      }
      seenTitles.add(audit.title);

      if (seenDescs.has(audit.desc)) {
        failures.push(`Duplicate description on ${route}`);
      }
      seenDescs.add(audit.desc);

      if (!ok) {
        failures.push(
          `Indexable route failed ${route}: status=${httpRes.status} lang=${audit.lang} h1=${audit.h1Count} canonical=${audit.canonical} robots=${audit.robots} ogImage=${audit.ogImage} jsonLdValid=${jsonLdValid} consoleErrors=${client.consoleErrors.length}`,
        );
      }
      report.indexablePages.push({
        route,
        status: httpRes.status,
        title: audit.title,
        canonical: audit.canonical,
        h1Count: audit.h1Count,
        jsonLdCount: audit.jsonLdScripts.length,
        ok,
      });
    }

    for (const route of NOINDEX_ROUTES) {
      await client.navigate(`${WEB_BASE}${route}`);
      const robots = await client.evalJs(
        `document.querySelector('meta[name="robots"]')?.getAttribute('content') || ''`,
      );
      const ok = robots.includes('noindex');
      if (!ok) failures.push(`Noindex route missing noindex: ${route} (got "${robots}")`);
      report.noindexPages.push({ route, robots, ok });
    }

    for (const width of VIEWPORTS) {
      await client.setViewport(width, width <= 768 ? 844 : 900, width <= 768);
      for (const route of ['/', '/guides/footwear-sizing-and-care']) {
        await client.navigate(`${WEB_BASE}${route}`);
        const overflow = await client.evalJs(
          `document.documentElement.scrollWidth > window.innerWidth + 1`,
        );
        if (overflow) failures.push(`Horizontal overflow at ${width}px on ${route}`);
        report.responsiveViewports.push({ width, route, overflow });
      }
    }
  } finally {
    if (client) client.close();
    chrome.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 400));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // Windows Chrome may hold lock briefly on temp profile dir
    }
  }

  console.log(JSON.stringify(report, null, 2));
  if (failures.length > 0) {
    console.error('SEO browser verification FAILED:', failures);
    process.exit(1);
  }
  console.log('SEO browser verification PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
