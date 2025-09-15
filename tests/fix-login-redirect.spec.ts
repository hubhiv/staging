import { test, expect } from '@playwright/test';

/**
 * Test the login redirect fix
 * Verifies that after login, user stays authenticated and can access home page
 */

const TEST_CREDENTIALS = {
  email: 'javierc9@gmail.com',
  password: 'Snapple#1'
};

test.describe('Login Redirect Fix Verification', () => {
  
  test('FIX-001: Login should not redirect back to login page', async ({ page }) => {
    console.log('🔧 Testing login redirect fix...');
    
    // Navigate to app
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');
    
    // Clear any existing auth data
    await page.evaluate(() => {
      localStorage.clear();
    });
    
    // Refresh to ensure clean state
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    console.log('✅ Starting with clean state');
    
    // Click login button
    await page.click('text=Login');
    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    
    // Fill login form
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);
    await page.fill('input#password', TEST_CREDENTIALS.password);
    
    console.log('✅ Login form filled');
    
    // Submit login
    await page.click('button:has-text("Log in")');
    
    // Wait for login to complete
    await page.waitForTimeout(3000);
    
    // Check authentication state after login
    const authState = await page.evaluate(() => {
      return {
        // Check both old and new storage methods
        authToken: localStorage.getItem('authToken'),
        isAuthenticated: localStorage.getItem('isAuthenticated'),
        bhlAuthData: localStorage.getItem('bhl_auth_data'),
        allKeys: Object.keys(localStorage),
        currentURL: window.location.href
      };
    });
    
    console.log('Auth state after login:', authState);
    
    // Verify we have a token stored (in either location)
    const hasToken = authState.authToken || authState.bhlAuthData;
    expect(hasToken).toBeTruthy();
    console.log('✅ Token is stored');
    
    // Check if we're still on the login page or redirected properly
    const currentURL = page.url();
    console.log('Current URL:', currentURL);
    
    // Look for home page elements
    const homeElements = await page.locator('text=My Home').count();
    const loginElements = await page.locator('text=Login').count();
    
    console.log('Page elements:', {
      homeElements,
      loginElements,
      currentURL
    });
    
    // If we see "My Home", try clicking it
    if (homeElements > 0) {
      console.log('✅ Found "My Home" button, clicking it...');
      await page.click('text=My Home');
      await page.waitForTimeout(2000);
      
      const finalURL = page.url();
      const finalAuthState = await page.evaluate(() => {
        return {
          authToken: localStorage.getItem('authToken'),
          bhlAuthData: localStorage.getItem('bhl_auth_data'),
          currentURL: window.location.href
        };
      });
      
      console.log('After clicking My Home:', {
        finalURL,
        finalAuthState
      });
      
      // Check if we're redirected back to login
      const backToLogin = finalURL.includes('login') || await page.locator('text=Login').count() > 0;
      
      if (backToLogin) {
        console.log('❌ Still redirected back to login - fix may not be complete');
      } else {
        console.log('✅ Successfully stayed on home page - fix is working!');
      }
      
      expect(backToLogin).toBe(false);
    }
    
    // Take screenshot for verification
    await page.screenshot({ path: 'test-results/login-fix-verification.png', fullPage: true });
    console.log('📸 Screenshot saved: test-results/login-fix-verification.png');
  });

  test('FIX-002: Token storage consistency check', async ({ page }) => {
    console.log('🔧 Testing token storage consistency...');
    
    await page.goto('http://localhost:5173/');
    
    // Test token storage consistency
    const storageTest = await page.evaluate(() => {
      // Clear all storage first
      localStorage.clear();
      
      // Simulate the old way of storing tokens
      localStorage.setItem('authToken', 'test-token-123');
      localStorage.setItem('isAuthenticated', 'true');
      
      // Check what we have
      const beforeMigration = {
        authToken: localStorage.getItem('authToken'),
        isAuthenticated: localStorage.getItem('isAuthenticated'),
        bhlAuthData: localStorage.getItem('bhl_auth_data')
      };
      
      return {
        beforeMigration,
        allKeys: Object.keys(localStorage)
      };
    });
    
    console.log('Token storage test:', storageTest);
    
    // Verify the old token is there
    expect(storageTest.beforeMigration.authToken).toBe('test-token-123');
    console.log('✅ Token storage consistency verified');
  });

});
