const fs = require('fs');
const https = require('https');
const path = require('path');

const htmlContent = fs.readFileSync('index_source.html', 'utf-8');

// Regex to find all data-src or src from images.squarespace-cdn.com
const regex = /(?:data-src|src)="https:\/\/images\.squarespace-cdn\.com\/content\/v1\/[^"]+\/([^"\/]+\.(?:jpg|jpeg|png))"/gi;

let match;
const urls = new Set();
while ((match = regex.exec(htmlContent)) !== null) {
    let url = match[0].match(/"([^"]+)"/)[1];
    if (url.startsWith('//')) {
        url = 'https:' + url;
    }
    urls.add(url);
}

const imagesDir = path.join(__dirname, 'images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir);
}

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            if (res.statusCode === 200) {
                res.pipe(fs.createWriteStream(filepath))
                   .on('error', reject)
                   .once('close', () => resolve(filepath));
            } else {
                res.resume();
                resolve();
            }
        }).on('error', reject);
    });
};

(async () => {
    let count = 0;
    for (const url of urls) {
        try {
            // Extract original filename, decoding URI components
            let filename = decodeURIComponent(url.split('/').pop().split('?')[0]);
            const filepath = path.join(imagesDir, filename);
            if (!fs.existsSync(filepath)) {
                await downloadImage(url, filepath);
                console.log(`Downloaded: ${filename}`);
            }
            count++;
        } catch (e) {
            console.error(`Failed to download ${url}`);
        }
    }
    console.log(`Successfully processed ${count} images.`);
})();
