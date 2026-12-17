import { test, expect } from '@playwright/test';
import path from 'path';
import os from 'os';
import fs from 'fs';

// Folder-ka frontend-ka (zip-ka la furay). Haddii meel kale ku jiro, beddel jidkan.
const FRONTEND_DIR = process.env.FRONTEND_DIR
  || path.join(os.homedir(), 'Downloads', 'scrum23-found-item-frontend');
const FORM_URL = 'file://' + path.join(FRONTEND_DIR, 'found-item.html');
const SEARCH_URL = 'file://' + path.join(FRONTEND_DIR, 'found-items.html');
const API = 'http://localhost:5001/api';

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

// Buuxi foomka xog sax ah
async function fillValidForm(page) {
  await page.fill('#itemName', 'Black wallet');
  await page.selectOption('#category', 'Documents');
  await page.fill('#description', 'Black leather wallet');
  await page.fill('#dateFound', today);
  await page.fill('#location', 'Library, 2nd floor');
  await page.fill('#fullName', 'Test Student');
  await page.fill('#email', 'test@ostimteknik.edu.tr');
  await page.check('#agreement');
}

test.describe('Smart Campus Found Item Testing', () => {

  test.beforeEach(async ({ page }) => {
    // Backend-ka waxaan ku bedelnay mock si testku u shaqeeyo xitaa haddii SCRUM-25 aan la dhammeyn
    await page.route(`${API}/found-items`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201, contentType: 'application/json',
          body: JSON.stringify({ success: true, message: 'Found item reported successfully' }),
        });
      } else {
        await route.fulfill({
          status: 200, contentType: 'application/json',
          body: JSON.stringify({ success: true, items: [
            { item_name: 'Black wallet', category: 'Documents', location: 'Library', date_found: today, description: 'Leather' },
            { item_name: 'iPhone 13', category: 'Electronics', location: 'Cafeteria', date_found: today, description: 'Blue case' },
            { item_name: 'Car keys', category: 'Keys', location: 'Parking B', date_found: today, description: 'Toyota' },
          ] }),
        });
      }
    });
  });

  test('TC01 - Found item page opens', async ({ page }) => {
    expect(fs.existsSync(path.join(FRONTEND_DIR, 'found-item.html'))).toBeTruthy();
    await page.goto(FORM_URL);
    await expect(page).toHaveTitle(/Found Item/);
    await expect(page.locator('#foundItemForm')).toBeVisible();
  });

  test('TC02 - Required fields are visible', async ({ page }) => {
    await page.goto(FORM_URL);
    for (const id of ['#itemName', '#category', '#dateFound', '#location', '#fullName', '#photo']) {
      await expect(page.locator(id)).toBeVisible();
    }
  });

  test('TC03 - Empty form is rejected', async ({ page }) => {
    await page.goto(FORM_URL);
    await page.click('#submitButton');
    const msg = page.locator('#formMessage');
    await expect(msg).toHaveClass(/error/);
    await expect(msg).toContainText('Item name is required.');
    await expect(msg).toContainText('Found location is required.');
  });

  test('TC04 - Future date is rejected', async ({ page }) => {
    await page.goto(FORM_URL);
    await fillValidForm(page);
    await page.fill('#dateFound', tomorrow);
    await page.click('#submitButton');
    await expect(page.locator('#formMessage')).toContainText('Date found cannot be in the future.');
  });

  test('TC05 - Phone or email is required', async ({ page }) => {
    await page.goto(FORM_URL);
    await fillValidForm(page);
    await page.fill('#email', '');
    await page.click('#submitButton');
    await expect(page.locator('#formMessage')).toContainText('Please enter a phone number or email address.');
  });

  test('TC06 - Invalid email is rejected', async ({ page }) => {
    await page.goto(FORM_URL);
    await fillValidForm(page);
    await page.fill('#email', 'abc');
    await page.click('#submitButton');
    await expect(page.locator('#formMessage')).toContainText('Please enter a valid email address.');
  });

  test('TC07 - Photo preview appears', async ({ page }) => {
    await page.goto(FORM_URL);
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    await page.setInputFiles('#photo', { name: 'wallet.png', mimeType: 'image/png', buffer: png });
    await expect(page.locator('#photoPreview')).toBeVisible();
  });

  test('TC08 - Valid form is submitted', async ({ page }) => {
    await page.goto(FORM_URL);
    await fillValidForm(page);
    const [request] = await Promise.all([
      page.waitForRequest((r) => r.url() === `${API}/found-items` && r.method() === 'POST'),
      page.click('#submitButton'),
    ]);
    expect(request.postData()).toContain('Black wallet');
    const msg = page.locator('#formMessage');
    await expect(msg).toHaveClass(/success/);
    await expect(msg).toContainText('Found item reported successfully');
    await expect(page.locator('#itemName')).toHaveValue('');
  });

  test('TC09 - Search page lists found items', async ({ page }) => {
    await page.goto(SEARCH_URL);
    await expect(page.locator('.item-card')).toHaveCount(3);
    await expect(page.locator('#resultCount')).toHaveText('3 item(s) found');
  });

  test('TC10 - Search by keyword and category', async ({ page }) => {
    await page.goto(SEARCH_URL);
    await page.fill('#keyword', 'wallet');
    await page.click('#searchButton');
    await expect(page.locator('.item-card')).toHaveCount(1);
    await page.click('#resetButton');
    await expect(page.locator('.item-card')).toHaveCount(3);
    await page.selectOption('#categoryFilter', 'Electronics');
    await page.click('#searchButton');
    await expect(page.locator('.item-card h4')).toHaveText(['iPhone 13']);
  });
});
