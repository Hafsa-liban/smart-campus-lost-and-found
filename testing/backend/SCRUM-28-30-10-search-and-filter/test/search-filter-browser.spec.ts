import { test, expect, APIRequestContext, Page } from '@playwright/test';

// SCRUM-28: Search and Filter Backend API testing – BROWSER version
// Test kasta wuxuu API URL-ka ku furayaa browser dhab ah (Chromium/Firefox/WebKit) wuxuuna qaadayaa sawir.
// Backend-ku waa inuu ku shaqaynayaa http://localhost:5001/api (npm run dev).
// Haddii port kale yahay: API_URL=http://localhost:5000/api npx playwright test tests/search-filter.spec.ts
const API = process.env.API_URL || 'http://localhost:5001/api';
const EMAIL_DOMAIN = process.env.EMAIL_DOMAIN || 'ostimteknik.edu.tr';

// Taariikh YYYY-MM-DD (waqtiga kombuyuutarka).
function day(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Calaamad gaar ah run kasta, si natiijooyinka aysan ugu darmin xogta kale ee database-ka.
const TAG = 'PW' + Math.random().toString(36).slice(2, 10);
const DESC_TAG = 'DESC' + Math.random().toString(36).slice(2, 10);

async function newStudent(request: APIRequestContext): Promise<string> {
  const studentNo = String(Math.floor(100000000 + Math.random() * 900000000));
  const res = await request.post(`${API}/auth/register`, {
    data: { full_name: 'Playwright Tester', email: `${studentNo}@${EMAIL_DOMAIN}`, password: 'Password123' },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()).token;
}

// Browser-ka ayaa furaya URL-ka API-ga (sida qof u qorayo address bar-ka), kadib sawir ayaa la qaadayaa.
let shotNo = 0;
async function openInBrowser(page: Page, url: string) {
  const res = await page.goto(url);
  if (!res) throw new Error('No response for ' + url);
  const body = JSON.parse(await res.text());
  // JSON-ka si qurux badan ugu muuji bogga, si sawirku u cad yahay.
  await page.setContent(
    `<h3 style="font-family:sans-serif">GET ${url.replace(API, '/api').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h3>` +
    `<p style="font-family:sans-serif">Status: <b id="status">${res.status()}</b></p>` +
    `<pre id="json" style="background:#f4f4f4;padding:12px;font-size:13px"></pre>`
  );
  await page.locator('#json').evaluate((el, text) => { el.textContent = text; }, JSON.stringify(body, null, 2));
  await expect(page.locator('#status')).toHaveText(String(res.status()));
  const info = test.info();
  const file = `browser-shots/${info.project.name}/${info.title.slice(0, 4)}-${++shotNo}.png`;
  await info.attach(file.split('/').pop()!, { body: await page.screenshot({ path: file, fullPage: true }), contentType: 'image/png' });
  return { res, body };
}

async function search(page: Page, path: string, params: Record<string, string | number>) {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  return openInBrowser(page, `${API}/search${path}${qs ? '?' + qs : ''}`);
}

const titles = (items: { title: string }[]) => items.map((i) => i.title).sort();

test.describe('SCRUM-28 Search and Filter Backend API Testing (Browser)', () => {

  const cat: Record<string, number> = {};

  // Xog tijaabo: 3 lost items iyo 2 found items, dhammaantood leh TAG.
  test.beforeAll(async ({ request }) => {
    const token = await newStudent(request);
    const auth = { Authorization: `Bearer ${token}` };

    const catRes = await request.get(`${API}/categories`);
    for (const c of (await catRes.json()).categories) cat[c.name] = c.id;

    const lost = [
      { title: `${TAG} Black Wallet`, category_id: cat.Wallets, description: `Leather wallet ${DESC_TAG}`,
        location_lost: 'Library 2nd floor', date_lost: day(-10), time_lost: '09:00' },
      { title: `${TAG} Silver Keys`, category_id: cat.Keys, description: 'Three keys on a ring',
        location_lost: 'Cafeteria', date_lost: day(-3), time_lost: '12:30' },
      { title: `${TAG} Laptop 100%_off sticker`, category_id: cat.Electronics, description: 'Grey laptop',
        location_lost: 'Engineering Building', date_lost: day(-1), time_lost: '23:30' },
    ];
    for (const item of lost) {
      const r = await request.post(`${API}/lost-items`, { headers: auth, data: item });
      expect(r.status(), await r.text()).toBe(201);
    }

    const found = [
      { title: `${TAG} Blue Backpack`, category_id: cat.Bags, description: 'Has a charger inside',
        location_found: 'Cafeteria entrance', date_found: day(-2), time_found: '10:15', current_location: 'Security office' },
      { title: `${TAG} Samsung Phone`, category_id: cat.Electronics, description: 'Black case',
        location_found: 'Library entrance', date_found: day(-5), time_found: '15:00' },
    ];
    for (const item of found) {
      const r = await request.post(`${API}/found-items`, { headers: auth, data: item });
      expect(r.status(), await r.text()).toBe(201);
    }
  });

  test('TC01 - Search all (lost + found) by keyword, no login needed', async ({ page }) => {
    const { res, body } = await search(page, '', { keyword: TAG });
    expect(res.status()).toBe(200);
    expect(body.success).toBe(true);
    expect(body.lost).toHaveLength(3);
    expect(body.found).toHaveLength(2);
    expect(body.count).toBe(5);
  });

  test('TC02 - Search lost items only', async ({ page }) => {
    const { res, body } = await search(page, '/lost', { keyword: TAG });
    expect(res.status()).toBe(200);
    expect(body.count).toBe(3);
    for (const item of body.items) {
      expect(item.status).toBe('open');
      expect(item).toHaveProperty('location_lost');
    }
  });

  test('TC03 - Search found items only (newly reported found items appear)', async ({ page }) => {
    const { res, body } = await search(page, '/found', { keyword: TAG });
    expect(res.status()).toBe(200);
    expect(body.count).toBe(2);
    expect(titles(body.items)).toEqual([`${TAG} Blue Backpack`, `${TAG} Samsung Phone`]);
    expect(body.items[0]).toHaveProperty('current_location');
  });

  test('TC04 - Keyword search is not case sensitive', async ({ page }) => {
    const { body } = await search(page, '/lost', { keyword: `${TAG.toLowerCase()} BLACK wallet` });
    expect(titles(body.items)).toEqual([`${TAG} Black Wallet`]);
  });

  test('TC05 - Keyword also searches the description', async ({ page }) => {
    const { body } = await search(page, '', { keyword: DESC_TAG });
    expect(titles(body.lost)).toEqual([`${TAG} Black Wallet`]);
    expect(body.found).toHaveLength(0);
  });

  test('TC06 - Filter by category', async ({ page }) => {
    const { body } = await search(page, '', { keyword: TAG, category_id: cat.Electronics });
    expect(titles(body.lost)).toEqual([`${TAG} Laptop 100%_off sticker`]);
    expect(titles(body.found)).toEqual([`${TAG} Samsung Phone`]);
  });

  test('TC07 - Filter by location (part of the name, any case)', async ({ page }) => {
    const { body } = await search(page, '', { keyword: TAG, location: 'cafeteria' });
    expect(titles(body.lost)).toEqual([`${TAG} Silver Keys`]);
    expect(titles(body.found)).toEqual([`${TAG} Blue Backpack`]);
  });

  test('TC08 - Filter by date range (end date includes the whole day)', async ({ page }) => {
    const { body } = await search(page, '', { keyword: TAG, date_from: day(-4), date_to: day(-1) });
    expect(titles(body.lost)).toEqual([`${TAG} Laptop 100%_off sticker`, `${TAG} Silver Keys`]);
    expect(titles(body.found)).toEqual([`${TAG} Blue Backpack`]);
  });

  test('TC09 - Same start and end date returns that day only', async ({ page }) => {
    const { body } = await search(page, '', { keyword: TAG, date_from: day(-10), date_to: day(-10) });
    expect(titles(body.lost)).toEqual([`${TAG} Black Wallet`]);
    expect(body.found).toHaveLength(0);
  });

  test('TC10 - All filters together', async ({ page }) => {
    const { body } = await search(page, '', {
      keyword: TAG, category_id: cat.Electronics, location: 'library', date_from: day(-7), date_to: day(0),
    });
    expect(body.lost).toHaveLength(0);
    expect(titles(body.found)).toEqual([`${TAG} Samsung Phone`]);
  });

  test('TC11 - Results are sorted newest first and show the category name', async ({ page }) => {
    const { body } = await search(page, '/lost', { keyword: TAG });
    const dates = body.items.map((i: { date_lost: string }) => i.date_lost);
    expect(dates).toEqual([...dates].sort().reverse());
    const keys = body.items.find((i: { title: string }) => i.title.endsWith('Silver Keys'));
    expect(keys.category).toBe('Keys');
    expect(keys).not.toHaveProperty('user_id');
  });

  test('TC12 - % and _ are searched as normal characters, not wildcards', async ({ page }) => {
    const hit = await search(page, '', { keyword: `${TAG} Laptop 100%_off` });
    expect(hit.body.count).toBe(1);
    const miss = await search(page, '', { keyword: `${TAG} B%` });
    expect(miss.body.count).toBe(0);
  });

  test('TC13 - No matching items returns 200 with empty lists', async ({ page }) => {
    const { res, body } = await search(page, '', { keyword: `${TAG} nothing-like-this` });
    expect(res.status()).toBe(200);
    expect(body).toMatchObject({ success: true, count: 0, lost: [], found: [] });
  });

  test('TC14 - Category that does not exist returns empty results (200)', async ({ page }) => {
    const { res, body } = await search(page, '', { keyword: TAG, category_id: 999999 });
    expect(res.status()).toBe(200);
    expect(body.count).toBe(0);
  });

  test('TC15 - SQL injection text in keyword is treated as plain text', async ({ page }) => {
    const { res, body } = await search(page, '', { keyword: "' OR 1=1 -- " });
    expect(res.status()).toBe(200);
    expect(body.count).toBe(0);
  });

  test('TC16 - Search without any filter works (200)', async ({ page }) => {
    const { res, body } = await search(page, '', {});
    expect(res.status()).toBe(200);
    expect(body.lost.length).toBeLessThanOrEqual(100);
    expect(body.found.length).toBeLessThanOrEqual(100);
  });

  test('TC17 - Invalid category values are rejected (400)', async ({ page }) => {
    for (const bad of ['abc', '0', '-1', '1.5', '1e0', '0x2', '99999999999999999999']) {
      const { res, body } = await search(page, '', { category_id: bad });
      expect(res.status(), `category_id=${bad}`).toBe(400);
      expect(body.message).toBe('Invalid category');
    }
  });

  test('TC18 - Invalid dates are rejected (400)', async ({ page }) => {
    for (const [key, bad] of [['date_from', '2026-02-30'], ['date_to', '10/12/2026'], ['date_from', 'yesterday']]) {
      const { res, body } = await search(page, '', { [key]: bad });
      expect(res.status(), `${key}=${bad}`).toBe(400);
      expect(body.message).toBe(`${key} must be a valid date (YYYY-MM-DD)`);
    }
  });

  test('TC19 - Start date after end date is rejected (400)', async ({ page }) => {
    const { res, body } = await search(page, '', { date_from: day(-1), date_to: day(-5) });
    expect(res.status()).toBe(400);
    expect(body.message).toBe('date_from must be before date_to');
  });

  test('TC20 - Keyword and location that are too long are rejected (400)', async ({ page }) => {
    const k = await search(page, '', { keyword: 'a'.repeat(101) });
    expect(k.res.status()).toBe(400);
    expect(k.body.message).toBe('Keyword must be at most 100 characters');
    const l = await search(page, '', { location: 'a'.repeat(151) });
    expect(l.res.status()).toBe(400);
    expect(l.body.message).toBe('Location must be at most 150 characters');
  });

  test('TC21 - The same filter given twice is rejected, not silently ignored (400)', async ({ page }) => {
    const { res, body } = await openInBrowser(page, `${API}/search?keyword=${TAG}&keyword=zzz`);
    expect(res.status()).toBe(400);
    expect(body.message).toBe('Each filter can only be given once');
  });

  test('TC22 - Regression: lost/found item checks from SCRUM-20/24 still work', async ({ request, page }) => {
    const token = await newStudent(request);
    const r = await request.post(`${API}/lost-items`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'Bool Category', category_id: true, location_lost: 'Library', date_lost: day(-1) },
    });
    expect(r.status()).toBe(400);
    expect((await r.json()).message).toBe('Please choose a category');
    for (const kind of ['lost-items', 'found-items']) {
      const big = await openInBrowser(page, `${API}/${kind}/99999999999999999999`);
      expect(big.res.status(), kind).toBe(400);
    }
  });
});
