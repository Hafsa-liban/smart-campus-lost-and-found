import { test, expect, Page } from '@playwright/test';
import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { AddressInfo } from 'net';

// SCRUM-32: Homepage + Language support (English / Turkish) – frontend testing
// Test-kani wuxuu furayaa home.html browser dhab ah, wuxuuna hubinayaa luqadda, raadinta iyo bogga.
// Frontend folder-ka (home.html, i18n.js, style.css, images/) waa in uu ku jiraa:
//   smart-campus-testing/scrum32-frontend   (ama FRONTEND_DIR=/path/to/folder)
// Backend looma baahna.
const FRONTEND_DIR = path.resolve(process.env.FRONTEND_DIR || path.join(__dirname, '..', 'scrum32-frontend'));

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

// Server yar oo faylasha frontend-ka bixiya (worker kasta wuxuu helaa port u gaar ah).
let server: http.Server;
let BASE = '';
test.beforeAll(async () => {
  expect(fs.existsSync(path.join(FRONTEND_DIR, 'home.html')), `home.html not found in ${FRONTEND_DIR}`).toBe(true);
  server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname);
    const file = path.join(FRONTEND_DIR, path.normalize(urlPath).replace(/^([/\\])+/, ''));
    if (file.startsWith(FRONTEND_DIR) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    } else if (urlPath.endsWith('.html')) {
      // Bogagga kale (search.html, lost-item.html ...) kuma jiraan SCRUM-32 – bog yar ayaa la bixinayaa.
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><title>placeholder</title><h1 id="placeholder">${urlPath}</h1>`);
    } else {
      res.writeHead(404); res.end('not found');
    }
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  BASE = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterAll(async () => { await new Promise((r) => server.close(r)); });

// Sawir u qaad test kasta (evidence).
async function shot(page: Page, name: string) {
  const info = test.info();
  const file = `home-shots/${info.project.name}/${info.title.slice(0, 5).trim()}-${name}.png`;
  await info.attach(name, { body: await page.screenshot({ path: file, fullPage: true }), contentType: 'image/png' });
}

// Fur bogga oo qabo khaladaadka console-ka.
async function openHome(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${BASE}/home.html`);
  return errors;
}

const langSelect = (page: Page) => page.locator('[data-lang-select]');

// Qoraallada muhiimka ah ee labada luqadood.
const EN = {
  title: 'Smart Campus Lost & Found | OSTİM Technical University',
  h1: 'Lost Something? Found Something?',
  how: 'How It Works',
  recent: 'Recently Reported Items',
  empty: 'No items reported yet',
  signIn: 'Sign In',
  placeholder: 'Search items…',
  button: 'Search',
};
const TR = {
  title: 'Akıllı Kampüs Kayıp & Bulunan Eşya | OSTİM Teknik Üniversitesi',
  h1: 'Bir Şey mi Kaybettiniz? Bir Şey mi Buldunuz?',
  how: 'Nasıl Çalışır?',
  recent: 'Son Bildirilen Eşyalar',
  empty: 'Henüz bildirilen eşya yok',
  signIn: 'Giriş Yap',
  placeholder: 'Eşya ara…',
  button: 'Ara',
};

async function expectTexts(page: Page, L: typeof EN) {
  await expect(page).toHaveTitle(L.title);
  await expect(page.locator('h1')).toHaveText(L.h1);
  await expect(page.locator('.how-it-works h2')).toHaveText(L.how);
  await expect(page.locator('.recent-items h2')).toHaveText(L.recent);
  await expect(page.locator('.empty-state h3')).toHaveText(L.empty);
  await expect(page.locator('.login-link')).toHaveText(L.signIn);
  await expect(page.locator('#heroSearchInput')).toHaveAttribute('placeholder', L.placeholder);
  await expect(page.locator('.hero-search-button')).toHaveText(L.button);
}

// Dhammaan qoraallada iyo attributes-ka bogga (si loo barbardhigo EN vs TR).
async function snapshotTexts(page: Page) {
  return page.evaluate(() => {
    const out: Record<string, string> = {};
    document.querySelectorAll('[data-i18n]').forEach((e, i) => { out['t' + i + ':' + e.getAttribute('data-i18n')] = (e.textContent || '').replace(/\s+/g, ' ').trim(); });
    for (const [d, a] of [['data-i18n-placeholder', 'placeholder'], ['data-i18n-alt', 'alt'], ['data-i18n-aria-label', 'aria-label']]) {
      document.querySelectorAll(`[${d}]`).forEach((e, i) => { out[a + i + ':' + e.getAttribute(d)] = e.getAttribute(a) || ''; });
    }
    return out;
  });
}

test.describe('SCRUM-32 Homepage and Language Support (EN/TR)', () => {

  test('TC01 Homepage loads in English with no errors and images shown', async ({ page }) => {
    const errors = await openHome(page);
    await expectTexts(page, EN);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(langSelect(page)).toHaveValue('en');
    // Sawirrada (logo + campus) waa inay soo baxaan.
    for (const img of await page.locator('img').all()) {
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    }
    await shot(page, 'home-en');
    expect(errors).toEqual([]);
  });

  test('TC02 Switch to Turkish translates the whole page', async ({ page }) => {
    await openHome(page);
    await langSelect(page).selectOption('tr');
    await expectTexts(page, TR);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('.hero-image img')).toHaveAttribute('alt', 'Üniversite kampüsü');
    await expect(page.locator('.home-logo img')).toHaveAttribute('alt', 'OSTİM Teknik Üniversitesi Logosu');
    await expect(page.locator('nav.home-nav')).toHaveAttribute('aria-label', 'Ana menü');
    await expect(langSelect(page)).toHaveAttribute('aria-label', 'Dil seçin');
    await expect(page.locator('label[for="heroSearchInput"]')).toHaveText('Kayıp ve bulunan eşyalarda ara');
    await expect(page.locator('.home-footer')).toContainText('Skill Up tarafından geliştirildi');
    await shot(page, 'home-tr');
  });

  test('TC03 Every translated text changes and no raw key is shown', async ({ page }) => {
    await openHome(page);
    const en = await snapshotTexts(page);
    await langSelect(page).selectOption('tr');
    const tr = await snapshotTexts(page);
    expect(Object.keys(tr).length).toBeGreaterThan(30);
    for (const k of Object.keys(en)) {
      const key = k.split(':')[1];
      expect(tr[k], `TR text for ${key}`).not.toBe('');
      expect(tr[k], `raw key shown for ${key}`).not.toBe(key);
      // "Skill Up" iyo "Search" waxay kala yihiin; qoraal kasta waa inuu isbeddelaa marka laga reebo summadaha.
      expect(tr[k], `not translated: ${key}`).not.toBe(en[k]);
    }
  });

  test('TC04 Switching back to English restores the original texts', async ({ page }) => {
    await openHome(page);
    const before = await snapshotTexts(page);
    await langSelect(page).selectOption('tr');
    await langSelect(page).selectOption('en');
    expect(await snapshotTexts(page)).toEqual(before);
    await expectTexts(page, EN);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('TC05 Chosen language is saved after page refresh', async ({ page }) => {
    await openHome(page);
    await langSelect(page).selectOption('tr');
    expect(await page.evaluate(() => localStorage.getItem('smartCampusLanguage'))).toBe('tr');
    await page.reload();
    await expectTexts(page, TR);
    await expect(langSelect(page)).toHaveValue('tr');
    await shot(page, 'after-refresh');
  });

  test('TC06 Chosen language is kept when opening the homepage in a new tab', async ({ page, context }) => {
    await openHome(page);
    await langSelect(page).selectOption('tr');
    const tab2 = await context.newPage();
    await tab2.goto(`${BASE}/home.html`);
    await expectTexts(tab2, TR);
  });

  test('TC07 Other open tab follows the language change (sync between tabs)', async ({ page, context }) => {
    await openHome(page);
    const tab2 = await context.newPage();
    await tab2.goto(`${BASE}/home.html`);
    await expectTexts(tab2, EN);
    await langSelect(page).selectOption('tr');
    await expectTexts(tab2, TR);
    await expect(langSelect(tab2)).toHaveValue('tr');
    await langSelect(tab2).selectOption('en');
    await expectTexts(page, EN);
  });

  test('TC08 Wrong saved language value falls back to English', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('smartCampusLanguage', 'de'));
    await openHome(page);
    await expectTexts(page, EN);
    await expect(langSelect(page)).toHaveValue('en');
  });

  test('TC09 Page still works when browser storage is blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage blocked'); } });
    });
    const errors = await openHome(page);
    await expectTexts(page, EN);
    await langSelect(page).selectOption('tr');
    await expectTexts(page, TR);
    expect(errors).toEqual([]);
  });

  test('TC10 i18n helper: t(), setLanguage(), getLanguage() and languagechange event', async ({ page }) => {
    await openHome(page);
    const r = await page.evaluate(() => {
      const w = window as any;
      const events: string[] = [];
      document.addEventListener('languagechange', (e: any) => events.push(e.detail.language));
      const enText = w.t('nav.home');
      w.i18n.setLanguage('xx');          // not supported: ignored
      const afterBad = w.i18n.getLanguage();
      w.i18n.setLanguage('tr');
      return { enText, afterBad, trText: w.t('nav.home'), unknown: w.t('no.such.key'), lang: w.i18n.getLanguage(), events };
    });
    expect(r).toEqual({ enText: 'Home', afterBad: 'en', trText: 'Ana Sayfa', unknown: 'no.such.key', lang: 'tr', events: ['tr'] });
    await expect(page.locator('h1')).toHaveText(TR.h1);
  });

  test('TC11 Hero search with Enter opens search page with the typed words', async ({ page }) => {
    await openHome(page);
    await page.locator('#heroSearchInput').fill('black wallet');
    await shot(page, 'typed');
    await page.locator('#heroSearchInput').press('Enter');
    await page.waitForURL(/search\.html/);
    expect(new URL(page.url()).pathname).toBe('/search.html');
    expect(new URL(page.url()).searchParams.get('q')).toBe('black wallet');
  });

  test('TC12 Hero search button works in Turkish with Turkish letters', async ({ page }) => {
    await openHome(page);
    await langSelect(page).selectOption('tr');
    await page.locator('#heroSearchInput').fill('Öğrenci kimliği & cüzdan');
    await page.getByRole('button', { name: 'Ara', exact: true }).click();
    await page.waitForURL(/search\.html/);
    expect(new URL(page.url()).searchParams.get('q')).toBe('Öğrenci kimliği & cüzdan');
  });

  test('TC13 Search box limits text to 100 characters and has a label', async ({ page }) => {
    await openHome(page);
    const input = page.locator('#heroSearchInput');
    await expect(input).toHaveAttribute('maxlength', '100');
    await input.fill('a'.repeat(150));
    await expect(input).toHaveValue('a'.repeat(100));
    await expect(page.getByRole('searchbox', { name: 'Search lost and found items' })).toBeVisible();
  });

  test('TC14 Empty search opens the search page with no keyword', async ({ page }) => {
    await openHome(page);
    await page.locator('.hero-search-button').click();
    await page.waitForURL(/search\.html/);
    expect(new URL(page.url()).searchParams.get('q')).toBe('');
  });

  test('TC15 Navigation links go to the correct pages', async ({ page }) => {
    await openHome(page);
    const nav = page.locator('nav.home-nav');
    const expected: [string, string][] = [
      ['Home', 'home.html'], ['Search Items', 'search.html'], ['Report Lost Item', 'lost-item.html'],
      ['Report Found Item', 'found-item.html'], ['Sign In', 'index.html'],
    ];
    for (const [name, href] of expected) {
      await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
    await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.hero-buttons .lost-button')).toHaveAttribute('href', 'lost-item.html');
    await expect(page.locator('.hero-buttons .found-button')).toHaveAttribute('href', 'found-item.html');
    await expect(page.locator('.view-all-button')).toHaveAttribute('href', 'search.html');
    // Click hubin: Report Found Item -> found-item.html
    await page.locator('.hero-buttons .found-button').click();
    await page.waitForURL(/found-item\.html$/);
  });

  test('TC16 Links and buttons keep their place after switching to Turkish', async ({ page }) => {
    await openHome(page);
    await langSelect(page).selectOption('tr');
    const nav = page.locator('nav.home-nav');
    await expect(nav.getByRole('link', { name: 'Eşya Ara', exact: true })).toHaveAttribute('href', 'search.html');
    await expect(nav.getByRole('link', { name: 'Giriş Yap', exact: true })).toHaveAttribute('href', 'index.html');
    await nav.getByRole('link', { name: 'Kayıp Eşya Bildir', exact: true }).click();
    await page.waitForURL(/lost-item\.html$/);
  });

  test('TC17 How It Works steps and empty Recent Items message are shown', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('.step-card h3')).toHaveText(['01. Report', '02. Search', '03. Recover']);
    await expect(page.locator('#recentItems .empty-state')).toBeVisible();
    await expect(page.locator('#recentItems .empty-state p')).toContainText('Newly reported lost and found items will appear here.');
  });

  test('TC18 Keyboard user can reach search and change language', async ({ page }) => {
    await openHome(page);
    // Tab ilaa language select-ka
    let found = false;
    for (let i = 0; i < 12 && !found; i++) {
      await page.keyboard.press('Tab');
      found = await langSelect(page).evaluate((el) => el === document.activeElement);
    }
    expect(found, 'language select reachable with Tab').toBe(true);
    await langSelect(page).selectOption('tr');   // keyboard change == change event
    await expect(page.locator('h1')).toHaveText(TR.h1);
    // Focus-ka waa inuu muuqdaa (outline)
    const outline = await langSelect(page).evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe('solid');
    // Tab -> search box, qor, Enter
    await page.locator('#heroSearchInput').focus();
    await page.keyboard.type('keys');
    await page.keyboard.press('Enter');
    await page.waitForURL(/q=keys/);
  });

  for (const vp of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'laptop', width: 1024, height: 768 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'phone', width: 390, height: 844 },
    { name: 'small-phone', width: 320, height: 640 },
  ]) {
    test(`TC19 Responsive ${vp.name} ${vp.width}px: no side scroll in English and Turkish`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await openHome(page);
      for (const lang of ['en', 'tr']) {
        await langSelect(page).selectOption(lang);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `horizontal overflow (${lang})`).toBeLessThanOrEqual(0);
        await expect(page.locator('#heroSearchInput')).toBeVisible();
        await expect(page.locator('.hero-search-button')).toBeVisible();
        await expect(langSelect(page)).toBeVisible();
        await shot(page, `${vp.name}-${lang}`);
      }
    });
  }

  test('TC20 Phone layout: menu in 2 columns and steps stacked', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openHome(page);
    const cols = await page.locator('nav.home-nav').evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(' ').length);
    expect(cols).toBe(2);
    const stepCols = await page.locator('.steps-container').evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(' ').length);
    expect(stepCols).toBe(1);
    // Badhamada taabashada waa inay ugu yaraan 24px dherer yihiin (WCAG 2.2 – 2.5.8 target size).
    for (const a of await page.locator('nav.home-nav a, nav.home-nav select').all()) {
      expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    }
  });
});
