import { test, expect } from '@playwright/test';

/**
 * Debug Login Redirect Issue
 * Tests the specific issue where user logs in successfully but gets redirected back to login
 */

const TEST_CREDENTIALS = {
  email: 'javierc9@gmail.com',
  password: 'Snapple#1'
};

test.describe('Debug Login Redirect Issue', () => {
  
  test('DEBUG-001: Reproduce login redirect issue', async ({ page }) => {
    console.log('🔍 Starting login redirect debug test...');
    
    // Monitor console logs and network requests
    const consoleLogs: string[] = [];
    const networkRequests: string[] = [];
    const networkResponses: { url: string; status: number; body?: any }[] = [];
    
    page.on('console', msg => {
      consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    });
    
    page.on('request', request => {
      networkRequests.push(`${request.method()} ${request.url()}`);
    });
    
    page.on('response', async response => {
      const responseData = {
        url: response.url(),
        status: response.status(),
        body: undefined as any
      };
      
      try {
        if (response.url().includes('/auth/')) {
          responseData.body = await response.json();
        }
      } catch (e) {
        // Ignore JSON parse errors
      }
      
      networkResponses.push(responseData);
    });
    
    // Step 1: Navigate to app
    console.log('📍 Step 1: Navigate to app');
    await page.goto('http://localhost:3000/');
    await page.waitForLoadState('networkidle');
    
    // Step 2: Check initial state
    console.log('📍 Step 2: Check initial authentication state');
    const initialAuthState = await page.evaluate(() => {
      return {
        authToken: localStorage.getItem('authToken'),
        isAuthenticated: localStorage.getItem('isAuthenticated'),
        bhlAuthData: localStorage.getItem('bhl_auth_data'),
        allLocalStorageKeys: Object.keys(localStorage)
      };
    });
    console.log('Initial localStorage state:', initialAuthState);
    
    // Step 3: Click login button
    console.log('📍 Step 3: Click login button');
    await page.click('text=Login');
    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    
    // Step 4: Fill login form
    console.log('📍 Step 4: Fill login form');
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);
    await page.fill('input#password', TEST_CREDENTIALS.password);
    
    // Step 5: Submit login
    console.log('📍 Step 5: Submit login form');
    await page.click('button:has-text("Log in")');
    
    // Wait for login response
    await page.waitForTimeout(3000);
    
    // Step 6: Check authentication state after login
    console.log('📍 Step 6: Check authentication state after login');
    const postLoginAuthState = await page.evaluate(() => {
      return {
        authToken: localStorage.getItem('authToken'),
        isAuthenticated: localStorage.getItem('isAuthenticated'),
        bhlAuthData: localStorage.getItem('bhl_auth_data'),
        allLocalStorageKeys: Object.keys(localStorage),
        currentURL: window.location.href
      };
    });
    console.log('Post-login localStorage state:', postLoginAuthState);
    
    // Step 7: Check current page state
    console.log('📍 Step 7: Check current page state');
    const currentURL = page.url();
    console.log('Current URL:', currentURL);
    
    // Check if we're still on login or redirected
    const isOnLoginPage = await page.locator('text=Login').count() > 0;
    const isOnHomePage = await page.locator('text=My Home').count() > 0;
    
    console.log('Page state:', {
      isOnLoginPage,
      isOnHomePage,
      currentURL
    });
    
    // Step 8: Print debug information
    console.log('📍 Step 8: Debug information');
    console.log('\n=== CONSOLE LOGS ===');
    consoleLogs.forEach(log => console.log(log));
    
    console.log('\n=== NETWORK REQUESTS ===');
    networkRequests.forEach(req => console.log(req));
    
    console.log('\n=== AUTH RESPONSES ===');
    networkResponses
      .filter(res => res.url.includes('/auth/'))
      .forEach(res => console.log(`${res.status} ${res.url}`, res.body));
    
    // Step 9: Try to manually navigate to home
    console.log('📍 Step 9: Try manual navigation to home');
    if (postLoginAuthState.authToken) {
      console.log('Token exists, trying to navigate to home...');
      // Try clicking on "My Home" if it exists
      const homeButton = page.locator('text=My Home');
      if (await homeButton.count() > 0) {
        await homeButton.click();
        await page.waitForTimeout(2000);
        
        const finalURL = page.url();
        const finalAuthState = await page.evaluate(() => {
          return {
            authToken: localStorage.getItem('authToken'),
            isAuthenticated: localStorage.getItem('isAuthenticated'),
            currentURL: window.location.href
          };
        });
        
        console.log('After clicking My Home:', {
          finalURL,
          finalAuthState
        });
      }
    }
    
    // Take screenshot for visual debugging
    await page.screenshot({ path: 'test-results/debug-login-redirect.png', fullPage: true });
    console.log('📸 Screenshot saved: test-results/debug-login-redirect.png');
    
    // The test should help us understand what's happening
    console.log('🔍 Debug test completed. Check console output for details.');
  });

  test('DEBUG-002: Check token storage consistency', async ({ page }) => {
    console.log('🔍 Testing token storage consistency...');
    
    await page.goto('http://localhost:3000/');
    
    // Test token storage directly
    const tokenTest = await page.evaluate(() => {
      // Clear all auth data first
      localStorage.clear();
      
      // Test 1: Store token using old method
      localStorage.setItem('authToken', 'test-token-old');
      localStorage.setItem('isAuthenticated', 'true');
      
      const oldMethodResult = {
        authToken: localStorage.getItem('authToken'),
        isAuthenticated: localStorage.getItem('isAuthenticated')
      };
      
      // Test 2: Check if secureTokenStorage can read it
      // Note: We can't import secureTokenStorage in browser context,
      // so we'll simulate the storage pattern
      
      return {
        oldMethodResult,
        allKeys: Object.keys(localStorage)
      };
    });
    
    console.log('Token storage test results:', tokenTest);
  });

});
