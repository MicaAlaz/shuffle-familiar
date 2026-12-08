import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const src = await readFile('src/interfaces/http/server.mjs', 'utf8');
const calls = [];
const c = vm.createContext({ fail: m => Error(m), tmdbRow: (x, type) => ({ ...x, type }), tmdb: async (path, params) => { calls.push({ path, params }); return { total_pages: 3, results: [{ id: 1, title: 'A', media_type: 'movie' }, { id: 2, title: 'B', media_type: 'tv' }, { id: 3, title: 'C', media_type: 'person' }, { id: 4, title: 'D', media_type: 'movie', adult: true }] }; } });
vm.runInContext(src.slice(src.indexOf('async function searchTitles'), src.indexOf('async function groupSearch')), c);
test('multi search excludes people and adult titles and exposes next page', async () => { const r = await c.searchTitles(new URL('http://local/?q=IT&page=2')); assert.equal(r.items.length, 2); assert.equal(r.items[1].type, 'show'); assert.equal(r.more, true); assert.equal(calls.at(-1).path, '/search/multi'); assert.equal(calls.at(-1).params.include_adult, 'false'); });
test('search validates query, type and page', async () => { for (const q of ['q=x', 'q=abc&type=person', 'q=abc&page=0', 'q=abc&page=51', 'q=abc&page=1.5'])
    await assert.rejects(c.searchTitles(new URL('http://local/?' + q))); });
test('separate film and TV search endpoints', async () => { await c.searchTitles(new URL('http://local/?q=abc&type=show')); assert.equal(calls.at(-1).path, '/search/tv'); await c.searchTitles(new URL('http://local/?q=abc&type=movie')); assert.equal(calls.at(-1).path, '/search/movie'); });
