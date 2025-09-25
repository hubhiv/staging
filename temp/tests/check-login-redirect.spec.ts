import { test, expect } from '@playwright/test';

const TEST_CREDENTIALS = {
  email: 'Javierc9@gmail.com',
  password: 'Snapple#1'
};

test('check where login redirects to', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Click Login button
  await page.click('text=Login');
  
  // Fill login form
  await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
  await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);
  
  await page.waitForSelector('input#password', { timeout: 10000 });
  await page.fill('input#password', TEST_CREDENTIALS.password);
  
  // Click login button
  await page.click('button:has-text("Log in")');
  
  // Wait for any navigation
  await page.waitForTimeout(5000);
  
  // Check current URL
  console.log('Current URL after login:', page.url());
  
  // Check page title
  const title = await page.title();
  console.log('Page title after login:', title);
  
  // Look for navigation elements
  const navElements = await page.locator('nav, [role="navigation"], a').all();
  console.log('Found navigation elements:', navElements.length);
  
  for (let i = 0; i < Math.min(navElements.length, 10); i++) {
    const element = navElements[i];
    const text = await element.textContent();
    const href = await element.getAttribute('href');
    const isVisible = await element.isVisible();
    
    if (isVisible && text && text.trim()) {
      console.log(`Nav element ${i + 1}:`, { text: text.trim(), href });
    }
  }
  
  // Look for "My Home" link specifically
  const myHomeLink = page.locator('text=My Home');
  const myHomeLinkExists = await myHomeLink.count() > 0;
  const myHomeLinkVisible = myHomeLinkExists ? await myHomeLink.isVisible() : false;
  
  console.log('My Home link exists:', myHomeLinkExists);
  console.log('My Home link visible:', myHomeLinkVisible);
  
  // Take screenshot
  await page.screenshot({ path: 'after-login.png', fullPage: true });
});
