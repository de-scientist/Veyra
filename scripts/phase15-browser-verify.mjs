/**
 * JB Mercantile — Phase 15 Real-Browser E2E, SEO/GEO/AEO, Responsive,
 * Accessibility, and Core Web Vitals Verification Suite.
 *
 * Uses local Chrome/Chromium via Chrome DevTools Protocol (CDP) over Node 24's
 * native WebSocket + fetch — zero external downloads required.
 *
 * Usage:
 *   node scripts/phase15-browser-verify.mjs
 *
 * Expects API on http://localhost:3001 and Next.js production server on
 * http://localhost:3000.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WEB_BASE = process.env.E2E_WEB_URL || 'http://localhost:3000';
const API_BASE = process.env.E2E_API_URL || 'http://localhost:3001';
const CDP_PORT = Number(process.env.CDP_PORT || 9229);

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

async function waitForHttp(url, timeoutMs = 15000) {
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
    this.events = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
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
      throw new Error(`JS error: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async navigate(url, waitMs = 900) {
    this.events = [];
    await this.send('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, waitMs));
    // Wait for document readyState complete
    for (let i = 0; i < 30; i += 1) {
      const ready = await this.evalJs('document.readyState');
      if (ready === 'complete') break;
      await new Promise((r) => setTimeout(r, 150));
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

const VIEWPORTS = [
  { name: 'Small mobile', width: 320, height: 568, mobile: true },
  { name: 'Standard mobile', width: 360, height: 800, mobile: true },
  { name: 'Modern mobile', width: 390, height: 844, mobile: true },
  { name: 'Large mobile', width: 430, height: 932, mobile: true },
  { name: 'Small tablet', width: 768, height: 1024, mobile: true },
  { name: 'Large tablet', width: 1024, height: 768, mobile: false },
  { name: 'Laptop', width: 1366, height: 768, mobile: false },
  { name: 'Desktop', width: 1440, height: 900, mobile: false },
  { name: 'Large desktop', width: 1920, height: 1080, mobile: false },
];

const INDEXABLE_ROUTES = [
  '/',
  '/shop',
  '/categories',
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

async function main() {
  const results = {
    startedAt: new Date().toISOString(),
    webBase: WEB_BASE,
    apiBase: API_BASE,
    crawlEndpoints: {},
    seoAudit: [],
    noindexAudit: [],
    responsiveAudit: [],
    accessibilityAudit: [],
    performanceAudit: [],
    e2eJourneys: {},
    failures: [],
  };

  // 0. Discover a live product & category slug from the API
  const productsRes = await fetch(`${API_BASE}/api/v1/catalog/products?pageSize=5`);
  const productsJson = await productsRes.json();
  const sampleProduct = productsJson?.data?.products?.[0] ?? null;
  const sampleProductSlug = sampleProduct?.slug ?? null;
  const sampleCategorySlug = sampleProduct?.category?.slug ?? null;

  if (sampleProductSlug) INDEXABLE_ROUTES.push(`/products/${sampleProductSlug}`);
  if (sampleCategorySlug) INDEXABLE_ROUTES.push(`/categories/${sampleCategorySlug}`);

  // 1. Check robots.txt, sitemap.xml, llms.txt
  for (const ep of ['/robots.txt', '/sitemap.xml', '/llms.txt']) {
    const res = await fetch(`${WEB_BASE}${ep}`);
    const body = await res.text();
    results.crawlEndpoints[ep] = {
      status: res.status,
      contentType: res.headers.get('content-type'),
      length: body.length,
      valid:
        res.status === 200 &&
        (ep === '/robots.txt'
          ? body.includes('Sitemap:') && body.includes('/admin/')
          : ep === '/sitemap.xml'
            ? body.includes('<urlset') &&
              !body.includes('/admin') &&
              !body.includes('/login') &&
              !body.includes('/checkout') &&
              !body.includes('/cart')
            : body.includes('JB Mercantile') && body.includes('jbmercantile.co.ke')),
      urlCount: ep === '/sitemap.xml' ? (body.match(/<loc>/g) || []).length : undefined,
    };
    if (!results.crawlEndpoints[ep].valid) {
      results.failures.push(`Crawl endpoint ${ep} failed validation`);
    }
  }

  // Launch headless Chrome
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jb-p15-cdp-'));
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
    await client.send('Network.enable');

    // 2. SEO, GEO/AEO, and Accessibility audit on all indexable routes
    await client.setViewport(1440, 900, false);
    for (const route of INDEXABLE_ROUTES) {
      const httpRes = await fetch(`${WEB_BASE}${route}`);
      await client.navigate(`${WEB_BASE}${route}`);
      const audit = await client.evalJs(`(() => {
        const title = document.title;
        const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
        const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
        const h1s = Array.from(document.querySelectorAll('h1')).map(h => h.textContent.trim()).filter(Boolean);
        const jsonLdScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
        const jsonLdTypes = [];
        let jsonLdValid = true;
        for (const s of jsonLdScripts) {
          try {
            const parsed = JSON.parse(s.textContent || '');
            const t = Array.isArray(parsed['@type']) ? parsed['@type'].join('+') : parsed['@type'];
            jsonLdTypes.push(t);
          } catch {
            jsonLdValid = false;
          }
        }
        const lang = document.documentElement.getAttribute('lang');
        const hasMain = !!document.querySelector('main');
        const hasSkip = !!document.querySelector('a[href="#main-content"]');
        const imgsMissingAlt = Array.from(document.querySelectorAll('img')).filter(img => !img.hasAttribute('alt')).length;
        const emptyButtons = Array.from(document.querySelectorAll('button')).filter(b => {
          const text = (b.textContent || '').trim();
          const aria = (b.getAttribute('aria-label') || '').trim();
          const labelledBy = (b.getAttribute('aria-labelledby') || '').trim();
          return !text && !aria && !labelledBy;
        }).length;
        return {
          title, desc, canonical, robots, ogTitle,
          h1Count: h1s.length, h1: h1s[0] || '',
          jsonLdCount: jsonLdScripts.length, jsonLdTypes, jsonLdValid,
          lang, hasMain, hasSkip, imgsMissingAlt, emptyButtons,
        };
      })()`);

      const seoPass =
        httpRes.status === 200 &&
        audit.title.length > 0 &&
        audit.desc.length >= 20 &&
        audit.canonical.startsWith('http') &&
        !audit.robots.includes('noindex') &&
        audit.ogTitle.length > 0 &&
        audit.jsonLdValid &&
        audit.jsonLdCount >= 2;

      const a11yPass =
        audit.lang === 'en' &&
        audit.hasMain &&
        audit.hasSkip &&
        audit.h1Count === 1 &&
        audit.imgsMissingAlt === 0 &&
        audit.emptyButtons === 0;

      results.seoAudit.push({ route, status: httpRes.status, pass: seoPass, ...audit });
      results.accessibilityAudit.push({
        route,
        pass: a11yPass,
        lang: audit.lang,
        hasMain: audit.hasMain,
        hasSkip: audit.hasSkip,
        h1Count: audit.h1Count,
        imgsMissingAlt: audit.imgsMissingAlt,
        emptyButtons: audit.emptyButtons,
      });

      if (!seoPass) results.failures.push(`SEO failed on ${route}`);
      if (!a11yPass) results.failures.push(`A11y failed on ${route} (h1=${audit.h1Count}, missingAlt=${audit.imgsMissingAlt}, emptyBtn=${audit.emptyButtons})`);
    }

    // 3. Noindex audit on private/transactional routes
    for (const route of NOINDEX_ROUTES) {
      await client.navigate(`${WEB_BASE}${route}`, 700);
      const robots = await client.evalJs(`document.querySelector('meta[name="robots"]')?.getAttribute('content') || ''`);
      const pass = robots.includes('noindex');
      results.noindexAudit.push({ route, robots, pass });
      if (!pass) results.failures.push(`Missing noindex on ${route} (got "${robots}")`);
    }

    // 4. Responsive overflow audit across ALL 9 viewports
    const responsiveRoutes = ['/', '/shop', '/categories', '/faq', '/login', '/register', '/cart'];
    if (sampleProductSlug) responsiveRoutes.push(`/products/${sampleProductSlug}`);

    for (const vp of VIEWPORTS) {
      await client.setViewport(vp.width, vp.height, vp.mobile);
      for (const route of responsiveRoutes) {
        await client.navigate(`${WEB_BASE}${route}`, 450);
        const metrics = await client.evalJs(`(() => {
          const doc = document.documentElement;
          const overflowX = doc.scrollWidth - window.innerWidth;
          const header = document.querySelector('header.site-header');
          const headerRect = header ? header.getBoundingClientRect() : null;
          return {
            innerWidth: window.innerWidth,
            scrollWidth: doc.scrollWidth,
            overflowX,
            headerHeight: headerRect ? Math.round(headerRect.height) : 0,
          };
        })()`);
        const pass = metrics.overflowX <= 1;
        results.responsiveAudit.push({
          viewport: `${vp.name} (${vp.width}x${vp.height})`,
          route,
          pass,
          ...metrics,
        });
        if (!pass) {
          results.failures.push(`Horizontal overflow (${metrics.overflowX}px) on ${route} at ${vp.width}x${vp.height}`);
        }
      }
    }

    // 5. Core Web Vitals measurement (Mobile 390x844 + Desktop 1440x900)
    const perfRoutes = ['/', '/shop', '/categories', '/faq'];
    if (sampleProductSlug) perfRoutes.push(`/products/${sampleProductSlug}`);

    for (const profile of [
      { label: 'Mobile (390x844)', width: 390, height: 844, mobile: true },
      { label: 'Desktop (1440x900)', width: 1440, height: 900, mobile: false },
    ]) {
      await client.setViewport(profile.width, profile.height, profile.mobile);
      for (const route of perfRoutes) {
        await client.navigate(`${WEB_BASE}${route}`, 1000);
        const perf = await client.evalJs(`(async () => {
          const nav = performance.getEntriesByType('navigation')[0];
          const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
          let cls = 0;
          try {
            const shifts = performance.getEntriesByType('layout-shift') || [];
            for (const s of shifts) if (!s.hadRecentInput) cls += s.value;
          } catch {}
          let lcp = 0;
          try {
            const lcps = performance.getEntriesByType('largest-contentful-paint') || [];
            if (lcps.length) lcp = lcps[lcps.length - 1].startTime;
          } catch {}
          return {
            ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
            domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
            loadMs: nav ? Math.round(nav.loadEventEnd) : null,
            fcpMs: fcpEntry ? Math.round(fcpEntry.startTime) : null,
            lcpMs: lcp ? Math.round(lcp) : (fcpEntry ? Math.round(fcpEntry.startTime) : null),
            cls: Number(cls.toFixed(4)),
          };
        })()`);
        results.performanceAudit.push({ profile: profile.label, route, ...perf });
      }
    }

    // 6. E2E Journey A — Public Storefront + Cart Add/Update/Remove
    await client.setViewport(390, 844, true);
    if (sampleProductSlug) {
      await client.navigate(`${WEB_BASE}/products/${sampleProductSlug}`, 900);
      const added = await client.evalJs(`(async () => {
        const btns = Array.from(document.querySelectorAll('button'));
        const addBtn = btns.find(b => /add to cart/i.test(b.textContent || '') && !b.disabled);
        if (!addBtn) return { ok: false, reason: 'Add to cart button not found or disabled' };
        addBtn.click();
        await new Promise(r => setTimeout(r, 1200));
        return { ok: true };
      })()`);

      await client.navigate(`${WEB_BASE}/cart`, 1000);
      const cartCheck = await client.evalJs(`(() => {
        const heading = document.querySelector('h1')?.textContent?.trim() || '';
        const items = document.querySelectorAll('.cart-item').length;
        return { heading, items };
      })()`);

      // Remove item from cart
      const removed = await client.evalJs(`(async () => {
        const removeBtn = Array.from(document.querySelectorAll('button')).find(b => /remove/i.test(b.textContent || ''));
        if (!removeBtn) return { ok: false };
        removeBtn.click();
        await new Promise(r => setTimeout(r, 1000));
        const itemsAfter = document.querySelectorAll('.cart-item').length;
        return { ok: itemsAfter === 0, itemsAfter };
      })()`);

      results.e2eJourneys.journeyA_storefrontCart = {
        productSlug: sampleProductSlug,
        addResult: added,
        cartAfterAdd: cartCheck,
        removeResult: removed,
        pass: Boolean(added.ok && cartCheck.items >= 1 && removed.ok),
      };
      if (!results.e2eJourneys.journeyA_storefrontCart.pass) {
        results.failures.push('E2E Journey A (Storefront & Cart) failed');
      }
    }

    // 7. E2E Journey B — Unauthenticated Checkout Redirect + Registration Validation
    await client.navigate(`${WEB_BASE}/checkout`, 1400);
    const checkoutRedirectUrl = await client.evalJs('window.location.pathname + window.location.search');
    const guestRedirectedToLogin = checkoutRedirectUrl.startsWith('/login');

    await client.navigate(`${WEB_BASE}/register`, 800);
    const regFormCheck = await client.evalJs(`(() => {
      const form = document.querySelector('form');
      const email = document.querySelector('input[type="email"]');
      const pw = document.querySelector('input[type="password"]');
      return { hasForm: !!form, hasEmail: !!email, hasPassword: !!pw };
    })()`);

    results.e2eJourneys.journeyB_authGuardAndRegisterForm = {
      checkoutRedirectUrl,
      guestRedirectedToLogin,
      regFormCheck,
      pass: guestRedirectedToLogin && regFormCheck.hasForm && regFormCheck.hasEmail && regFormCheck.hasPassword,
    };
    if (!results.e2eJourneys.journeyB_authGuardAndRegisterForm.pass) {
      results.failures.push('E2E Journey B (Auth guard / Register form) failed');
    }
  } finally {
    if (client) client.close();
    chrome.kill('SIGTERM');
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup error on Windows
    }
  }

  results.finishedAt = new Date().toISOString();
  results.summary = {
    crawlEndpointsPassed: Object.values(results.crawlEndpoints).filter((x) => x.valid).length,
    crawlEndpointsTotal: Object.keys(results.crawlEndpoints).length,
    seoPassed: results.seoAudit.filter((x) => x.pass).length,
    seoTotal: results.seoAudit.length,
    noindexPassed: results.noindexAudit.filter((x) => x.pass).length,
    noindexTotal: results.noindexAudit.length,
    responsivePassed: results.responsiveAudit.filter((x) => x.pass).length,
    responsiveTotal: results.responsiveAudit.length,
    a11yPassed: results.accessibilityAudit.filter((x) => x.pass).length,
    a11yTotal: results.accessibilityAudit.length,
    failureCount: results.failures.length,
  };

  console.log(JSON.stringify(results, null, 2));
  process.exit(results.failures.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
