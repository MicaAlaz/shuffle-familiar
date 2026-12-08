import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source = await readFile(new URL('../src/application/catalogue-service.mjs', import.meta.url), 'utf8');
const between = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)));
function setup(tmdb, body = async () => ({})) { const ctx = vm.createContext({ URL, tmdb, body, fail: (message, status = 400) => Object.assign(new Error(message), { status }), tmdbRow: (x, type) => ({ ...x, type, tmdb: x.id }), released: x => !x.adult && !!x.release_date && x.release_date < '2026-12-08', dateOf: x => x.release_date || '', orderedMovies: x => x, tmdbImage: x => x }); vm.runInContext(between('const genreIds =', '// Verify a bounded batch'), ctx); return ctx; }
test('general draw retrieves three pages for a specific year per type, no out-of-year data', async () => { const calls = []; const ctx = setup(async (path, p) => { calls.push([path, p]); return { total_pages: 20, results: Array.from({ length: 20 }, (_, i) => ({ id: Number(p.page) * 100 + i, release_date: '2024-03-10' })) }; }); const r = await ctx.sampleCatalogue(new URL('http://local/?year=2024'), () => .5); assert.equal(r.items.length, 120); assert.equal(new Set(calls.filter(([p]) => p.endsWith('/movie')).map(([, p]) => p.page)).size, 3); assert.ok(calls.every(([, p]) => p.primary_release_year === '2024' || p.first_air_date_year === '2024')); });
test('collection recommendation validates seed IDs before querying', async () => { const ctx = setup(async () => { throw Error('should not call'); }, async () => ({ mode: 'continue', seeds: ['bad/path'] })); await assert.rejects(ctx.discoverSagas({}), e => e.status === 400); });
test('continue mode finds collections from watched seeds and deduplicates collection IDs', async () => { const calls = []; const ctx = setup(async (path) => { calls.push(path); if (path.startsWith('/movie/'))
    return { belongs_to_collection: { id: 9 } }; if (path === '/collection/9')
    return { id: 9, name: 'Saga', parts: [{ id: 1 }, { id: 2 }] }; throw Error('unexpected path'); }, async () => ({ mode: 'continue', seeds: [1, 2] })); const r = await ctx.discoverSagas({}); assert.equal(r.items.length, 1); assert.equal(r.items[0].name, 'Saga'); assert.equal(calls.filter(x => x === '/collection/9').length, 1); });
