import { test, expect } from '@playwright/test';

test('inspect login page structure', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Wait for page to load
  await page.waitForTimeout(3000);
  
  // Take a screenshot to see what's on the page
  await page.screenshot({ path: 'login-page.png', fullPage: true });
  
  // Get page title
  const title = await page.title();
  console.log('Page title:', title);
  
  // Get page URL
  console.log('Current URL:', page.url());
  
  // Look for any input fields
  const inputs = await page.locator('input').all();
  console.log('Found inputs:', inputs.length);
  
  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    const type = await input.getAttribute('type');
    const placeholder = await input.getAttribute('placeholder');
    const name = await input.getAttribute('name');
    const id = await input.getAttribute('id');
    
    console.log(`Input ${i + 1}:`, { type, placeholder, name, id });
  }
  
  // Look for buttons
  const buttons = await page.locator('button').all();
  console.log('Found buttons:', buttons.length);
  
  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i];
    const text = await button.textContent();
    const type = await button.getAttribute('type');
    
    console.log(`Button ${i + 1}:`, { text, type });
  }
  
  // Get page content
  const bodyText = await page.locator('body').textContent();
  console.log('Page contains login-related text:', bodyText?.includes('login') || bodyText?.includes('Login'));
  console.log('Page contains email-related text:', bodyText?.includes('email') || bodyText?.includes('Email'));
  console.log('Page contains password-related text:', bodyText?.includes('password') || bodyText?.includes('Password'));
});
