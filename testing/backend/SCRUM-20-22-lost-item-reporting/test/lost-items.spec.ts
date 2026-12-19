import { test, expect, APIRequestContext } from '@playwright/test';

// SCRUM-20: Lost Items Backend API testing
// Backend-ku waa inuu ku shaqaynayaa http://localhost:5001/api (npm run dev).
// Haddii port kale yahay: API_URL=http://localhost:5000/api npx playwright test tests/lost-items.spec.ts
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

// Arday cusub ayaa la diiwaangeliyaa run kasta (email 9 lambar, random).
async function newStudent(request: APIRequestContext): Promise<string> {
  const studentNo = String(Math.floor(100000000 + Math.random() * 900000000));
  const res = await request.post(`${API}/auth/register`, {
    data: {
      full_name: 'Playwright Tester',
      email: `${studentNo}@${EMAIL_DOMAIN}`,
      password: 'Password123',
    },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()).token;
}

test.describe('SCRUM-20 Lost Items Backend API Testing', () => {
  test.describe.configure({ mode: 'serial' });

  let token = '';
  let otherToken = '';
  let categoryId = 0;
  let categoryName = '';
  let createdId = 0;

  const validItem = () => ({
    title: 'Black Wallet',
    category_id: categoryId,
    description: 'Leather wallet with student card inside',
    location_lost: 'University Library',
    date_lost: day(-1),
    time_lost: '14:30',
  });

  test.beforeAll(async ({ request }) => {
    token = await newStudent(request);
    otherToken = await newStudent(request);
  });

  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

  test('TC01 - API is running (health check)', async ({ request }) => {
    const res = await request.get(`${API}/health`);
    expect(res.status()).toBe(200);
    expect((await res.json()).success).toBe(true);
  });

  test('TC02 - Categories list is returned', async ({ request }) => {
    const res = await request.get(`${API}/categories`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.categories.length).toBeGreaterThan(0);
    categoryId = body.categories[0].id;
    categoryName = body.categories[0].name;
  });

  test('TC03 - Report lost item without login is rejected (401)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, { data: validItem() });
    expect(res.status()).toBe(401);
    expect((await res.json()).message).toBe('Please log in first');
  });

  test('TC04 - Report lost item with fake token is rejected (401)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth('fake.token.value'),
      data: validItem(),
    });
    expect(res.status()).toBe(401);
  });

  test('TC05 - Report lost item with valid data (201)', async ({ request }) => {
    const item = validItem();
    const res = await request.post(`${API}/lost-items`, { headers: auth(token), data: item });
    expect(res.status(), await res.text()).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.message).toBe('Lost item reported');
    expect(body.item.id).toBeGreaterThan(0);
    expect(body.item.title).toBe(item.title);
    expect(body.item.category_id).toBe(categoryId);
    expect(body.item.category).toBe(categoryName);
    expect(body.item.location_lost).toBe(item.location_lost);
    expect(body.item.date_lost).toContain(`${item.date_lost} 14:30`);
    expect(body.item.status).toBeTruthy();
    createdId = body.item.id;
  });

  test('TC06 - Empty form is rejected with all errors (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, { headers: auth(token), data: {} });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.errors).toEqual(expect.arrayContaining([
      'Item name must be between 2 and 100 characters',
      'Please choose a category',
      'Location must be between 2 and 150 characters',
      'Please enter a valid date (YYYY-MM-DD)',
    ]));
  });

  test('TC07 - Item name too short is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), title: 'A' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Item name must be between 2 and 100 characters');
  });

  test('TC08 - Category that does not exist is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), category_id: 999999 },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please choose a valid category');
  });

  test('TC09 - Category must be a number, not true/false (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), category_id: true },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please choose a category');
  });

  test('TC10 - Future date is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), date_lost: day(2) },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('The date cannot be in the future');
  });

  test('TC11 - Impossible date (Feb 30) is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), date_lost: '2026-02-30' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please enter a valid date (YYYY-MM-DD)');
  });

  test('TC12 - Invalid time (25:00) is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/lost-items`, {
      headers: auth(token),
      data: { ...validItem(), time_lost: '25:00' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please enter a valid time (HH:MM)');
  });

  test('TC13 - "My lost items" shows the item I reported', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/mine`, { headers: auth(token) });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).items.map((i: { id: number }) => i.id);
    expect(ids).toContain(createdId);
  });

  test('TC14 - Another student does not see my lost items', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/mine`, { headers: auth(otherToken) });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).items.map((i: { id: number }) => i.id);
    expect(ids).not.toContain(createdId);
  });

  test('TC15 - "My lost items" without login is rejected (401)', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/mine`);
    expect(res.status()).toBe(401);
  });

  test('TC16 - Get one lost item by id (200)', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/${createdId}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.item.id).toBe(createdId);
    expect(body.item.title).toBe('Black Wallet');
    expect(body.item).not.toHaveProperty('user_id');
  });

  test('TC17 - Lost item that does not exist returns 404', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/999999999`);
    expect(res.status()).toBe(404);
    expect((await res.json()).message).toBe('Lost item not found');
  });

  test('TC18 - Invalid item id (abc) returns 400', async ({ request }) => {
    const res = await request.get(`${API}/lost-items/abc`);
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Invalid item id');
  });
});
