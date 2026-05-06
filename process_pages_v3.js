const fs = require('fs');
const https = require('https');
const path = require('path');
const { execSync } = require('child_process');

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

const fetchUrl = (url) => {
    return new Promise((resolve, reject) => {
        let reqUrl = url.startsWith('//') ? 'https:' + url : url;
        const options = {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        };
        https.get(reqUrl, options, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                resolve(fetchUrl(res.headers.location));
                return;
            }
            let data = Buffer.alloc(0);
            res.on('data', chunk => { data = Buffer.concat([data, chunk]); });
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
};

const downloadedCss = new Set();
const downloadedJs = new Set();
const downloadedImgs = new Set();
const crypto = require('crypto');
const safeFilename = (url) => {
    let name = encodeURIComponent(url.split('/').pop().split('?')[0]);
    if (name.length > 50) {
        const hash = crypto.createHash('md5').update(name).digest('hex');
        name = hash + name.substr(-10); // Keep hash + extension
    }
    return name;
};

(async () => {
    if (!fs.existsSync('css')) fs.mkdirSync('css');
    if (!fs.existsSync('js')) fs.mkdirSync('js');
    if (!fs.existsSync('images')) fs.mkdirSync('images');

    for (const page of pages) {
        console.log(`Processing ${page.name}...`);
        try {
            let htmlBuffer = await fetchUrl(page.url);
            let html = htmlBuffer.toString('utf-8');

            // 1. Process CSS Links
            const linkRegex = /<link[^>]+href="([^"]+\.css[^"]*)"[^>]*>/gi;
            html = html.replace(linkRegex, (match, url) => {
                let cleanUrl = url.replace(/&amp;/g, '&');
                let filename = safeFilename(cleanUrl);
                if (!filename.endsWith('.css')) filename += '.css';
                
                if (!downloadedCss.has(filename)) {
                    downloadedCss.add(filename);
                    fetchUrl(cleanUrl).then(data => {
                        fs.writeFileSync(path.join('css', filename), data);
                    }).catch(console.error);
                }
                return match.replace(url, `css/${filename}`);
            });

            // 2. Process JS Scripts
            const scriptRegex = /<script[^>]+src="([^"]+\.js[^"]*)"[^>]*><\/script>/gi;
            html = html.replace(scriptRegex, (match, url) => {
                if (url.includes('polyfiller') || url.includes('cookiepreferencesgetter')) return ''; // strip some unnecessary scripts
                let cleanUrl = url.replace(/&amp;/g, '&');
                let filename = safeFilename(cleanUrl);
                if (!filename.endsWith('.js')) filename += '.js';

                if (!downloadedJs.has(filename)) {
                    downloadedJs.add(filename);
                    fetchUrl(cleanUrl).then(data => {
                        fs.writeFileSync(path.join('js', filename), data);
                    }).catch(console.error);
                }
                return match.replace(url, `js/${filename}`);
            });

            // 3. Process Images
            const imgRegex = /(?:data-src|src)="([^"]+images\.squarespace-cdn\.com[^"]+)"/gi;
            html = html.replace(imgRegex, (match, url) => {
                let cleanUrl = url.replace(/&amp;/g, '&');
                let filename = decodeURIComponent(cleanUrl.split('/').pop().split('?')[0]);
                
                if (!downloadedImgs.has(filename)) {
                    downloadedImgs.add(filename);
                    fetchUrl(cleanUrl).then(data => {
                        fs.writeFileSync(path.join('images', filename), data);
                    }).catch(console.error);
                }
                if (match.startsWith('data-src')) return `data-src="images/${filename}"`;
                return `src="images/${filename}"`;
            });
            html = html.replace(/srcset="[^"]+"/gi, '');

            // 4. Process internal links
            pages.forEach(p => {
                let pUrl = p.url.replace('https://www.tblservices.in', '');
                if (pUrl === '/') {
                    html = html.replace(/href="\/"/g, `href="index.html"`);
                    html = html.replace(/data-href="\/"/g, `data-href="index.html"`);
                } else {
                    html = html.replace(new RegExp(`href="${pUrl}"`, 'g'), `href="${p.name}"`);
                    html = html.replace(new RegExp(`data-href="${pUrl}"`, 'g'), `data-href="${p.name}"`);
                }
            });

            // 5. Inject Local Fixes
            html = html.replace('</head>', '<link rel="stylesheet" href="css/local-fixes.css">\n</head>');
            html = html.replace('</body>', '<script src="js/local-fixes.js"></script>\n</body>');

            // Write HTML
            fs.writeFileSync(page.name, html);
        } catch (e) {
            console.error(`Error processing ${page.name}:`, e);
        }
    }
    console.log("Completed parsing. Assets are downloading in background.");
})();
