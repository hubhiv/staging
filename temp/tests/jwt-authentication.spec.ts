import { test, expect, Page } from '@playwright/test';

/**
 * JWT Authentication Tests for Home Systems API
 * 
 * Tests the BHL-HSM-AUTH-001 story implementation:
 * - Verifies JWT tokens are properly sent in Authorization headers
 * - Tests Home Systems section loads without 404 errors
 * - Validates authentication flow and error handling
 */

// Test credentials - actual user account
const TEST_CREDENTIALS = {
  email: 'Javierc9@gmail.com',
  password: 'Snapple#1'
};

// API endpoints to monitor
const HOME_SYSTEM_API = 'https://x8gd-ip42-19oh.n7e.xano.io/api:vUhMdCxR/home_system';
const AUTH_API = 'https://x8gd-ip42-19oh.n7e.xano.io/api:9dYqAX_u/auth/login';

test.describe('JWT Authentication for Home Systems API', () => {
  
  test.beforeEach(async ({ page }) => {
    // Set up network monitoring
    await page.route('**/*', route => route.continue());
  });

  test('HSM-AUTH-001: Home Systems API includes JWT Authorization header', async ({ page }) => {
    // Track network requests
    const requests: any[] = [];
    page.on('request', request => {
      if (request.url().includes('/home_system')) {
        requests.push({
          url: request.url(),
          method: request.method(),
          headers: request.headers()
        });
      }
    });

    // Navigate to home page and click Login button
    await page.goto('/');
    await page.click('text=Login');

    // Wait for login modal to appear and fill credentials
    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);

    await page.waitForSelector('input#password', { timeout: 10000 });
    await page.fill('input#password', TEST_CREDENTIALS.password);

    // Click the "Log in" button (not "Send Message")
    await page.click('button:has-text("Log in")');

    // Wait for login to complete and navigation to appear
    await page.waitForSelector('text=My Home', { timeout: 10000 });

    // Navigate to My Home page
    await page.click('text=My Home');
    
    // Wait for Home Systems section to load
    await page.waitForSelector('[data-testid="home-systems-section"]', { timeout: 10000 });
    
    // Verify API request was made with Authorization header
    expect(requests.length).toBeGreaterThan(0);
    
    const homeSystemRequest = requests.find(req => req.url.includes('/home_system'));
    expect(homeSystemRequest).toBeDefined();
    expect(homeSystemRequest.headers.authorization).toMatch(/^Bearer .+/);
    
    console.log('✅ JWT Authorization header found:', homeSystemRequest.headers.authorization);
  });

  test('HSM-AUTH-002: Home Systems section loads without 404 errors', async ({ page }) => {
    // Track failed requests
    const failedRequests: any[] = [];
    page.on('requestfailed', request => {
      failedRequests.push({
        url: request.url(),
        failure: request.failure()
      });
    });

    // Track response status codes
    const responses: any[] = [];
    page.on('response', response => {
      if (response.url().includes('/home_system')) {
        responses.push({
          url: response.url(),
          status: response.status(),
          statusText: response.statusText()
        });
      }
    });

    // Login and navigate to My Home
    await page.goto('/');
    await page.click('text=Login');

    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);

    await page.waitForSelector('input#password', { timeout: 10000 });
    await page.fill('input#password', TEST_CREDENTIALS.password);

    await page.click('button:has-text("Log in")');
    await page.waitForSelector('text=My Home', { timeout: 10000 });
    await page.click('text=My Home');
    
    // Wait for Home Systems section
    await page.waitForSelector('[data-testid="home-systems-section"]', { timeout: 10000 });
    
    // Verify no 404 errors
    const notFoundErrors = failedRequests.filter(req => 
      req.url.includes('/home_system') && req.failure?.errorText?.includes('404')
    );
    expect(notFoundErrors.length).toBe(0);
    
    // Verify successful API responses
    const homeSystemResponses = responses.filter(res => res.url.includes('/home_system'));
    expect(homeSystemResponses.length).toBeGreaterThan(0);
    
    const successfulResponses = homeSystemResponses.filter(res => res.status === 200);
    expect(successfulResponses.length).toBeGreaterThan(0);
    
    console.log('✅ Home Systems API responses:', homeSystemResponses);
  });

  test('HSM-AUTH-003: Invalid JWT token returns 401 Unauthorized', async ({ page }) => {
    // Login first to get to authenticated state
    await page.goto('/');
    await page.click('text=Login');

    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);

    await page.waitForSelector('input#password', { timeout: 10000 });
    await page.fill('input#password', TEST_CREDENTIALS.password);

    await page.click('button:has-text("Log in")');
    await page.waitForSelector('text=My Home', { timeout: 10000 });

    // Corrupt the JWT token in localStorage
    await page.evaluate(() => {
      localStorage.setItem('authToken', 'invalid-jwt-token');
    });
    
    // Track 401 responses
    const unauthorizedResponses: any[] = [];
    page.on('response', response => {
      if (response.url().includes('/home_system') && response.status() === 401) {
        unauthorizedResponses.push({
          url: response.url(),
          status: response.status(),
          statusText: response.statusText()
        });
      }
    });
    
    // Navigate to My Home page with invalid token
    await page.click('text=My Home');
    
    // Wait for potential redirect to login
    await page.waitForTimeout(3000);
    
    // Verify 401 response was received
    expect(unauthorizedResponses.length).toBeGreaterThan(0);
    
    // Verify user was redirected to login page
    expect(page.url()).toContain('/login');
    
    console.log('✅ 401 Unauthorized responses:', unauthorizedResponses);
  });

  test('HSM-AUTH-004: Home Systems data displays correctly with valid JWT', async ({ page }) => {
    // Login and navigate to My Home
    await page.goto('/');
    await page.click('text=Login');

    await page.waitForSelector('input#email[placeholder="you@example.com"]', { timeout: 10000 });
    await page.fill('input#email[placeholder="you@example.com"]', TEST_CREDENTIALS.email);

    await page.waitForSelector('input#password', { timeout: 10000 });
    await page.fill('input#password', TEST_CREDENTIALS.password);

    await page.click('button:has-text("Log in")');
    await page.waitForSelector('text=My Home', { timeout: 10000 });
    await page.click('text=My Home');
    
    // Wait for Home Systems section to load
    await page.waitForSelector('[data-testid="home-systems-section"]', { timeout: 10000 });
    
    // Verify Home Systems content is displayed
    const homeSystemsSection = page.locator('[data-testid="home-systems-section"]');
    await expect(homeSystemsSection).toBeVisible();
    
    // Check for loading states or error messages
    const loadingIndicator = page.locator('text=Loading...');
    const errorMessage = page.locator('text=Failed to load home systems');
    
    // Wait for loading to complete
    await expect(loadingIndicator).not.toBeVisible({ timeout: 10000 });
    
    // Verify no error messages
    await expect(errorMessage).not.toBeVisible();
    
    // Verify some home systems data is displayed (or empty state message)
    const hasData = await page.locator('[data-testid="home-system-item"]').count() > 0;
    const hasEmptyState = await page.locator('text=No home systems found').isVisible();
    
    expect(hasData || hasEmptyState).toBe(true);
    
    console.log('✅ Home Systems section loaded successfully');
  });
});
