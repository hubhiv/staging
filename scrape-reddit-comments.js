const { chromium } = require('playwright');

async function scrapeRedditComments(url) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    console.log('Navigating to Reddit post...');
    await page.goto(url, { waitUntil: 'networkidle' });
    
    // Wait for comments to load
    await page.waitForSelector('[data-testid="comment"]', { timeout: 10000 });
    
    // Get all comments
    const comments = await page.$$eval('[data-testid="comment"]', (elements) => {
      return elements.slice(0, 10).map((element, index) => {
        // Try to find the comment text
        const textElement = element.querySelector('[data-testid="comment"] p, [data-testid="comment"] div[data-click-id="text"]');
        const text = textElement ? textElement.innerText : 'Text not found';
        
        // Try to find upvote count
        const upvoteElement = element.querySelector('[data-testid="vote-arrows"] button[aria-label*="upvote"]');
        const upvotes = upvoteElement ? upvoteElement.getAttribute('aria-label') : 'Upvotes not found';
        
        // Try to find author
        const authorElement = element.querySelector('a[data-testid="comment_author_link"]');
        const author = authorElement ? authorElement.innerText : 'Author not found';
        
        return {
          rank: index + 1,
          author: author,
          text: text.substring(0, 500) + (text.length > 500 ? '...' : ''),
          upvotes: upvotes,
          fullElement: element.innerHTML.substring(0, 200) + '...'
        };
      });
    });
    
    console.log(`Found ${comments.length} comments`);
    return comments;
    
  } catch (error) {
    console.error('Error scraping comments:', error);
    
    // Try alternative selectors
    console.log('Trying alternative selectors...');
    const pageContent = await page.content();
    console.log('Page title:', await page.title());
    
    // Look for any comment-like elements
    const alternativeComments = await page.$$eval('div[data-click-id="text"], .Comment, [class*="comment"]', (elements) => {
      return elements.slice(0, 5).map((element, index) => {
        return {
          rank: index + 1,
          text: element.innerText.substring(0, 300),
          html: element.innerHTML.substring(0, 200) + '...'
        };
      });
    }).catch(() => []);
    
    return alternativeComments;
  } finally {
    await browser.close();
  }
}

// Run the scraper
const redditUrl = 'https://www.reddit.com/r/Entrepreneur/comments/rh7jn8/im_full_of_sht_anyone_else/';

scrapeRedditComments(redditUrl)
  .then(comments => {
    console.log('\n=== TOP REDDIT COMMENTS ===\n');
    comments.forEach(comment => {
      console.log(`--- Comment #${comment.rank} ---`);
      console.log(`Author: ${comment.author || 'Unknown'}`);
      console.log(`Upvotes: ${comment.upvotes || 'Unknown'}`);
      console.log(`Text: ${comment.text}`);
      console.log('');
    });
  })
  .catch(error => {
    console.error('Failed to scrape comments:', error);
  });
