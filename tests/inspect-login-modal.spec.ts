import { test, expect } from '@playwright/test';

test('inspect login modal structure', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Click the Login button
  await page.click('text=Login');
  
  // Wait for modal to appear
  await page.waitForTimeout(2000);
  
  // Take screenshot of the modal
  await page.screenshot({ path: 'login-modal.png', fullPage: true });
  
  // Look for modal content
  const modal = page.locator('[role="dialog"], .modal, .fixed');
  const modalCount = await modal.count();
  console.log('Found modals:', modalCount);
  
  // Look for login-specific elements
  const loginText = await page.locator('text=Login').count();
  const signInText = await page.locator('text=Sign In').count();
  const emailInputs = await page.locator('input[type="email"]').count();
  const passwordInputs = await page.locator('input[type="password"]').count();
  
  console.log('Login text elements:', loginText);
  console.log('Sign In text elements:', signInText);
  console.log('Email inputs:', emailInputs);
  console.log('Password inputs:', passwordInputs);
  
  // Get all buttons in the modal
  const buttons = await page.locator('button').all();
  console.log('All buttons on page:');
  
  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i];
    const text = await button.textContent();
    const type = await button.getAttribute('type');
    const className = await button.getAttribute('class');
    const isVisible = await button.isVisible();
    
    console.log(`Button ${i + 1}:`, { text: text?.trim(), type, isVisible, className });
  }
  
  // Look for forms
  const forms = await page.locator('form').all();
  console.log('Found forms:', forms.length);
  
  for (let i = 0; i < forms.length; i++) {
    const form = forms[i];
    const isVisible = await form.isVisible();
    const inputs = await form.locator('input').count();
    const buttons = await form.locator('button').count();
    
    console.log(`Form ${i + 1}:`, { isVisible, inputs, buttons });
    
    if (isVisible) {
      const formInputs = await form.locator('input').all();
      for (let j = 0; j < formInputs.length; j++) {
        const input = formInputs[j];
        const type = await input.getAttribute('type');
        const placeholder = await input.getAttribute('placeholder');
        const id = await input.getAttribute('id');
        
        console.log(`  Input ${j + 1}:`, { type, placeholder, id });
      }
      
      const formButtons = await form.locator('button').all();
      for (let j = 0; j < formButtons.length; j++) {
        const button = formButtons[j];
        const text = await button.textContent();
        const type = await button.getAttribute('type');
        
        console.log(`  Button ${j + 1}:`, { text: text?.trim(), type });
      }
    }
  }
});
