import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalogueService } from '../src/application/catalogue-service.mjs';
import * as mapping from '../src/infrastructure/tmdb/media-mapper.mjs';
import { serveStatic } from '../src/interfaces/http/static-files.mjs';

test('catalogue service accepts an injected TMDB client and returns mapped movies', async () => {
    const calls = [];
    const service = createCatalogueService({ ...mapping, body: async () => ({}), tmdb: async (path, params) => {
        calls.push({ path, params });
        return { total_pages: 1, results: [{ id: 123, title: 'Test film', release_date: '2020-01-01', adult: false }] };
    } });
    const result = await service.cinemaCatalogue(new URL('http://localhost/?mode=now'));
    assert.equal(calls[0].path, '/movie/now_playing');
    assert.equal(result.items[0].title, 'Test film');
    assert.equal(result.items[0].tmdb, 123);
});

test('public URLs still serve the moved assets and deny private paths', async () => {
    for (const path of ['/', '/app.js', '/api.js', '/logic.js', '/groups.js', '/seasonal.js', '/cinema.js', '/presentation.js', '/style.css', '/editorial.css', '/sections.css', '/themes-guide.css', '/themes.js', '/guide.js', '/sw.js', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png']) {
        let status, data;
        const res = { writeHead: code => { status = code; }, end: bytes => { data = bytes; } };
        assert.equal(await serveStatic(path, res), true, path);
        assert.equal(status, 200);
        assert.ok(data.length > 0);
    }
    for (const path of ['/src/data/awards.json', '/.env', '/constructor', '/__proto__']) {
        assert.equal(await serveStatic(path, {}), false);
    }
});
