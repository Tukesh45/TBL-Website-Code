const scrape = require('website-scraper').default;

const options = {
  urls: [
    'https://www.tblservices.in/',
    'https://www.tblservices.in/why',
    'https://www.tblservices.in/what',
    'https://www.tblservices.in/how',
    'https://www.tblservices.in/teamtbl',
    'https://www.tblservices.in/newsletters',
    'https://www.tblservices.in/knowledge-articles',
    'https://www.tblservices.in/events',
    'https://www.tblservices.in/contact'
  ],
  directory: './scraped_site',
  subdirectories: [
    { directory: 'imgs', extensions: ['.jpg', '.png', '.svg', '.gif'] },
    { directory: 'js', extensions: ['.js'] },
    { directory: 'css', extensions: ['.css'] },
    { directory: 'fonts', extensions: ['.woff', '.woff2', '.ttf', '.eot'] }
  ],
  recursive: false, // We already provided the urls
  filenameGenerator: 'bySiteStructure',
  request: {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  }
};

scrape(options).then((result) => {
  console.log("Entire website successfully downloaded.");
}).catch((err) => {
  console.error("An error occurred", err);
});
