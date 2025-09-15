import { test, expect } from '@playwright/test';

/**
 * Debug Token Validation Test
 * Tests if the token we get from login is actually valid
 */

const TEST_CREDENTIALS = {
  email: 'javierc9@gmail.com',
  password: 'Snapple#1'
};

test.describe('Debug Token Validation', () => {
  
  test('TOKEN-001: Validate token after login', async ({ page }) => {
    console.log('🔍 Testing token validation...');
    
    // Monitor network requests
    const networkRequests: any[] = [];
    const networkResponses: any[] = [];
    
    page.on('request', request => {
      if (request.url().includes('xano.io')) {
        networkRequests.push({
          method: request.method(),
          url: request.url(),
          headers: request.headers()
        });
      }
    });
    
    page.on('response', async response => {
      if (response.url().includes('xano.io')) {
        let body;
        try {
          body = await response.json();
        } catch (e) {
          body = await response.text();
        }
        
        networkResponses.push({
          status: response.status(),
          url: response.url(),
          body: body
        });
      }
    });
    
    // Navigate and login
    await page.goto('http://localhost:5173/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    console.log('✅ Clean state established');
    
    // Login
    await page.click('text=Login');
    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);
    await page.fill('input#password', TEST_CREDENTIALS.password);
    await page.click('button:has-text("Log in")');
    
    // Wait for login to complete
    await page.waitForTimeout(5000);
    
    console.log('✅ Login completed');
    
    // Check what network requests were made during login
    console.log('\n=== LOGIN NETWORK REQUESTS ===');
    networkRequests.forEach((req, i) => {
      console.log(`${i + 1}. ${req.method} ${req.url}`);
      if (req.headers.authorization) {
        console.log(`   Auth: ${req.headers.authorization.substring(0, 50)}...`);
      }
    });
    
    console.log('\n=== LOGIN NETWORK RESPONSES ===');
    networkResponses.forEach((res, i) => {
      console.log(`${i + 1}. ${res.status} ${res.url}`);
      console.log(`   Body:`, res.body);
    });
    
    // Get the stored token
    const tokenInfo = await page.evaluate(() => {
      const secureData = localStorage.getItem('bhl_auth_data');
      const isAuth = localStorage.getItem('isAuthenticated');
      
      return {
        hasSecureData: !!secureData,
        secureDataLength: secureData ? secureData.length : 0,
        isAuthenticated: isAuth,
        allKeys: Object.keys(localStorage)
      };
    });
    
    console.log('\n=== TOKEN INFO ===');
    console.log('Token info:', tokenInfo);
    
    // Now try to click "My Home" and see what happens
    console.log('\n=== TESTING MY HOME NAVIGATION ===');
    
    // Clear previous network logs
    networkRequests.length = 0;
    networkResponses.length = 0;
    
    // Click My Home
    const myHomeButton = page.locator('text=My Home');
    if (await myHomeButton.count() > 0) {
      console.log('✅ "My Home" button found, clicking...');
      await myHomeButton.click();
      
      // Wait for any API calls
      await page.waitForTimeout(5000);
      
      console.log('\n=== MY HOME NETWORK REQUESTS ===');
      networkRequests.forEach((req, i) => {
        console.log(`${i + 1}. ${req.method} ${req.url}`);
        if (req.headers.authorization) {
          console.log(`   Auth: ${req.headers.authorization.substring(0, 50)}...`);
        }
      });
      
      console.log('\n=== MY HOME NETWORK RESPONSES ===');
      networkResponses.forEach((res, i) => {
        console.log(`${i + 1}. ${res.status} ${res.url}`);
        console.log(`   Body:`, res.body);
      });
      
      // Check final state
      const finalState = await page.evaluate(() => {
        return {
          currentURL: window.location.href,
          hasSecureData: !!localStorage.getItem('bhl_auth_data'),
          isAuthenticated: localStorage.getItem('isAuthenticated')
        };
      });
      
      console.log('\n=== FINAL STATE ===');
      console.log('Final state:', finalState);
      
      // Check if we're back on login
      const backToLogin = finalState.currentURL.includes('/login') || await page.locator('text=Login').count() > 0;
      console.log('Back to login?', backToLogin);
      
      if (backToLogin) {
        console.log('❌ ISSUE: Redirected back to login after clicking My Home');
        
        // Check if there were any 401 responses
        const unauthorizedResponses = networkResponses.filter(res => res.status === 401);
        if (unauthorizedResponses.length > 0) {
          console.log('🚨 Found 401 Unauthorized responses:');
          unauthorizedResponses.forEach(res => {
            console.log(`   - ${res.url}: ${JSON.stringify(res.body)}`);
          });
        }
      } else {
        console.log('✅ SUCCESS: Stayed authenticated');
      }
      
    } else {
      console.log('❌ "My Home" button not found');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/debug-token-validation.png', fullPage: true });
    console.log('📸 Screenshot saved');
  });

});
