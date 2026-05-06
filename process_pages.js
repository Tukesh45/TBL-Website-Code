const fs = require('fs');
const https = require('https');
const path = require('path');

const pages = [
    { name: 'index.html', url: 'https://www.tblservices.in/' },
    { name: 'why.html', url: 'https://www.tblservices.in/why' },
    { name: 'what.html', url: 'https://www.tblservices.in/what' },
    { name: 'how.html', url: 'https://www.tblservices.in/how' },
    { name: 'teamtbl.html', url: 'https://www.tblservices.in/teamtbl' },
    { name: 'newsletters.html', url: 'https://www.tblservices.in/newsletters' },
    { name: 'knowledge-articles.html', url: 'https://www.tblservices.in/knowledge-articles' },
    { name: 'events.html', url: 'https://www.tblservices.in/events' },
    { name: 'contact.html', url: 'https://www.tblservices.in/contact' }
];

const fetchHtml = (url) => {
    return new Promise((resolve, reject) => {
        const options = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        };
        https.get(url, options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
};

const processHtml = (html) => {
    // Replace all images.squarespace-cdn.com URLs with local images/
    let processed = html.replace(/(?:data-src|src)="https:\/\/images\.squarespace-cdn\.com\/content\/v1\/[^"]+\/([^"\/]+\.(?:jpg|jpeg|png))"/gi, (match, filename) => {
        const decodedName = decodeURIComponent(filename.split('?')[0]);
        // Return replaced src
        if (match.startsWith('data-src')) {
            return `data-src="images/${decodedName}"`;
        } else {
            return `src="images/${decodedName}"`;
        }
    });

    // Also replace srcset
    processed = processed.replace(/srcset="[^"]+"/gi, '');

    // Replace the main squarespace CSS with our local copies
    processed = processed.replace(/<link[^>]+site\.css[^>]+>/gi, '<link rel="stylesheet" type="text/css" href="css/site.css" />\n<link rel="stylesheet" type="text/css" href="css/static.css" />');
    
    // Remove squarespace scripts to ensure decoupling
    processed = processed.replace(/<script[^>]*assets\.squarespace\.com[^>]*><\/script>/gi, '');
    processed = processed.replace(/<script[^>]*static1\.squarespace\.com[^>]*><\/script>/gi, '');

    // Replace hrefs in nav to local files
    processed = processed.replace(/href="\/why"/g, 'href="why.html"');
    processed = processed.replace(/href="\/what"/g, 'href="what.html"');
    processed = processed.replace(/href="\/how"/g, 'href="how.html"');
    processed = processed.replace(/href="\/teamtbl"/g, 'href="teamtbl.html"');
    processed = processed.replace(/href="\/newsletters"/g, 'href="newsletters.html"');
    processed = processed.replace(/href="\/knowledge-articles"/g, 'href="knowledge-articles.html"');
    processed = processed.replace(/href="\/events"/g, 'href="events.html"');
    processed = processed.replace(/href="\/contact"/g, 'href="contact.html"');
    processed = processed.replace(/href="\/"/g, 'href="index.html"');

    // Also fix the data-href used by Squarespace JS
    processed = processed.replace(/data-href="\/why"/g, 'data-href="why.html"');
    processed = processed.replace(/data-href="\/what"/g, 'data-href="what.html"');
    processed = processed.replace(/data-href="\/how"/g, 'data-href="how.html"');
    processed = processed.replace(/data-href="\/teamtbl"/g, 'data-href="teamtbl.html"');
    processed = processed.replace(/data-href="\/newsletters"/g, 'data-href="newsletters.html"');
    processed = processed.replace(/data-href="\/knowledge-articles"/g, 'data-href="knowledge-articles.html"');
    processed = processed.replace(/data-href="\/events"/g, 'data-href="events.html"');
    processed = processed.replace(/data-href="\/contact"/g, 'data-href="contact.html"');

    return processed;
};

(async () => {
    for (const page of pages) {
        try {
            console.log(`Fetching ${page.url}...`);
            const html = await fetchHtml(page.url);
            const processedHtml = processHtml(html);
            fs.writeFileSync(path.join(__dirname, page.name), processedHtml, 'utf-8');
            console.log(`Saved ${page.name}`);
        } catch (err) {
            console.error(`Error processing ${page.name}:`, err);
        }
    }
    console.log("All pages downloaded and processed.");
})();
