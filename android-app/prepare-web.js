// Copies ../app into www/ for the APK. app/ itself is not changed.
// Inside the APK the files are already local, so the service worker is turned off
// (window.NO_SW, which app.js checks): otherwise an old SW cache could outlive an APK update.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'app');
const dst = path.join(__dirname, 'www');
fs.rmSync(dst, { recursive: true, force: true });
fs.cpSync(src, dst, { recursive: true });
const index = path.join(dst, 'index.html');
let html = fs.readFileSync(index, 'utf8');
if (!html.includes('<head>')) throw new Error('index.html has no <head>');
html = html.replace('<head>', '<head><script>window.NO_SW = true;</script>');
fs.writeFileSync(index, html);
console.log('www/ ready');
