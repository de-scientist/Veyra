/**
 * JB Mercantile — Navbar, Hero & Contact Details Real-Browser Verification Suite
 *
 * Uses local Chrome/Edge via Chrome DevTools Protocol (CDP) over Node's native
 * WebSocket + fetch — matching scripts/phase15-browser-verify.mjs.
 *
 * Usage:
 *   E2E_WEB_URL=http://localhost:3011 node scripts/verify-navbar-hero.mjs
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WEB_BASE = process.env.E2E_WEB_URL || 'http://localhost:3011';
const CDP_PORT = Number(process.env.CDP_PORT || 9231);

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const REQUIRED_VIEWPORTS = [
  { width: 320, height: 568, mobile: true },
  { width: 360, height: 800, mobile: true },
  { width: 375, height: 812, mobile: true },
  { width: 390, height: 844, mobile: true },
  { width: 414, height: 896, mobile: true },
  { width: 430, height: 932, mobile: true },
  { width: 768, height: 1024, mobile: true },
  { width: 1024, height: 768, mobile: false },
  { width: 1280, height: 800, mobile: false },
  { width: 1440, height: 900, mobile: false },
];

function findBrowser() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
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
    this.consoleErrors = [];
    this.pageErrors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && (msg.params?.type === 'error' || msg.params?.type === 'warning')) {
        const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        if (msg.params?.type === 'warning') {
          if (/hydration|did not match|minified react error/i.test(text)) {
            this.consoleErrors.push(`[hydration-warn] ${text}`);
          }
        } else {
          // Ignore expected failed API fetch errors when running frontend standalone without backend.
          if (!/Failed to fetch|ERR_CONNECTION_REFUSED|localhost:3001/i.test(text)) {
            this.consoleErrors.push(text);
          }
        }
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const text = msg.params?.exceptionDetails?.text || 'Uncaught exception';
        this.pageErrors.push(text);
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

  async navigate(url, waitMs = 700) {
    await this.send('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, waitMs));
    for (let i = 0; i < 30; i += 1) {
      const ready = await this.evalJs('document.readyState');
      if (ready === 'complete') break;
      await new Promise((r) => setTimeout(r, 120));
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  async setViewport(width, height, mobile) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile,
    });
  }

  async pressKey(key) {
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key });
    await new Promise((r) => setTimeout(r, 150));
  }

  close() {
    this.ws.close();
  }
}

async function main() {
  const report = {
    webBase: WEB_BASE,
    viewports: [],
    contactAudit: null,
    contactPageAudit: null,
    desktopInteractions: {},
    mobileInteractions: {},
    regressionRoutes: [],
    keyboardFocus: {},
    consoleErrors: [],
    pageErrors: [],
    failures: [],
  };

  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jb-nav-hero-cdp-'));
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

    // 1. Responsive layout & overlap audit across all 10 required viewports
    for (const vp of REQUIRED_VIEWPORTS) {
      await client.setViewport(vp.width, vp.height, vp.mobile);
      await client.navigate(`${WEB_BASE}/`, 600);

      const metrics = await client.evalJs(`(() => {
        const vw = window.innerWidth;
        const overflowX = document.documentElement.scrollWidth - vw;
        const header = document.querySelector('header.site-header');
        const headerRect = header ? header.getBoundingClientRect() : null;

        // Collect visible interactive header controls and check clipping + pairwise overlap
        const controls = Array.from(document.querySelectorAll('header.site-header a, header.site-header button'))
          .filter((el) => {
            const style = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0;
          })
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 32),
              left: Math.round(r.left),
              right: Math.round(r.right),
              top: Math.round(r.top),
              bottom: Math.round(r.bottom),
              width: Math.round(r.width),
              height: Math.round(r.height),
            };
          });

        const clippedControls = controls.filter((c) => c.left < -1 || c.right > vw + 1);
        const overlappingPairs = [];
        for (let i = 0; i < controls.length; i++) {
          for (let j = i + 1; j < controls.length; j++) {
            const a = controls[i];
            const b = controls[j];
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (overlapX > 2 && overlapY > 2) {
              overlappingPairs.push([a.label, b.label]);
            }
          }
        }

        // Active hero checks
        const activeSlide = document.querySelector('.jb-hero-carousel__slide.is-active');
        const heroHeading = activeSlide?.querySelector('h1, .hero__title');
        const heroPrimary = activeSlide?.querySelector('.hero__cta-primary');
        const heroSecondary = activeSlide?.querySelector('.hero__cta-secondary');
        const heroImg = activeSlide?.querySelector('img');

        const rectOk = (el) => {
          if (!el) return { ok: false, width: 0, height: 0, right: 0 };
          const r = el.getBoundingClientRect();
          return {
            ok: r.width > 0 && r.height > 0 && r.left >= -1 && r.right <= vw + 1,
            width: Math.round(r.width),
            height: Math.round(r.height),
            right: Math.round(r.right),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            left: Math.round(r.left),
          };
        };

        const heroParts = [
          ['heading', heroHeading],
          ['primaryCta', heroPrimary],
          ['secondaryCta', heroSecondary],
          ['image', heroImg],
        ]
          .filter(([, el]) => !!el)
          .map(([name, el]) => {
            const r = el.getBoundingClientRect();
            return { name, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
          });

        const heroOverlaps = [];
        for (let i = 0; i < heroParts.length; i++) {
          for (let j = i + 1; j < heroParts.length; j++) {
            const a = heroParts[i];
            const b = heroParts[j];
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 2 && oy > 2) heroOverlaps.push([a.name, b.name]);
          }
        }

        const heroImgLoaded = !!heroImg && heroImg.complete && heroImg.naturalWidth > 0;
        const desktopOnlyHidden = Array.from(document.querySelectorAll('header.site-header .header-action--desktop-only'))
          .every((el) => getComputedStyle(el).display === 'none');
        const tabletUpHidden = Array.from(document.querySelectorAll('header.site-header .header-action--tablet-up'))
          .every((el) => getComputedStyle(el).display === 'none');

        return {
          vw,
          overflowX,
          headerHeight: headerRect ? Math.round(headerRect.height) : 0,
          visibleHeaderControls: controls.length,
          clippedControls,
          overlappingPairs,
          heroOverlaps,
          heroImgLoaded,
          desktopOnlyHidden,
          tabletUpHidden,
          heroHeading: rectOk(heroHeading),
          heroPrimary: rectOk(heroPrimary),
          heroSecondary: rectOk(heroSecondary),
          heroImg: rectOk(heroImg),
        };
      })()`);

      const responsiveActionsOk =
        vp.width <= 390
          ? metrics.desktopOnlyHidden && metrics.tabletUpHidden
          : vp.width >= 1280
            ? !metrics.desktopOnlyHidden && !metrics.tabletUpHidden
            : true;

      const pass =
        metrics.overflowX <= 1 &&
        metrics.clippedControls.length === 0 &&
        metrics.overlappingPairs.length === 0 &&
        metrics.heroOverlaps.length === 0 &&
        metrics.heroImgLoaded &&
        responsiveActionsOk &&
        metrics.heroHeading.ok &&
        metrics.heroPrimary.ok &&
        metrics.heroPrimary.height >= 44 &&
        metrics.heroSecondary.ok &&
        metrics.heroSecondary.height >= 44 &&
        metrics.heroImg.ok;

      report.viewports.push({ width: vp.width, height: vp.height, pass, ...metrics });
      if (!pass) {
        report.failures.push(`Viewport ${vp.width}x${vp.height} failed checks: ${JSON.stringify(metrics)}`);
      }
    }

    // 2. Contact details placement audit (Header vs Footer + Contact page)
    await client.setViewport(1280, 800, false);
    await client.navigate(`${WEB_BASE}/`, 600);
    const contactAudit = await client.evalJs(`(() => {
      const utilityText = document.querySelector('.utility-bar')?.textContent || '';
      const headerTels = Array.from(document.querySelectorAll('.utility-bar a[href^="tel:"], header.site-header a[href^="tel:"]')).map(a => a.getAttribute('href'));
      const footerEl = document.querySelector('footer.site-footer');
      const footerTels = Array.from(footerEl?.querySelectorAll('a[href^="tel:"]') || []).map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() }));
      const footerMailtos = Array.from(footerEl?.querySelectorAll('a[href^="mailto:"]') || []).map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() }));
      return { utilityText, headerTels, footerTels, footerMailtos };
    })()`);

    const contactPass =
      contactAudit.headerTels.length === 1 &&
      contactAudit.headerTels[0] === 'tel:+254751627215' &&
      !contactAudit.utilityText.includes('729 934671') &&
      !contactAudit.utilityText.includes('741 298268') &&
      contactAudit.footerTels.some((t) => t.href === 'tel:+254751627215') &&
      contactAudit.footerTels.some((t) => t.href === 'tel:+254729934671') &&
      contactAudit.footerTels.some((t) => t.href === 'tel:+254741298268') &&
      contactAudit.footerMailtos.some((m) => m.href === 'mailto:infor@jbmercantile.co.ke' && m.text.includes('infor@jbmercantile.co.ke'));

    report.contactAudit = { pass: contactPass, ...contactAudit };
    if (!contactPass) report.failures.push(`Contact audit failed: ${JSON.stringify(contactAudit)}`);

    // 3. Desktop interactions: Shop mega-menu, Search panel, Escape-to-close, Hero carousel & Kitchen & Home slide
    const megaOpened = await client.evalJs(`(async () => {
      const btn = document.querySelector('.nav-shop-trigger');
      btn?.click();
      await new Promise((r) => setTimeout(r, 150));
      return !!document.querySelector('.mega-menu');
    })()`);
    await client.pressKey('Escape');
    const megaClosedOnEsc = await client.evalJs(`!document.querySelector('.mega-menu')`);

    const searchOpened = await client.evalJs(`(async () => {
      const btn = document.querySelector('button[aria-controls="jb-header-search"]');
      btn?.click();
      await new Promise((r) => setTimeout(r, 150));
      return !!document.querySelector('#jb-header-search');
    })()`);
    await client.pressKey('Escape');
    const searchClosedOnEsc = await client.evalJs(`!document.querySelector('#jb-header-search')`);

    // Hero carousel: test Next/Prev arrows, verify all 3 slides & Kitchen & Home tab, then toggle Pause
    const heroSlideCheck = await client.evalJs(`(async () => {
      const nextBtn = document.querySelector('button[aria-label="Next slide"]');
      const prevBtn = document.querySelector('button[aria-label="Previous slide"]');
      const readActive = () => {
        const active = document.querySelector('.jb-hero-carousel__slide.is-active');
        const img = active?.querySelector('img');
        return {
          primaryHref: active?.querySelector('.hero__cta-primary')?.getAttribute('href'),
          secondaryHref: active?.querySelector('.hero__cta-secondary')?.getAttribute('href'),
          imgSrc: img?.getAttribute('src') || '',
          imgLoaded: !!img && img.complete && img.naturalWidth > 0,
        };
      };

      const initialSlide = readActive();
      nextBtn?.click();
      await new Promise((r) => setTimeout(r, 150));
      const afterNext = readActive();
      prevBtn?.click();
      await new Promise((r) => setTimeout(r, 150));
      const afterPrev = readActive();

      const tabs = Array.from(document.querySelectorAll('.jb-hero-carousel__tab'));
      const kitchenTab = tabs.find(t => /kitchen/i.test(t.textContent || ''));
      kitchenTab?.click();
      await new Promise((r) => setTimeout(r, 150));
      const kitchenSlide = readActive();

      const pauseBtn = document.querySelector('.jb-hero-carousel__pause');
      pauseBtn?.click();
      await new Promise((r) => setTimeout(r, 150));
      const pausedState = pauseBtn?.getAttribute('aria-pressed');
      return {
        tabCount: tabs.length,
        initialSlide,
        afterNext,
        afterPrev,
        primaryHref: kitchenSlide.primaryHref,
        secondaryHref: kitchenSlide.secondaryHref,
        imgSrc: kitchenSlide.imgSrc,
        kitchenImgLoaded: kitchenSlide.imgLoaded,
        pausedState,
      };
    })()`);

    report.desktopInteractions = {
      megaOpened,
      megaClosedOnEsc,
      searchOpened,
      searchClosedOnEsc,
      heroSlideCheck,
      pass:
        megaOpened &&
        megaClosedOnEsc &&
        searchOpened &&
        searchClosedOnEsc &&
        heroSlideCheck.tabCount === 3 &&
        heroSlideCheck.initialSlide.primaryHref === '/shop?department=fashion' &&
        heroSlideCheck.initialSlide.imgLoaded &&
        heroSlideCheck.afterNext.primaryHref === '/shop?department=footwear' &&
        heroSlideCheck.afterPrev.primaryHref === '/shop?department=fashion' &&
        heroSlideCheck.primaryHref === '/shop?department=kitchen-home' &&
        heroSlideCheck.secondaryHref === '/shop' &&
        heroSlideCheck.imgSrc.includes('jb-kitchen-home-brand.svg') &&
        heroSlideCheck.kitchenImgLoaded &&
        heroSlideCheck.pausedState === 'true',
    };
    if (!report.desktopInteractions.pass) {
      report.failures.push(`Desktop interactions failed: ${JSON.stringify(report.desktopInteractions)}`);
    }

    // 4. Keyboard navigation & focus check
    const keyboardFocus = await client.evalJs(`(() => {
      const brand = document.querySelector('header.site-header a.brand');
      brand?.focus();
      const focusedTag = document.activeElement?.tagName;
      const focusedClass = document.activeElement?.className || '';
      return { focusedTag, focusedClass };
    })()`);
    report.keyboardFocus = {
      ...keyboardFocus,
      pass: keyboardFocus.focusedTag === 'A' && keyboardFocus.focusedClass.includes('brand'),
    };
    if (!report.keyboardFocus.pass) {
      report.failures.push(`Keyboard focus check failed: ${JSON.stringify(keyboardFocus)}`);
    }

    // 5. Mobile drawer interactions at 375x812 (open, verify primary phone + links, Escape-to-close, close button, navigate)
    await client.setViewport(375, 812, true);
    await client.navigate(`${WEB_BASE}/`, 600);

    const mobileOpenCheck = await client.evalJs(`(async () => {
      const openBtn = document.querySelector('button[aria-controls="jb-mobile-nav"]');
      openBtn?.click();
      await new Promise((r) => setTimeout(r, 180));
      const dialog = document.querySelector('.mobile-drawer[role="dialog"]');
      const phoneHref = dialog?.querySelector('a[href^="tel:"]')?.getAttribute('href') || '';
      const hasClose = !!dialog?.querySelector('button[aria-label="Close navigation menu"]');
      return { opened: !!dialog, phoneHref, hasClose };
    })()`);

    await client.pressKey('Escape');
    await new Promise((r) => setTimeout(r, 150));
    const mobileClosedEsc = await client.evalJs(`!document.querySelector('.mobile-drawer[role="dialog"]')`);

    const mobileCloseBtnCheck = await client.evalJs(`(async () => {
      document.querySelector('button[aria-controls="jb-mobile-nav"]')?.click();
      await new Promise((r) => setTimeout(r, 180));
      const closeBtn = document.querySelector('button[aria-label="Close navigation menu"]');
      closeBtn?.click();
      await new Promise((r) => setTimeout(r, 180));
      return !document.querySelector('.mobile-drawer[role="dialog"]');
    })()`);

    // Navigate via hero primary CTA on mobile
    await client.evalJs(`document.querySelector('.jb-hero-carousel__slide.is-active .hero__cta-primary')?.click()`);
    await new Promise((r) => setTimeout(r, 800));
    const navigatedPath = await client.evalJs(`window.location.pathname + window.location.search`);

    report.mobileInteractions = {
      mobileOpenCheck,
      mobileClosedEsc,
      mobileCloseBtnCheck,
      navigatedPath,
      pass:
        mobileOpenCheck.opened &&
        mobileOpenCheck.phoneHref === 'tel:+254751627215' &&
        mobileOpenCheck.hasClose &&
        mobileClosedEsc &&
        mobileCloseBtnCheck &&
        navigatedPath.startsWith('/shop?department='),
    };
    if (!report.mobileInteractions.pass) {
      report.failures.push(`Mobile interactions failed: ${JSON.stringify(report.mobileInteractions)}`);
    }

    // 6. Contact page audit & core storefront route regression checks
    await client.setViewport(1280, 800, false);
    await client.navigate(`${WEB_BASE}/contact`, 600);
    const contactPageAudit = await client.evalJs(`(() => {
      const mainEl = document.querySelector('main');
      const tels = Array.from(mainEl?.querySelectorAll('a[href^="tel:"]') || []).map((a) => a.getAttribute('href'));
      const mailtos = Array.from(mainEl?.querySelectorAll('a[href^="mailto:"]') || []).map((a) => a.getAttribute('href'));
      return { tels, mailtos };
    })()`);
    const contactPagePass =
      contactPageAudit.tels.includes('tel:+254751627215') &&
      contactPageAudit.tels.includes('tel:+254729934671') &&
      contactPageAudit.tels.includes('tel:+254741298268') &&
      contactPageAudit.mailtos.includes('mailto:infor@jbmercantile.co.ke');
    report.contactPageAudit = { pass: contactPagePass, ...contactPageAudit };
    if (!contactPagePass) {
      report.failures.push(`Contact page audit failed: ${JSON.stringify(contactPageAudit)}`);
    }

    for (const route of ['/shop', '/categories', '/cart']) {
      await client.navigate(`${WEB_BASE}${route}`, 600);
      const routeCheck = await client.evalJs(`(() => {
        const heading = (
          document.querySelector('main h1') ||
          document.querySelector('main .breadcrumbs [aria-current="page"]')
        )?.textContent?.trim() || '';
        const overflowX = document.documentElement.scrollWidth - window.innerWidth;
        const activeNav = !!document.querySelector('header a[aria-current="page"]');
        return { heading, overflowX, activeNav };
      })()`);
      const routePass = routeCheck.heading.length > 0 && routeCheck.overflowX <= 1;
      report.regressionRoutes.push({ route, pass: routePass, ...routeCheck });
      if (!routePass) {
        report.failures.push(`Regression route ${route} failed: ${JSON.stringify(routeCheck)}`);
      }
    }

    report.consoleErrors = client.consoleErrors;
    report.pageErrors = client.pageErrors;
    if (client.consoleErrors.length > 0 || client.pageErrors.length > 0) {
      report.failures.push(`Console/page errors detected: console=${client.consoleErrors.length}, page=${client.pageErrors.length}`);
    }
  } finally {
    if (client) client.close();
    chrome.kill('SIGTERM');
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup on Windows
    }
  }

  console.log(JSON.stringify(report, null, 2));
  process.exit(report.failures.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
