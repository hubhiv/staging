import { chromium } from 'playwright';

async function scrapeRedditComments(url) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    console.log('Navigating to Reddit post...');
    await page.goto(url, { waitUntil: 'networkidle' });
    
    // Wait a bit for the page to load
    await page.waitForTimeout(3000);
    
    console.log('Page loaded, looking for comments...');
    
    // Try multiple selectors for Reddit comments
    const comments = await page.evaluate(() => {
      // Look for various comment selectors
      const selectors = [
        '[data-testid="comment"]',
        '.Comment',
        '[class*="comment"]',
        '[data-click-id="text"]',
        'div[data-subreddit-prefixed]'
      ];
      
      let foundComments = [];
      
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          console.log(`Found ${elements.length} elements with selector: ${selector}`);
          
          foundComments = Array.from(elements).slice(0, 10).map((element, index) => {
            const text = element.innerText || element.textContent || 'No text found';
            return {
              rank: index + 1,
              text: text.substring(0, 500) + (text.length > 500 ? '...' : ''),
              selector: selector,
              html: element.innerHTML.substring(0, 200) + '...'
            };
          });
          
          if (foundComments.length > 0) break;
        }
      }
      
      return foundComments;
    });
    
    if (comments.length === 0) {
      console.log('No comments found with standard selectors. Trying to get page content...');
      const pageTitle = await page.title();
      const pageText = await page.evaluate(() => document.body.innerText.substring(0, 1000));
      
      return [{
        rank: 1,
        text: `Page Title: ${pageTitle}`,
        pageContent: pageText
      }];
    }
    
    return comments;
    
  } catch (error) {
    console.error('Error scraping comments:', error);
    return [];
  } finally {
    await browser.close();
  }
}

// Run the scraper
const redditUrl = 'https://www.reddit.com/r/Entrepreneur/comments/rh7jn8/im_full_of_sht_anyone_else/';

scrapeRedditComments(redditUrl)
  .then(comments => {
    console.log('\n=== REDDIT SCRAPING RESULTS ===\n');
    if (comments.length === 0) {
      console.log('No comments found.');
    } else {
      comments.forEach(comment => {
        console.log(`--- Result #${comment.rank} ---`);
        console.log(`Text: ${comment.text}`);
        if (comment.selector) console.log(`Found with selector: ${comment.selector}`);
        if (comment.pageContent) console.log(`Page content: ${comment.pageContent}`);
        console.log('');
      });
    }
  })
  .catch(error => {
    console.error('Failed to scrape:', error);
  });
