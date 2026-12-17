import { test, expect } from '@playwright/test';
import path from 'path';
import os from 'os';
import fs from 'fs';

// SCRUM-27: Search and Filter page testing
// Folder-ka search page-ka. Haddii meel kale ku jiro, beddel jidkan ama isticmaal SEARCH_DIR.
const SEARCH_DIR = process.env.SEARCH_DIR
  || path.join(os.homedir(), 'Downloads', 'scrum27');
const SEARCH_URL = 'file://' + path.join(SEARCH_DIR, 'search.html');

test.describe('SCRUM-27 Search and Filter Testing', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(SEARCH_URL);
  });

  test('TC01 - Search page opens', async ({ page }) => {
    expect(fs.existsSync(path.join(SEARCH_DIR, 'search.html'))).toBeTruthy();
    await expect(page).toHaveTitle(/Search Items/);
    await expect(page.locator('h3', { hasText: 'Find an Item' })).toBeVisible();
  });

  test('TC02 - Search fields and buttons are visible', async ({ page }) => {
    for (const id of ['#searchInput', '#categoryFilter', '#typeFilter', '#searchButton', '#resetButton']) {
      await expect(page.locator(id)).toBeVisible();
    }
  });

  test('TC03 - All items are shown when page opens', async ({ page }) => {
    await expect(page.locator('.item-card')).toHaveCount(5);
  });

  test('TC04 - Search by item name', async ({ page }) => {
    await page.fill('#searchInput', 'wallet');
    await page.click('#searchButton');
    await expect(page.locator('.item-card')).toHaveCount(1);
    await expect(page.locator('.item-card h4')).toHaveText('Black Wallet');
  });

  test('TC05 - Search is not case sensitive', async ({ page }) => {
    await page.fill('#searchInput', 'SAMSUNG');
    await expect(page.locator('.item-card h4')).toHaveText(['Samsung Phone']);
  });

  test('TC06 - Filter by category', async ({ page }) => {
    await page.selectOption('#categoryFilter', 'Keys');
    await expect(page.locator('.item-card h4')).toHaveText(['Silver Keys']);
  });

  test('TC07 - Filter by type (Found items only)', async ({ page }) => {
    await page.selectOption('#typeFilter', 'Found');
    await expect(page.locator('.item-card h4')).toHaveText(['Samsung Phone', 'Blue Backpack']);
  });

  test('TC08 - Filter by type (Lost items only)', async ({ page }) => {
    await page.selectOption('#typeFilter', 'Lost');
    await expect(page.locator('.item-card')).toHaveCount(3);
  });

  test('TC09 - Name + category + type together', async ({ page }) => {
    await page.fill('#searchInput', 'card');
    await page.selectOption('#categoryFilter', 'Documents');
    await page.selectOption('#typeFilter', 'Lost');
    await expect(page.locator('.item-card h4')).toHaveText(['Student ID Card']);
  });

  test('TC10 - No results message', async ({ page }) => {
    await page.fill('#searchInput', 'laptop');
    await page.click('#searchButton');
    await expect(page.locator('.item-card')).toHaveCount(0);
    await expect(page.locator('#resultsContainer')).toContainText('No matching items found.');
  });

  test('TC11 - Reset button clears filters', async ({ page }) => {
    await page.fill('#searchInput', 'keys');
    await page.selectOption('#categoryFilter', 'Keys');
    await page.selectOption('#typeFilter', 'Lost');
    await page.click('#resetButton');
    await expect(page.locator('#searchInput')).toHaveValue('');
    await expect(page.locator('#categoryFilter')).toHaveValue('all');
    await expect(page.locator('#typeFilter')).toHaveValue('all');
    await expect(page.locator('.item-card')).toHaveCount(5);
  });

  test('TC12 - Item card shows category, type and location', async ({ page }) => {
    const card = page.locator('.item-card').first();
    await expect(card).toContainText('Category: Other');
    await expect(card).toContainText('Type: Lost');
    await expect(card).toContainText('Location: University Library');
  });
});
