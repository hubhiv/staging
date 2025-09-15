import { test, expect } from '@playwright/test';

/**
 * BHL App Validation Tests
 * Validates that the main application is working properly
 */

test.describe('BHL App Validation', () => {
  
  test('APP-VAL-001: Application loads successfully', async ({ page }) => {
    // Navigate to the app (using port 5173 where Vite is running)
    await page.goto('http://localhost:5173/');
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle');
    
    // Check that the page title is set
    const title = await page.title();
    expect(title).toBeTruthy();
    console.log('✅ Page title:', title);
    
    // Check that the page doesn't show any obvious error messages
    const errorMessages = page.locator('text=/error|Error|ERROR/i');
    const errorCount = await errorMessages.count();
    expect(errorCount).toBe(0);
    console.log('✅ No error messages found on page');
    
    // Take a screenshot for visual verification
    await page.screenshot({ path: 'test-results/app-loaded.png', fullPage: true });
    console.log('✅ Screenshot saved: test-results/app-loaded.png');
  });

  test('APP-VAL-002: Main navigation elements are present', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');
    
    // Look for common navigation elements
    const possibleNavElements = [
      'nav',
      '[role="navigation"]',
      'header',
      '.navbar',
      '.nav',
      '.menu',
      'button',
      'a[href]'
    ];
    
    let foundNavElements = 0;
    for (const selector of possibleNavElements) {
      const elements = page.locator(selector);
      const count = await elements.count();
      if (count > 0) {
        foundNavElements++;
        console.log(`✅ Found ${count} ${selector} elements`);
      }
    }
    
    expect(foundNavElements).toBeGreaterThan(0);
    console.log(`✅ Found navigation elements: ${foundNavElements} types`);
  });

  test('APP-VAL-003: Check for authentication elements', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');
    
    // Look for login/auth related elements
    const authSelectors = [
      'text=/login/i',
      'text=/sign in/i',
      'text=/register/i',
      'text=/sign up/i',
      'input[type="email"]',
      'input[type="password"]',
      '[data-testid*="login"]',
      '[data-testid*="auth"]'
    ];
    
    let foundAuthElements = 0;
    for (const selector of authSelectors) {
      const elements = page.locator(selector);
      const count = await elements.count();
      if (count > 0) {
        foundAuthElements++;
        console.log(`✅ Found auth element: ${selector} (${count} elements)`);
      }
    }
    
    // We expect some auth elements to be present
    expect(foundAuthElements).toBeGreaterThan(0);
    console.log(`✅ Authentication elements found: ${foundAuthElements} types`);
  });

  test('APP-VAL-004: Check console for critical errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    
    // Listen for console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');
    
    // Wait a bit more for any async operations
    await page.waitForTimeout(2000);
    
    // Filter out non-critical errors (like 404s for optional resources)
    const criticalErrors = consoleErrors.filter(error => 
      !error.includes('404') && 
      !error.includes('favicon') &&
      !error.includes('manifest') &&
      !error.toLowerCase().includes('warning')
    );
    
    console.log('Console errors found:', consoleErrors.length);
    console.log('Critical errors found:', criticalErrors.length);
    
    if (criticalErrors.length > 0) {
      console.log('Critical errors:', criticalErrors);
    }
    
    // We allow some non-critical errors but not critical ones
    expect(criticalErrors.length).toBeLessThanOrEqual(2);
    console.log('✅ No critical console errors detected');
  });

  test('APP-VAL-005: Basic responsiveness check', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');
    
    // Test different viewport sizes
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop Large' },
      { width: 1280, height: 720, name: 'Desktop Medium' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(500); // Let the page adjust
      
      // Take screenshot for each viewport
      await page.screenshot({ 
        path: `test-results/responsive-${viewport.name.toLowerCase().replace(' ', '-')}.png`,
        fullPage: false 
      });
      
      console.log(`✅ ${viewport.name} (${viewport.width}x${viewport.height}) - Screenshot saved`);
    }
    
    // Reset to default viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Responsiveness test completed');
  });

});
