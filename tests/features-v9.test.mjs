import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const src = await readFile(new URL('../src/interfaces/http/server.mjs', import.meta.url), 'utf8');
const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
test('mixed editorial universe queries movie and series separately', async () => {
    const calls = [];
    const groups = [{ id: 'it', kind: 'saga', items: [{ type: 'movie', tmdb: 1 }, { type: 'show', tmdb: 2 }] }];
    const ctx = vm.createContext({ groups, tmdbToken: 'mock', tmdb: async (path) => { calls.push(path); return { id: 1 }; }, released: () => true, tmdbRow: (x, type) => ({ type }), fail });
    vm.runInContext(part('async function groupData(s, u)', 'async function tmdbAwards'), ctx);
    const result = await ctx.groupData({}, new URL('http://local/?kind=curated&id=it'));
    assert.deepEqual(calls, ['/movie/1', '/tv/2']);
    assert.equal(result.items.length, 2);
});
test('preferences queries are scoped to authenticated account, not request body', async () => {
    const queries = [];
    const ctx = vm.createContext({ accountIdentity: async () => ({ username: 'Alice', ids: { uuid: 'alice-uuid' } }), database: async () => ({ query: async (sql, args) => { queries.push(args); return { rows: [], rowCount: 0 }; } }), fail, body: async () => ({ account: 'bob', revision: 0, data: { subs: ['8'], countries: ['IN'] } }) });
    vm.runInContext(part('async function cloudPreferences(s, req)', 'async function insights(s)'), ctx);
    assert.equal((await ctx.cloudPreferences({}, { method: 'GET' })).revision, 0);
    assert.deepEqual(Array.from(queries[0]), ['alice-uuid']);
    await assert.rejects(ctx.cloudPreferences({}, { method: 'POST' }), { status: 409 });
    assert.equal(queries[1][0], 'alice-uuid');
    assert.equal(JSON.parse(queries[1][1]).countries[0], 'IN');
});
test('match votes are private until both vote; only room members can act', async () => {
    const a = { token: {} }, b = { token: {} }, outsider = { token: {} };
    const room = { members: [{ session: a, seen: new Set(['movie:tmdb-1']) }, { session: b, seen: new Set() }], expires: Date.now() + 100000 };
    const rooms = new Map([['ROOM', room]]);
    const ctx = vm.createContext({ rooms, fail, URL, body: async (r) => r, sampleCatalogue: async () => ({ items: [{ type: 'movie', tmdb: 1 }, { type: 'movie', tmdb: 2 }, { type: 'show', tmdb: 3 }] }) });
    vm.runInContext(part('async function matchAction(s, req)', 'const server = http.createServer'), ctx);
    let d = await ctx.matchAction(a, { code: 'ROOM', action: 'start' });
    assert.equal(d.deck.length, 2);
    d = await ctx.matchAction(a, { code: 'ROOM', action: 'vote', likes: ['movie:2'] });
    assert.equal(d.count, null);
    assert.equal(d.ready, false);
    d = await ctx.matchAction(b, { code: 'ROOM', action: 'status' });
    assert.equal(d.own.length, 0);
    await assert.rejects(ctx.matchAction(outsider, { code: 'ROOM', action: 'status' }), { status: 409 });
    d = await ctx.matchAction(b, { code: 'ROOM', action: 'vote', likes: ['movie:2', 'show:3'] });
    assert.equal(d.count, 1);
    d = await ctx.matchAction(a, { code: 'ROOM', action: 'draw' });
    assert.equal(d.item.tmdb, 2);
});
test('insights count distinct movie rows and only known runtimes', async () => { const ctx = vm.createContext({ pages: async (s, path) => path.includes('movies') ? [{ movie: { year: 1999, runtime: 120, genres: ['drama'], country: 'us' } }, { movie: { year: 2022, genres: ['drama', 'comedy'], country: 'ar' } }] : [{ show: {} }] }); vm.runInContext(part('async function insights(s)', 'async function agenda(s)'), ctx); const d = await ctx.insights({}); assert.equal(d.movies, 2); assert.equal(d.shows, 1); assert.equal(d.minutes, 120); assert.equal(d.knownRuntime, 1); assert.equal(d.genres.drama, 2); assert.equal(d.decades[1990], 1); });
test('agenda returns available side if another calendar fails', async () => { const ctx = vm.createContext({ get: async (s, path) => { if (path.includes('/shows/'))
        throw Error('unavailable'); return { data: [{ movie: { title: 'Test' }, released: '2027-01-01' }] }; }, fail }); vm.runInContext(part('async function agenda(s)', 'async function matchAction'), ctx); const d = await ctx.agenda({}); assert.equal(d.partial, true); assert.equal(d.items[0].title, 'Test'); });
