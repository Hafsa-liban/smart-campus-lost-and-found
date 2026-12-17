import { test, expect, APIRequestContext, Page } from '@playwright/test';

// SCRUM-43: Admin Item Management - backend API testing.
// Checks /api/admin: dashboard counts, item lists with filters, status changes,
// deleting items, blocking users and the admin log, for students, staff and admin.
//
// Before running:
//   1. Backend running:            npm run dev        (http://localhost:5000)
//   2. Staff + admin test accounts: node scripts/create-test-accounts.js   (in the backend folder)
// Other port or accounts:  API_URL, STAFF_EMAIL, ADMIN_EMAIL, TEST_PASSWORD
const API = process.env.API_URL || 'http://localhost:5000/api';
const EMAIL_DOMAIN = process.env.EMAIL_DOMAIN || 'ostimteknik.edu.tr';
const PASSWORD = process.env.TEST_PASSWORD || 'Password123';
const STAFF_EMAIL = process.env.STAFF_EMAIL || `pw.staff@${EMAIL_DOMAIN}`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || `pw.admin@${EMAIL_DOMAIN}`;

// A unique tag for this run, so our items never mix with other data in the database.
const TAG = 'PW43' + Math.random().toString(36).slice(2, 8);

// Date YYYY-MM-DD, offsetDays from today (local time).
function day(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------- Small API helper that also remembers every call for the evidence screenshot ----------

type Call = { method: string; path: string; who: string; body?: unknown; status: number; json: any };
let calls: Call[] = [];

const tokens: Record<string, string> = {};
const users: Record<string, { id: number; email: string }> = {};

async function api(
  request: APIRequestContext, method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string,
  who: string | null, body?: unknown, extraHeaders: Record<string, string> = {},
) {
  const headers: Record<string, string> = { ...extraHeaders };
  if (who && tokens[who]) headers.Authorization = `Bearer ${tokens[who]}`;
  const res = await request.fetch(`${API}${path}`, { method, headers, data: body });
  const text = await res.text();
  let json: any = null;
  try { json = JSON.parse(text); } catch { json = text; }
  calls.push({ method, path, who: who || 'no login', body, status: res.status(), json });
  return { status: res.status(), json };
}

async function login(request: APIRequestContext, email: string, password = PASSWORD) {
  return api(request, 'POST', '/auth/login', null, { email, password });
}

async function newStudent(request: APIRequestContext, key: string, name: string) {
  const studentNo = String(Math.floor(100000000 + Math.random() * 900000000));
  const email = `${studentNo}@${EMAIL_DOMAIN}`;
  const r = await api(request, 'POST', '/auth/register', null, { full_name: name, email, password: PASSWORD });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  tokens[key] = r.json.token;
  users[key] = { id: r.json.user.id, email };
}

// Draws the calls made in this test as a page and screenshots it (shown in the HTML report).
async function shot(page: Page, name: string) {
  const info = test.info();
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
  const cut = (v: unknown) => {
    const s = JSON.stringify(v, null, 2) ?? '';
    return s.length > 1800 ? s.slice(0, 1800) + '\n  ...' : s;
  };
  const rows = calls.filter((c) => !c.path.startsWith('/auth/')).slice(-8).map((c) => `
    <div class="call">
      <div class="req"><span class="m ${c.method}">${c.method}</span> /api${esc(c.path)}
        <span class="who">as ${esc(c.who)}</span>
        <span class="st s${String(c.status)[0]}">${c.status}</span></div>
      ${c.body !== undefined ? `<pre class="body">${esc(cut(c.body))}</pre>` : ''}
      <pre>${esc(cut(c.json))}</pre>
    </div>`).join('');
  await page.setContent(`<!DOCTYPE html><html><head><style>
    body{font-family:Segoe UI,Arial,sans-serif;margin:20px;background:#f4f6f9;color:#1d2433}
    h1{font-size:18px;margin:0 0 4px} .sub{color:#555;font-size:12px;margin-bottom:14px}
    .call{background:#fff;border:1px solid #d5dbe5;border-radius:8px;margin-bottom:12px;padding:10px 12px}
    .req{font-family:Consolas,monospace;font-size:13px;font-weight:600}
    .m{display:inline-block;min-width:58px;padding:2px 6px;border-radius:4px;color:#fff;text-align:center;margin-right:6px}
    .GET{background:#2f6fde}.POST{background:#1f9d55}.PATCH{background:#c27c0e}.DELETE{background:#cc3a3a}
    .who{color:#666;font-weight:400;margin-left:8px} .st{float:right;padding:2px 8px;border-radius:4px;color:#fff}
    .s2{background:#1f9d55}.s4{background:#c27c0e}.s5{background:#cc3a3a}
    pre{background:#0f1724;color:#d6e2ff;padding:8px;border-radius:6px;font-size:12px;margin:8px 0 0;white-space:pre-wrap;word-break:break-all}
    pre.body{background:#eef2f8;color:#1d2433}
  </style></head><body>
    <h1>SCRUM-43 Admin Item Management &mdash; ${esc(info.title)}</h1>
    <div class="sub">${new Date().toLocaleString()} &middot; ${esc(API)} &middot; run tag ${TAG}</div>
    ${rows}</body></html>`);
  const file = `admin-shots/${info.title.slice(0, 4).trim()}-${name}.png`;
  await info.attach(name, { body: await page.screenshot({ path: file, fullPage: true }), contentType: 'image/png' });
}

// ---------- Test data ----------

const cat: Record<string, number> = {};
const lost: Record<string, number> = {};
const found: Record<string, number> = {};
let claimId = 0;

async function reportLost(request: APIRequestContext, who: string, key: string, title: string, extra: object = {}) {
  const r = await api(request, 'POST', '/lost-items', who, {
    title: `${TAG} ${title}`, category_id: cat.Electronics, description: `Lost during class ${TAG}`,
    location_lost: 'Library 2nd floor', date_lost: day(-2), time_lost: '10:30', ...extra,
  });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  lost[key] = r.json.item?.id ?? r.json.lostItem?.id ?? r.json.lost_item?.id ?? r.json.id;
  expect(lost[key], JSON.stringify(r.json)).toBeTruthy();
}

async function reportFound(request: APIRequestContext, who: string, key: string, title: string, extra: object = {}) {
  const r = await api(request, 'POST', '/found-items', who, {
    title: `${TAG} ${title}`, category_id: cat.Keys, description: `Found near the cafeteria ${TAG}`,
    location_found: 'Cafeteria', date_found: day(-1), time_found: '14:00', current_location: 'Security office', ...extra,
  });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  found[key] = r.json.item?.id ?? r.json.foundItem?.id ?? r.json.found_item?.id ?? r.json.id;
  expect(found[key], JSON.stringify(r.json)).toBeTruthy();
}

test.describe('SCRUM-43 Admin Item Management API', () => {

  test.beforeAll(async ({ request }) => {
    const health = await request.get(`${API}/health`).catch(() => null);
    expect(health?.ok(), `Backend is not running at ${API} - start it with "npm run dev"`).toBeTruthy();

    for (const [key, email] of [['staff', STAFF_EMAIL], ['admin', ADMIN_EMAIL]]) {
      const r = await login(request, email);
      expect(r.status, `Cannot log in as ${key} (${email}). Run "node scripts/create-test-accounts.js" in the backend folder. ${JSON.stringify(r.json)}`).toBe(200);
      expect(r.json.user.role).toBe(key);
      tokens[key] = r.json.token;
      users[key] = { id: r.json.user.id, email };
    }

    await newStudent(request, 'ali', 'Ali Owner');
    await newStudent(request, 'ayse', 'Ayse Claimant');
    await newStudent(request, 'bad', 'Spam Poster');

    const c = await api(request, 'GET', '/categories', null);
    for (const x of c.json.categories) cat[x.name] = x.id;

    await reportLost(request, 'ali', 'phone', 'Black Phone');
    await reportLost(request, 'ali', 'charger', 'Laptop Charger 100%_off', { description: 'White Apple charger' });
    await reportLost(request, 'ayse', 'keysLost', 'Silver Keys', { category_id: cat.Keys });
    await reportFound(request, 'ali', 'keys', 'Silver Keys');
    await reportFound(request, 'ali', 'wallet', 'Brown Wallet', { category_id: cat.Wallets });
    await reportFound(request, 'ali', 'umbrella', 'Blue Umbrella', { category_id: cat.Other });
    await reportLost(request, 'ali', 'wildcard', 'Laptop Charger 100 x off', { description: 'Black Dell charger' });
    await reportLost(request, 'ali', 'extra', 'Red Scarf', { category_id: cat.Other });
    await reportFound(request, 'ayse', 'extraFound', 'Green Bottle', { category_id: cat.Other });
    await reportFound(request, 'bad', 'fake', 'FAKE free iPhone giveaway', { category_id: cat.Electronics });

    // Ayse claims the found keys and links her own lost report.
    const claim = await api(request, 'POST', '/claims', 'ayse', {
      found_item_id: found.keys, lost_item_id: lost.keysLost,
      explanation: 'These are my keys, the ring has a small red tag.',
      answers: { 'How many keys': '3', 'Key ring colour': 'Red tag' },
    });
    expect(claim.status, JSON.stringify(claim.json)).toBe(201);
    claimId = claim.json.claim.id;
  });

  test.beforeEach(() => { calls = []; });

  // ---------- Dashboard counts ----------

  test('TC01 staff sees the dashboard counts', async ({ request, page }) => {
    const r = await api(request, 'GET', '/admin/stats', 'staff');
    expect(r.status).toBe(200);
    expect(r.json.success).toBe(true);
    const s = r.json.stats;
    expect(Object.keys(s).sort()).toEqual(['claims', 'found_items', 'lost_items', 'users']);
    expect(Object.keys(s.lost_items).sort()).toEqual(['closed_count', 'found_count', 'open_count', 'total']);
    expect(Object.keys(s.found_items).sort()).toEqual(['claimed_count', 'returned_count', 'total', 'unclaimed_count']);
    expect(Object.keys(s.claims).sort()).toEqual(['approved_count', 'pending_count', 'rejected_count', 'total']);
    expect(Object.keys(s.users).sort()).toEqual(['blocked', 'total']);
    for (const group of Object.values(s) as Record<string, unknown>[]) {
      for (const v of Object.values(group)) expect(typeof v, 'every count is a number, not a string').toBe('number');
    }
    // The parts add up to the total.
    expect(s.lost_items.open_count + s.lost_items.found_count + s.lost_items.closed_count).toBe(s.lost_items.total);
    expect(s.found_items.unclaimed_count + s.found_items.claimed_count + s.found_items.returned_count).toBe(s.found_items.total);
    expect(s.claims.pending_count + s.claims.approved_count + s.claims.rejected_count).toBe(s.claims.total);
    expect(s.users.total).toBeGreaterThanOrEqual(5);
    expect(s.lost_items.total).toBeGreaterThanOrEqual(3);
    expect(s.found_items.total).toBeGreaterThanOrEqual(4);
    expect(s.claims.pending_count).toBeGreaterThanOrEqual(1);

    const a = await api(request, 'GET', '/admin/stats', 'admin');
    expect(a.status).toBe(200);
    expect(a.json.stats.lost_items.total).toBe(s.lost_items.total);
    await shot(page, 'stats');
  });

  test('TC02 dashboard counts update after a new report', async ({ request, page }) => {
    const before = (await api(request, 'GET', '/admin/stats', 'staff')).json.stats;
    await reportLost(request, 'ali', 'statLost', 'Black Gloves', { category_id: cat.Other });
    await reportFound(request, 'ayse', 'statFound', 'Yellow Pencil Case', { category_id: cat.Other });
    const after = (await api(request, 'GET', '/admin/stats', 'staff')).json.stats;
    expect(after.lost_items.total).toBe(before.lost_items.total + 1);
    expect(after.lost_items.open_count).toBe(before.lost_items.open_count + 1);
    expect(after.found_items.total).toBe(before.found_items.total + 1);
    expect(after.found_items.unclaimed_count).toBe(before.found_items.unclaimed_count + 1);
    await shot(page, 'stats-update');
  });

  // ---------- Who can use what ----------

  const STAFF_ROUTES: [string, string, unknown?][] = [
    ['GET', '/admin/stats'],
    ['GET', '/admin/lost-items'],
    ['GET', '/admin/found-items'],
    ['PATCH', '/admin/lost-items/1/status', { status: 'closed' }],
    ['PATCH', '/admin/found-items/1/status', { status: 'returned' }],
  ];
  const ADMIN_ROUTES: [string, string, unknown?][] = [
    ['DELETE', '/admin/lost-items/1'],
    ['DELETE', '/admin/found-items/1'],
    ['GET', '/admin/users'],
    ['POST', '/admin/users/1/block', { reason: 'Testing access' }],
    ['POST', '/admin/users/1/unblock'],
    ['GET', '/admin/logs'],
  ];

  test('TC03 no login or a bad token is refused (401)', async ({ request, page }) => {
    for (const [m, p, b] of [...STAFF_ROUTES, ...ADMIN_ROUTES]) {
      const r = await api(request, m as any, p, null, b);
      expect(r.status, `${m} ${p} without login`).toBe(401);
      expect(r.json.success).toBe(false);
    }
    for (const auth of ['Bearer not.a.real.token', 'Basic abc', 'Bearer']) {
      const r = await api(request, 'GET', '/admin/stats', null, undefined, { Authorization: auth });
      expect(r.status, `Authorization: ${auth}`).toBe(401);
    }
    await shot(page, 'no-login');
  });

  test('TC04 a student cannot use any admin route (403)', async ({ request, page }) => {
    for (const [m, p, b] of [...STAFF_ROUTES, ...ADMIN_ROUTES]) {
      const r = await api(request, m as any, p, 'ali', b);
      expect(r.status, `${m} ${p} as student`).toBe(403);
      expect(r.json.message).toBe('You do not have permission to do this');
    }
    await shot(page, 'student-403');
  });

  test('TC05 staff cannot delete items, manage users or read the log (403)', async ({ request, page }) => {
    for (const [m, p, b] of ADMIN_ROUTES) {
      const r = await api(request, m as any, p, 'staff', b);
      expect(r.status, `${m} ${p} as staff`).toBe(403);
    }
    // Nothing was changed: the item still exists.
    const list = await api(request, 'GET', `/admin/lost-items?keyword=${TAG}`, 'staff');
    expect(list.json.items.map((i: any) => i.id)).toContain(lost.phone);
    await shot(page, 'staff-403');
  });

  // ---------- Item lists ----------

  test('TC06 staff sees lost items of every student with the owner', async ({ request, page }) => {
    const r = await api(request, 'GET', `/admin/lost-items?keyword=${TAG}`, 'staff');
    expect(r.status).toBe(200);
    expect(r.json.count).toBe(r.json.items.length);
    const ids = r.json.items.map((i: any) => i.id);
    for (const k of ['phone', 'charger', 'wildcard', 'keysLost', 'extra']) expect(ids).toContain(lost[k]);
    const phone = r.json.items.find((i: any) => i.id === lost.phone);
    expect(phone).toMatchObject({
      title: `${TAG} Black Phone`, category: 'Electronics', location: 'Library 2nd floor', status: 'open',
      owner_id: users.ali.id, owner_name: 'Ali Owner', owner_email: users.ali.email,
    });
    expect(phone.item_date).toContain(day(-2));
    expect(phone).not.toHaveProperty('password_hash');
    // Items of both students are in the same list.
    const owners = new Set(r.json.items.map((i: any) => i.owner_id));
    expect(owners).toEqual(new Set([users.ali.id, users.ayse.id]));
    // Newest first.
    const times = r.json.items.map((i: any) => i.created_at);
    expect([...times].sort().reverse()).toEqual(times);
    await shot(page, 'lost-list');
  });

  test('TC07 staff sees found items with the current location', async ({ request, page }) => {
    const r = await api(request, 'GET', `/admin/found-items?keyword=${TAG}`, 'staff');
    expect(r.status).toBe(200);
    const keys = r.json.items.find((i: any) => i.id === found.keys);
    expect(keys).toMatchObject({
      title: `${TAG} Silver Keys`, category: 'Keys', location: 'Cafeteria',
      current_location: 'Security office', status: 'unclaimed', owner_name: 'Ali Owner',
    });
    expect(r.json.items.map((i: any) => i.id)).toEqual(expect.arrayContaining([found.wallet, found.umbrella, found.fake]));
    // Admin sees the same list.
    const a = await api(request, 'GET', `/admin/found-items?keyword=${TAG}`, 'admin');
    expect(a.json.items.map((i: any) => i.id).sort()).toEqual(r.json.items.map((i: any) => i.id).sort());
    await shot(page, 'found-list');
  });

  test('TC08 filter by status and keyword (any letter case, description too)', async ({ request, page }) => {
    const byKeyword = await api(request, 'GET', `/admin/lost-items?keyword=${TAG.toLowerCase()} black phone`, 'staff');
    expect(byKeyword.json.items.map((i: any) => i.id)).toEqual([lost.phone]);

    const byDesc = await api(request, 'GET', `/admin/lost-items?keyword=WHITE APPLE`, 'staff');
    expect(byDesc.json.items.map((i: any) => i.id)).toContain(lost.charger);

    const open = await api(request, 'GET', `/admin/found-items?status=unclaimed&keyword=${TAG}`, 'staff');
    expect(open.status).toBe(200);
    expect(open.json.items.length).toBeGreaterThan(0);
    for (const i of open.json.items) expect(i.status).toBe('unclaimed');

    const upper = await api(request, 'GET', `/admin/found-items?status=UNCLAIMED&keyword=${TAG}`, 'staff');
    expect(upper.json.count).toBe(open.json.count);

    const none = await api(request, 'GET', `/admin/lost-items?status=closed&keyword=${TAG} Black Phone`, 'staff');
    expect(none.status).toBe(200);
    expect(none.json).toMatchObject({ count: 0, items: [] });
    await shot(page, 'filters');
  });

  test('TC09 wrong filters are rejected (400)', async ({ request, page }) => {
    const r1 = await api(request, 'GET', '/admin/lost-items?status=unclaimed', 'staff');
    expect(r1.status).toBe(400);
    expect(r1.json.message).toBe('Status must be one of: open, found, closed');
    const r2 = await api(request, 'GET', '/admin/found-items?status=open', 'staff');
    expect(r2.status).toBe(400);
    expect(r2.json.message).toBe('Status must be one of: unclaimed, claimed, returned');
    const r3 = await api(request, 'GET', `/admin/lost-items?keyword=${'x'.repeat(101)}`, 'staff');
    expect(r3.status).toBe(400);
    expect(r3.json.message).toBe('Keyword must be at most 100 characters');
    const ok = await api(request, 'GET', `/admin/lost-items?keyword=${'x'.repeat(100)}`, 'staff');
    expect(ok.status).toBe(200);
    // The same filter given twice must not be silently ignored (that would show every item).
    const twice = await api(request, 'GET', '/admin/lost-items?status=open&status=closed', 'staff');
    expect(twice.status).toBe(400);
    const twiceKw = await api(request, 'GET', `/admin/found-items?keyword=${TAG}&keyword=zzz`, 'staff');
    expect(twiceKw.status).toBe(400);
    const users = await api(request, 'GET', '/admin/users?keyword=a&keyword=b', 'admin');
    expect(users.status).toBe(400);
    await shot(page, 'bad-filters');
  });

  test('TC10 % _ and SQL text in the keyword are plain text', async ({ request, page }) => {
    const pct = await api(request, 'GET', `/admin/lost-items?keyword=${encodeURIComponent('100%_off')}`, 'staff');
    expect(pct.status).toBe(200);
    expect(pct.json.items.map((i: any) => i.id)).toContain(lost.charger);
    for (const i of pct.json.items) expect(i.title + (i.description || '')).toContain('100%_off');
    // "100%_off" must not match "100 x off" (if % and _ were wildcards it would).
    expect(pct.json.items.map((i: any) => i.id)).not.toContain(lost.wildcard);
    const onlyPct = await api(request, 'GET', `/admin/lost-items?keyword=${encodeURIComponent('%')}&status=open`, 'staff');
    for (const i of onlyPct.json.items) expect(i.title + (i.description || '')).toContain('%');
    const sql = await api(request, 'GET', `/admin/found-items?keyword=${encodeURIComponent("' OR '1'='1")}`, 'staff');
    expect(sql.status).toBe(200);
    expect(sql.json.count).toBe(0);
    const sql2 = await api(request, 'GET', `/admin/users?keyword=${encodeURIComponent("x'; DROP TABLE users; --")}`, 'admin');
    expect(sql2.status).toBe(200);
    expect((await api(request, 'GET', '/admin/stats', 'staff')).json.stats.users.total).toBeGreaterThan(0);
    await shot(page, 'plain-text');
  });

  // ---------- Status changes ----------

  test('TC11 staff closes a lost item and it is logged', async ({ request, page }) => {
    const r = await api(request, 'PATCH', `/admin/lost-items/${lost.extra}/status`, 'staff', { status: 'closed' });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({
      success: true, message: 'Status changed to closed',
      result: { id: lost.extra, kind: 'lost', old_status: 'open', status: 'closed' },
    });
    const list = await api(request, 'GET', `/admin/lost-items?status=closed&keyword=${TAG}`, 'staff');
    expect(list.json.items.map((i: any) => i.id)).toEqual([lost.extra]);
    // The owner sees the new status too.
    const own = await api(request, 'GET', `/lost-items/${lost.extra}`, 'ali');
    expect(own.json.item?.status ?? own.json.lostItem?.status ?? own.json.lost_item?.status).toBe('closed');
    // The same status again is refused.
    const again = await api(request, 'PATCH', `/admin/lost-items/${lost.extra}/status`, 'staff', { status: 'closed' });
    expect(again.status).toBe(409);
    expect(again.json.message).toBe('The item is already "closed"');

    const logs = await api(request, 'GET', '/admin/logs?limit=20', 'admin');
    const entry = logs.json.logs.find((l: any) => l.target_type === 'lost_item' && l.target_id === lost.extra);
    expect(entry).toMatchObject({ action: 'close_item', details: 'Status: open -> closed', admin_id: users.staff.id, admin_name: 'Playwright Staff' });
    await shot(page, 'close-lost');
  });

  test('TC12 found item status: returned is close_item, other changes are edit_item', async ({ request, page }) => {
    const r1 = await api(request, 'PATCH', `/admin/found-items/${found.extraFound}/status`, 'admin', { status: ' RETURNED ' });
    expect(r1.status).toBe(200);
    expect(r1.json.result).toMatchObject({ kind: 'found', old_status: 'unclaimed', status: 'returned' });
    const r2 = await api(request, 'PATCH', `/admin/found-items/${found.extraFound}/status`, 'staff', { status: 'unclaimed' });
    expect(r2.status).toBe(200);
    expect(r2.json.result).toMatchObject({ old_status: 'returned', status: 'unclaimed' });
    const r3 = await api(request, 'PATCH', `/admin/lost-items/${lost.charger}/status`, 'staff', { status: 'found' });
    expect(r3.status).toBe(200);
    expect(r3.json.result).toMatchObject({ old_status: 'open', status: 'found' });

    const logs = (await api(request, 'GET', '/admin/logs?limit=10', 'admin')).json.logs;
    const mine = logs.filter((l: any) =>
      (l.target_type === 'found_item' && l.target_id === found.extraFound) ||
      (l.target_type === 'lost_item' && l.target_id === lost.charger)).slice(0, 3);
    expect(mine.map((l: any) => `${l.action} ${l.target_type} ${l.details}`)).toEqual([
      'edit_item lost_item Status: open -> found',
      'edit_item found_item Status: returned -> unclaimed',
      'close_item found_item Status: unclaimed -> returned',
    ]);
    await shot(page, 'found-status');
  });

  test('TC13 wrong status changes are rejected', async ({ request, page }) => {
    const wrongKind = await api(request, 'PATCH', `/admin/lost-items/${lost.phone}/status`, 'staff', { status: 'returned' });
    expect(wrongKind.status).toBe(400);
    expect(wrongKind.json.message).toBe('Status must be one of: open, found, closed');
    const wrongKind2 = await api(request, 'PATCH', `/admin/found-items/${found.wallet}/status`, 'staff', { status: 'closed' });
    expect(wrongKind2.status).toBe(400);
    for (const body of [{}, { status: '' }, { status: 123 }, { status: ['closed'] }, undefined]) {
      const r = await api(request, 'PATCH', `/admin/lost-items/${lost.phone}/status`, 'staff', body);
      expect(r.status, JSON.stringify(body)).toBe(400);
    }
    for (const id of ['abc', '0', '-1', '1.5', '1%20OR%201=1']) {
      const r = await api(request, 'PATCH', `/admin/lost-items/${id}/status`, 'staff', { status: 'closed' });
      expect(r.status, `id ${id}`).toBe(400);
      expect(r.json.message).toBe('Invalid id');
    }
    const missing = await api(request, 'PATCH', '/admin/found-items/99999999/status', 'staff', { status: 'claimed' });
    expect(missing.status).toBe(404);
    expect(missing.json.message).toBe('Item not found');
    // Broken JSON gives a clean 400, not a server error.
    const broken = await request.patch(`${API}/admin/lost-items/${lost.phone}/status`, {
      headers: { Authorization: `Bearer ${tokens.staff}`, 'Content-Type': 'application/json' }, data: '{"status": "clo',
    });
    expect(broken.status()).toBe(400);
    // Nothing changed.
    const list = await api(request, 'GET', `/admin/lost-items?keyword=${TAG} Black Phone`, 'staff');
    expect(list.json.items[0].status).toBe('open');
    await shot(page, 'bad-status');
  });

  // ---------- Deleting items ----------

  test('TC14 admin deletes a fake found item', async ({ request, page }) => {
    const before = (await api(request, 'GET', '/admin/stats', 'admin')).json.stats;
    const r = await api(request, 'DELETE', `/admin/found-items/${found.fake}`, 'admin');
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ success: true, message: 'Item deleted', result: { id: found.fake, kind: 'found', deleted: true } });
    const gone = await api(request, 'GET', `/found-items/${found.fake}`, null);
    expect(gone.status).toBe(404);
    const list = await api(request, 'GET', `/admin/found-items?keyword=${TAG}`, 'staff');
    expect(list.json.items.map((i: any) => i.id)).not.toContain(found.fake);
    const after = (await api(request, 'GET', '/admin/stats', 'admin')).json.stats;
    expect(after.found_items.total).toBe(before.found_items.total - 1);
    const again = await api(request, 'DELETE', `/admin/found-items/${found.fake}`, 'admin');
    expect(again.status).toBe(404);
    const logs = (await api(request, 'GET', '/admin/logs?limit=5', 'admin')).json.logs;
    expect(logs[0]).toMatchObject({ action: 'delete_item', target_type: 'found_item', target_id: found.fake, details: `Deleted: ${TAG} FAKE free iPhone giveaway` });
    await shot(page, 'delete-found');
  });

  test('TC15 admin deletes a lost item; bad ids are rejected', async ({ request, page }) => {
    const r = await api(request, 'DELETE', `/admin/lost-items/${lost.extra}`, 'admin');
    expect(r.status).toBe(200);
    expect(r.json.result).toMatchObject({ id: lost.extra, kind: 'lost', deleted: true });
    expect((await api(request, 'GET', `/lost-items/${lost.extra}`, null)).status).toBe(404);
    expect((await api(request, 'DELETE', `/admin/lost-items/${lost.extra}`, 'admin')).status).toBe(404);
    for (const id of ['abc', '0', '-3']) {
      const bad = await api(request, 'DELETE', `/admin/lost-items/${id}`, 'admin');
      expect(bad.status, `id ${id}`).toBe(400);
    }
    await shot(page, 'delete-lost');
  });

  test('TC16 deleting a found item that has a claim works (no server error)', async ({ request, page }) => {
    // Ayse has a pending claim on the found keys.
    const r = await api(request, 'DELETE', `/admin/found-items/${found.keys}`, 'admin');
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.result).toMatchObject({ id: found.keys, deleted: true });
    expect((await api(request, 'GET', `/found-items/${found.keys}`, null)).status).toBe(404);
    // The claim for the deleted item is gone too, nothing is left pointing at it.
    const claims = await api(request, 'GET', '/claims/mine', 'ayse');
    expect(claims.status).toBe(200);
    expect(claims.json.claims.map((c: any) => c.id)).not.toContain(claimId);
    expect((await api(request, 'GET', `/claims/${claimId}`, 'staff')).status).toBe(404);
    const logs = (await api(request, 'GET', '/admin/logs?limit=5', 'admin')).json.logs;
    expect(logs[0]).toMatchObject({ action: 'delete_item', target_type: 'found_item', target_id: found.keys });
    expect(logs[0].details).toBe(`Deleted: ${TAG} Silver Keys (and 1 claim(s))`);
    await shot(page, 'delete-claimed-found');
  });

  test('TC17 deleting a lost item that is linked to a claim works (no server error)', async ({ request, page }) => {
    // New claim from Ayse on the wallet, linked to her lost report.
    const claim = await api(request, 'POST', '/claims', 'ayse', {
      found_item_id: found.wallet, lost_item_id: lost.keysLost,
      explanation: 'I think this is my wallet, it has my library card inside.',
      answers: { Colour: 'Brown' },
    });
    expect(claim.status, JSON.stringify(claim.json)).toBe(201);
    const id = claim.json.claim.id;
    const r = await api(request, 'DELETE', `/admin/lost-items/${lost.keysLost}`, 'admin');
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    // The claim itself stays (it is about the found wallet), only the link is removed.
    const one = await api(request, 'GET', `/claims/${id}`, 'staff');
    expect(one.status).toBe(200);
    expect(one.json.claim).toMatchObject({ id, found_item_id: found.wallet, lost_item_id: null, status: 'pending' });
    await shot(page, 'delete-linked-lost');
  });

  // ---------- Users ----------

  test('TC18 admin sees users and can search them', async ({ request, page }) => {
    const r = await api(request, 'GET', '/admin/users', 'admin');
    expect(r.status).toBe(200);
    expect(r.json.count).toBe(r.json.users.length);
    for (const u of r.json.users) {
      expect(u).not.toHaveProperty('password_hash');
      expect(typeof u.is_blocked).toBe('boolean');
    }
    const roles = new Set(r.json.users.map((u: any) => u.role));
    for (const role of ['student', 'staff', 'admin']) expect(roles).toContain(role);

    const byEmail = await api(request, 'GET', `/admin/users?keyword=${users.ali.email.toUpperCase()}`, 'admin');
    expect(byEmail.json.users).toHaveLength(1);
    expect(byEmail.json.users[0]).toMatchObject({ id: users.ali.id, full_name: 'Ali Owner', role: 'student', is_blocked: false, blocked_reason: null });
    // Student number is taken from the email.
    expect(byEmail.json.users[0].student_id).toBe(users.ali.email.split('@')[0]);
    const byNo = await api(request, 'GET', `/admin/users?keyword=${users.ayse.email.split('@')[0]}`, 'admin');
    expect(byNo.json.users.map((u: any) => u.id)).toEqual([users.ayse.id]);
    const long = await api(request, 'GET', `/admin/users?keyword=${'y'.repeat(101)}`, 'admin');
    expect(long.status).toBe(400);
    await shot(page, 'users');
  });

  test('TC19 admin blocks a student: token and login stop working', async ({ request, page }) => {
    const before = (await api(request, 'GET', '/admin/stats', 'admin')).json.stats;
    const r = await api(request, 'POST', `/admin/users/${users.bad.id}/block`, 'admin', { reason: '  Posted fake items  ' });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ success: true, message: 'User blocked', result: { user_id: users.bad.id, blocked: true, reason: 'Posted fake items' } });

    const u = await api(request, 'GET', `/admin/users?keyword=${users.bad.email}`, 'admin');
    expect(u.json.users[0]).toMatchObject({ is_blocked: true, blocked_reason: 'Posted fake items' });
    const after = (await api(request, 'GET', '/admin/stats', 'admin')).json.stats;
    expect(after.users.blocked).toBe(before.users.blocked + 1);

    // The old token is refused straight away.
    const me = await api(request, 'GET', '/auth/me', 'bad');
    expect(me.status).toBe(403);
    expect(me.json.message).toBe('Your account has been blocked');
    const post = await api(request, 'POST', '/lost-items', 'bad', {
      title: 'Should not work', category_id: cat.Other, location_lost: 'Gym', date_lost: day(-1),
    });
    expect(post.status).toBe(403);
    // Logging in again is refused.
    const li = await login(request, users.bad.email);
    expect(li.status).toBe(403);
    expect(li.json.message).toBe('Your account has been blocked');
    // Wrong password still gives the normal message (no hint that the account exists).
    expect((await login(request, users.bad.email, 'WrongPass99')).status).toBe(401);

    const again = await api(request, 'POST', `/admin/users/${users.bad.id}/block`, 'admin', { reason: 'Again' });
    expect(again.status).toBe(409);
    expect(again.json.message).toBe('This user is already blocked');

    const logs = (await api(request, 'GET', '/admin/logs?limit=5', 'admin')).json.logs;
    expect(logs[0]).toMatchObject({ action: 'block_user', target_type: 'user', target_id: users.bad.id, details: 'Posted fake items' });
    await shot(page, 'block');
  });

  test('TC20 admin unblocks the student: login works again', async ({ request, page }) => {
    // Make sure the student is blocked (TC19 normally did this already).
    await api(request, 'POST', `/admin/users/${users.bad.id}/block`, 'admin', { reason: 'Posted fake items' });
    calls = [];
    const r = await api(request, 'POST', `/admin/users/${users.bad.id}/unblock`, 'admin');
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ success: true, message: 'User unblocked', result: { user_id: users.bad.id, blocked: false } });
    expect((await api(request, 'GET', '/auth/me', 'bad')).status).toBe(200);
    const li = await login(request, users.bad.email);
    expect(li.status).toBe(200);
    const u = await api(request, 'GET', `/admin/users?keyword=${users.bad.email}`, 'admin');
    expect(u.json.users[0]).toMatchObject({ is_blocked: false, blocked_reason: null });
    const again = await api(request, 'POST', `/admin/users/${users.bad.id}/unblock`, 'admin');
    expect(again.status).toBe(404);
    expect(again.json.message).toBe('This user is not blocked');
    const logs = (await api(request, 'GET', '/admin/logs?limit=5', 'admin')).json.logs;
    expect(logs[0]).toMatchObject({ action: 'unblock_user', target_id: users.bad.id, details: null });
    await shot(page, 'unblock');
  });

  test('TC21 block rules: reason needed, not yourself, user must exist', async ({ request, page }) => {
    for (const body of [{}, { reason: '' }, { reason: '  a ' }, { reason: 42 }]) {
      const r = await api(request, 'POST', `/admin/users/${users.ayse.id}/block`, 'admin', body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(r.json.message).toBe('Please give a reason for blocking (at least 3 characters)');
    }
    const long = await api(request, 'POST', `/admin/users/${users.ayse.id}/block`, 'admin', { reason: 'r'.repeat(256) });
    expect(long.status).toBe(400);
    expect(long.json.message).toBe('Reason must be at most 255 characters');
    const self = await api(request, 'POST', `/admin/users/${users.admin.id}/block`, 'admin', { reason: 'Testing self block' });
    expect(self.status).toBe(400);
    expect(self.json.message).toBe('You cannot block yourself');
    const missing = await api(request, 'POST', '/admin/users/99999999/block', 'admin', { reason: 'Does not exist' });
    expect(missing.status).toBe(404);
    expect(missing.json.message).toBe('User not found');
    const badId = await api(request, 'POST', '/admin/users/abc/block', 'admin', { reason: 'Bad id' });
    expect(badId.status).toBe(400);
    // Ayse was never blocked by any of these.
    const u = await api(request, 'GET', `/admin/users?keyword=${users.ayse.email}`, 'admin');
    expect(u.json.users[0].is_blocked).toBe(false);
    await shot(page, 'block-rules');
  });

  test('TC22 staff cannot block, and a blocked staff member loses access', async ({ request, page }) => {
    const r = await api(request, 'POST', `/admin/users/${users.ali.id}/block`, 'staff', { reason: 'Staff trying' });
    expect(r.status).toBe(403);
    // Admin blocks the staff account: staff can no longer see the dashboard.
    const b = await api(request, 'POST', `/admin/users/${users.staff.id}/block`, 'admin', { reason: 'Temporary test block' });
    expect(b.status).toBe(200);
    try {
      const s = await api(request, 'GET', '/admin/stats', 'staff');
      expect(s.status).toBe(403);
      expect(s.json.message).toBe('Your account has been blocked');
    } finally {
      const ub = await api(request, 'POST', `/admin/users/${users.staff.id}/unblock`, 'admin');
      expect(ub.status).toBe(200);
    }
    expect((await api(request, 'GET', '/admin/stats', 'staff')).status).toBe(200);
    await shot(page, 'staff-block');
  });

  // ---------- Admin log ----------

  test('TC23 admin log: newest first, with who did it, and limit', async ({ request, page }) => {
    const r = await api(request, 'GET', '/admin/logs', 'admin');
    expect(r.status).toBe(200);
    expect(r.json.count).toBe(r.json.logs.length);
    expect(r.json.logs.length).toBeLessThanOrEqual(50);
    const ids = r.json.logs.map((l: any) => l.id);
    expect([...ids].sort((a: number, b: number) => b - a)).toEqual(ids);
    for (const l of r.json.logs.slice(0, 10)) {
      expect(Object.keys(l).sort()).toEqual(['action', 'admin_id', 'admin_name', 'created_at', 'details', 'id', 'target_id', 'target_type']);
    }
    const actions = new Set(r.json.logs.map((l: any) => l.action));
    for (const a of ['close_item', 'edit_item', 'delete_item', 'block_user', 'unblock_user']) expect(actions).toContain(a);

    expect((await api(request, 'GET', '/admin/logs?limit=2', 'admin')).json.logs).toHaveLength(2);
    expect((await api(request, 'GET', '/admin/logs?limit=1', 'admin')).json.logs[0].id).toBe(ids[0]);
    const big = await api(request, 'GET', '/admin/logs?limit=100000', 'admin');
    expect(big.status).toBe(200);
    expect(big.json.logs.length).toBeLessThanOrEqual(200);
    for (const l of ['abc', '-5', '0']) {
      const x = await api(request, 'GET', `/admin/logs?limit=${l}`, 'admin');
      expect(x.status, `limit=${l}`).toBe(200);
      expect(x.json.logs.length).toBeGreaterThanOrEqual(1);
    }
    await shot(page, 'logs');
  });

  test('TC24 unknown admin routes give a JSON 404', async ({ request, page }) => {
    const r = await api(request, 'GET', '/admin/nothing-here', 'admin');
    expect(r.status).toBe(404);
    expect(r.json.success).toBe(false);
    const r2 = await api(request, 'PUT', '/admin/lost-items/1/status' as any, 'admin', { status: 'open' });
    expect(r2.status).toBe(404);
    await shot(page, 'unknown');
  });

  test('TC25 final dashboard counts match the lists', async ({ request, page }) => {
    const s = (await api(request, 'GET', '/admin/stats', 'staff')).json.stats;
    for (const [kind, statuses] of [['lost', ['open', 'found', 'closed']], ['found', ['unclaimed', 'claimed', 'returned']]] as const) {
      for (const st of statuses) {
        const list = await api(request, 'GET', `/admin/${kind}-items?status=${st}`, 'staff');
        const count = s[`${kind}_items`][`${st}_count`];
        if (count <= 200) expect(list.json.count, `${kind} ${st}`).toBe(count);
      }
    }
    const blocked = (await api(request, 'GET', '/admin/users', 'admin')).json.users.filter((u: any) => u.is_blocked).length;
    if (s.users.total <= 200) expect(blocked).toBe(s.users.blocked);
    await shot(page, 'final-stats');
  });
});
