import { test, expect, APIRequestContext } from '@playwright/test';

// SCRUM-24: Found Items Backend API testing
// Backend-ku waa inuu ku shaqaynayaa http://localhost:5001/api (npm run dev).
// Haddii port kale yahay: API_URL=http://localhost:5000/api npx playwright test tests/found-items.spec.ts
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

test.describe('SCRUM-24 Found Items Backend API Testing', () => {
  test.describe.configure({ mode: 'serial' });

  let token = '';
  let otherToken = '';
  let categoryId = 0;
  let categoryName = '';
  let createdId = 0;

  const validItem = () => ({
    title: 'Blue Backpack',
    category_id: categoryId,
    description: 'Blue backpack with a laptop charger inside',
    location_found: 'Cafeteria, 1st floor',
    date_found: day(-1),
    time_found: '10:15',
    current_location: 'Security office',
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

  test('TC03 - Report found item without login is rejected (401)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, { data: validItem() });
    expect(res.status()).toBe(401);
    expect((await res.json()).message).toBe('Please log in first');
  });

  test('TC04 - Report found item with fake token is rejected (401)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth('fake.token.value'),
      data: validItem(),
    });
    expect(res.status()).toBe(401);
  });

  test('TC05 - Report found item with valid data (201)', async ({ request }) => {
    const item = validItem();
    const res = await request.post(`${API}/found-items`, { headers: auth(token), data: item });
    expect(res.status(), await res.text()).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.message).toBe('Found item reported');
    expect(body.item.id).toBeGreaterThan(0);
    expect(body.item.title).toBe(item.title);
    expect(body.item.category_id).toBe(categoryId);
    expect(body.item.category).toBe(categoryName);
    expect(body.item.location_found).toBe(item.location_found);
    expect(body.item.current_location).toBe('Security office');
    expect(body.item.date_found).toContain(`${item.date_found} 10:15`);
    expect(body.item.status).toBeTruthy();
    createdId = body.item.id;
  });

  test('TC06 - Found item without time and current location is saved (201)', async ({ request }) => {
    const { time_found, current_location, ...item } = validItem();
    const res = await request.post(`${API}/found-items`, { headers: auth(token), data: item });
    expect(res.status(), await res.text()).toBe(201);
    const body = await res.json();
    expect(body.item.date_found).toContain(`${item.date_found} 00:00`);
    expect(body.item.current_location).toBeNull();
  });

  test('TC07 - Empty form is rejected with all errors (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, { headers: auth(token), data: {} });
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

  test('TC08 - Item name too short is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), title: 'A' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Item name must be between 2 and 100 characters');
  });

  test('TC09 - Category that does not exist is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), category_id: 999999 },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please choose a valid category');
  });

  test('TC10 - Category must be a number, not true/false (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), category_id: true },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please choose a category');
  });

  test('TC11 - Lost-item field names are not accepted for a found item (400)', async ({ request }) => {
    const { location_found, ...rest } = validItem();
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...rest, location_lost: location_found },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Location must be between 2 and 150 characters');
  });

  test('TC12 - Current location longer than 150 characters is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), current_location: 'x'.repeat(151) },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Current location must be at most 150 characters');
  });

  test('TC13 - Future date is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), date_found: day(2) },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('The date cannot be in the future');
  });

  test('TC14 - Impossible date (Feb 30) is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), date_found: '2026-02-30' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please enter a valid date (YYYY-MM-DD)');
  });

  test('TC15 - Invalid time (25:00) is rejected (400)', async ({ request }) => {
    const res = await request.post(`${API}/found-items`, {
      headers: auth(token),
      data: { ...validItem(), time_found: '25:00' },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Please enter a valid time (HH:MM)');
  });

  test('TC16 - "My found items" shows the item I reported', async ({ request }) => {
    const res = await request.get(`${API}/found-items/mine`, { headers: auth(token) });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).items.map((i: { id: number }) => i.id);
    expect(ids).toContain(createdId);
  });

  test('TC17 - Another student does not see my found items', async ({ request }) => {
    const res = await request.get(`${API}/found-items/mine`, { headers: auth(otherToken) });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).items.map((i: { id: number }) => i.id);
    expect(ids).not.toContain(createdId);
  });

  test('TC18 - "My found items" without login is rejected (401)', async ({ request }) => {
    const res = await request.get(`${API}/found-items/mine`);
    expect(res.status()).toBe(401);
  });

  test('TC19 - Get one found item by id (200)', async ({ request }) => {
    const res = await request.get(`${API}/found-items/${createdId}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.item.id).toBe(createdId);
    expect(body.item.title).toBe('Blue Backpack');
    expect(body.item).not.toHaveProperty('user_id');
  });

  test('TC20 - Found item that does not exist returns 404', async ({ request }) => {
    const res = await request.get(`${API}/found-items/999999999`);
    expect(res.status()).toBe(404);
    expect((await res.json()).message).toBe('Found item not found');
  });

  test('TC21 - Invalid item id (abc) returns 400', async ({ request }) => {
    const res = await request.get(`${API}/found-items/abc`);
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Invalid item id');
  });

  test('TC22 - Very large item id returns 400, not a server error', async ({ request }) => {
    const res = await request.get(`${API}/found-items/99999999999999999999`);
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('Invalid item id');
  });
});
