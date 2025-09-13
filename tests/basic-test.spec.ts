import { test, expect } from '@playwright/test';

test('basic test - check if app loads', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Check if the page loads
  await expect(page).toHaveTitle(/BHL/);
  
  console.log('✅ Basic test passed - app loads successfully');
});
