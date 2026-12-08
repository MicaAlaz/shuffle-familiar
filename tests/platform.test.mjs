import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source = await readFile(new URL('../src/interfaces/http/server.mjs', import.meta.url), 'utf8');
const between = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)));
function setup(tmdb, body = async () => ({})) {
    const ctx = vm.createContext({ tmdb, body, fail: (message, status = 400) => Object.assign(new Error(message), { status }), tmdbRow: (x, type) => ({ type, tmdb: x.id, poster: x.poster_path ? 'https://image.tmdb.org/t/p/w342' + x.poster_path : null }), tmdbImage: (x, size) => x ? 'https://image.tmdb.org/t/p/' + size + x : null, released: x => !x.adult });
    vm.runInContext(between('const providerIds =', 'async function featuredShelves'), ctx);
    vm.runInContext(between('async function providerTitles', 'const rooms ='), ctx);
    return ctx;
}
test('personal batch obtains poster and AR provider together, reports failed lookups', async () => {
    const calls = [];
    const ctx = setup(async (path, params) => { calls.push([path, params]); if (path.endsWith('/3'))
        throw Error('timeout'); return { id: Number(path.split('/').pop()), poster_path: '/test.jpg', 'watch/providers': { results: { AR: { flatrate: [{ provider_id: path.endsWith('/1') ? 337 : 8, provider_name: 'Service' }] } } }, videos: { results: [] } }; }, async () => ({ provider: '337', items: [1, 2, 3].map(tmdb => ({ type: 'movie', tmdb })) }));
    const d = await ctx.providerMatches({ token: 'mock' }, {});
    assert.equal(calls.length, 3);
    assert.equal(d.items.length, 1);
    assert.equal(d.items[0].tmdb, 1);
    assert.equal(d.items[0].poster, 'https://image.tmdb.org/t/p/w342/test.jpg');
    assert.equal(d.failed.length, 1);
    assert.equal(d.failed[0].tmdb, 3);
    assert.ok(calls.every(([, p]) => p.append_to_response.includes('watch/providers')));
});
test('personal batch rejects unauthenticated and oversized input', async () => { const ctx = setup(async () => { throw Error('unexpected'); }, async () => ({ provider: '337', items: Array.from({ length: 9 }, () => ({ type: 'movie', tmdb: 1 })) })); await assert.rejects(ctx.providerMatches({}, {}), e => e.status === 401); await assert.rejects(ctx.providerMatches({ token: 'mock' }, {}), e => e.status === 400); });
test('general platform keeps movie pagination after television is exhausted', async () => { const calls = []; const ctx = setup(async (path, p) => { calls.push([path, p.page]); if (path.endsWith('/tv') && p.page !== '1')
    throw Error('page beyond end'); return { results: [{ id: 1, poster_path: '/a.jpg' }], total_pages: path.endsWith('/tv') ? 1 : 3, total_results: path.endsWith('/tv') ? 1 : 3 }; }); const d = await ctx.providerTitles('337', '2'); assert.equal(d.items.length, 1); assert.equal(d.more, true); assert.equal(d.partial, false); assert.equal(d.total, 4); assert.ok(!calls.some(([p, n]) => p.endsWith('/tv') && n === '2')); });
test('general platform reports partial response rather than losing successful page', async () => { const ctx = setup(async (path) => { if (path.endsWith('/tv'))
    throw Error('timeout'); return { results: [{ id: 1 }], total_pages: 1, total_results: 1 }; }); const d = await ctx.providerTitles('337', '1'); assert.equal(d.items.length, 1); assert.equal(d.partial, true); assert.equal(d.more, true); assert.equal(d.total, null); });
