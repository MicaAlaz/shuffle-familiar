import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../public/', import.meta.url));
const files = Object.assign(Object.create(null), {
  "/": "index.html",
  "/cinema-experience.js": "js/ui/cinema-experience.js",
  "/onboarding.js": "js/ui/onboarding.js",
  "/privacidad.html": "privacidad.html",
  "/videoclub.js": "js/ui/videoclub.js",
  "/videoclub.css": "styles/videoclub.css",
  "/cinema-experience.css": "styles/cinema-experience.css",
  "/refinement.css": "styles/refinement.css",
  "/refinement.js": "js/ui/refinement.js",
  "/terminos.html": "terminos.html",
  "/style.css": "styles/style.css",
  "/editorial.css": "styles/editorial.css",
  "/sections.css": "styles/sections.css",
  "/themes-guide.css": "styles/themes-guide.css",
  "/themes.js": "js/data/themes.js",
  "/guide.js": "js/ui/guide.js",
  "/icon.svg": "assets/icons/icon.svg",
  "/icon-192.png": "assets/icons/icon-192.png",
  "/icon-512.png": "assets/icons/icon-512.png",
  "/components.js": "js/ui/components.js",
  "/app.js": "js/app.js",
  "/logic.js": "js/domain/logic.js",
  "/groups.js": "js/data/groups.js",
  "/presentation.js": "js/ui/presentation.js",
  "/seasonal.js": "js/features/seasonal.js",
  "/cinema.js": "js/features/cinema.js",
  "/manifest.webmanifest": "manifest.webmanifest",
  "/sw.js": "sw.js",
  "/storage.js": "js/services/storage.js",
  "/api.js": "js/services/api.js"
});
// Immutable per process; a new deployment creates a fresh cache.
const assets = new Map();
async function asset(p) {
    if (!assets.has(p)) assets.set(p, readFile(root + files[p]).then(bytes => ({bytes, etag: '"'+createHash('sha256').update(bytes).digest('hex')+'"'})).catch(e => { assets.delete(p); throw e; }));
    return assets.get(p);
}
export async function serveStatic(p, res, req) {
        if (files[p]) {
            const {bytes, etag} = await asset(p);
            if (req?.headers?.['if-none-match'] === etag) {
                res.writeHead(304, {ETag:etag, 'Cache-Control':'no-cache'});
                res.end();
                return true;
            }
            res.writeHead(200, { ETag:etag, 'Content-Type': p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.png') ? 'image/png' : p.endsWith('.webmanifest') ? 'application/manifest+json' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; img-src 'self' data: https://image.tmdb.org https://flagcdn.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'" });
            res.end(bytes);
            return true;
        }
    return false;
}
