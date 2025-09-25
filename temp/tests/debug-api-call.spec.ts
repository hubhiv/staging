import { test, expect } from '@playwright/test';

/**
 * Debug API Call Test
 * Tests what happens when we make the home profile API call
 */

const TEST_CREDENTIALS = {
  email: 'javierc9@gmail.com',
  password: 'Snapple#1'
};

test.describe('Debug API Call', () => {
  
  test('DEBUG-API-001: Test home profile API call directly', async ({ page }) => {
    console.log('🔍 Testing home profile API call...');
    
    // Navigate and login first
    await page.goto('http://localhost:5173/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Login
    await page.click('text=Login');
    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);
    await page.fill('input#password', TEST_CREDENTIALS.password);
    await page.click('button:has-text("Log in")');
    await page.waitForTimeout(3000);
    
    // Check auth state
    const authState = await page.evaluate(() => {
      return {
        secureAuthData: localStorage.getItem('bhl_auth_data'),
        isAuthenticated: localStorage.getItem('isAuthenticated')
      };
    });
    
    console.log('Auth state before API call:', authState);
    
    // Now test the API call directly in the browser
    const apiTestResult = await page.evaluate(async () => {
      try {
        // Get the token from secure storage (simulate what the app does)
        const storedData = localStorage.getItem('bhl_auth_data');
        if (!storedData) {
          return { error: 'No token found' };
        }
        
        // Try to decrypt the token (simplified version)
        let token;
        try {
          // For testing, we'll just use the encrypted data as-is
          // In real app, this would be decrypted
          token = 'test-token'; // We can't decrypt in browser context easily
        } catch (e) {
          return { error: 'Token decryption failed', details: e.message };
        }
        
        // Make the API call that's failing
        const response = await fetch('https://x8gd-ip42-19oh.n7e.xano.io/api:vUhMdCxR/home_profile?user_id=2', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        
        const responseData = {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        };
        
        let body;
        try {
          body = await response.json();
        } catch (e) {
          body = await response.text();
        }
        
        return {
          success: response.ok,
          response: responseData,
          body: body
        };
        
      } catch (error) {
        return {
          error: 'API call failed',
          details: error.message,
          stack: error.stack
        };
      }
    });
    
    console.log('API test result:', apiTestResult);
    
    // Now let's test with the actual token
    const realApiTest = await page.evaluate(async () => {
      try {
        // Try to get the real decrypted token
        const storedData = localStorage.getItem('bhl_auth_data');
        if (!storedData) {
          return { error: 'No stored data' };
        }
        
        // We need to simulate the decryption process
        // For now, let's see what happens with a dummy token
        const testTokens = [
          'dummy-token',
          storedData, // Try the encrypted data directly
          'Bearer ' + storedData // Try with Bearer prefix
        ];
        
        const results = [];
        
        for (const token of testTokens) {
          try {
            const response = await fetch('https://x8gd-ip42-19oh.n7e.xano.io/api:vUhMdCxR/home_profile?user_id=2', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            });
            
            let body;
            try {
              body = await response.json();
            } catch (e) {
              body = await response.text();
            }
            
            results.push({
              token: token.substring(0, 20) + '...',
              status: response.status,
              body: body
            });
            
          } catch (e) {
            results.push({
              token: token.substring(0, 20) + '...',
              error: e.message
            });
          }
        }
        
        return { testResults: results };
        
      } catch (error) {
        return {
          error: 'Real API test failed',
          details: error.message
        };
      }
    });
    
    console.log('Real API test results:', realApiTest);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/debug-api-call.png', fullPage: true });
    console.log('📸 Screenshot saved');
  });

});
