import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
const src = await readFile(new URL('../src/interfaces/http/server.mjs', import.meta.url), 'utf8');
const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const fail = (message, status) => Object.assign(new Error(message), { status });
test('TMDB concurrent operations are capped at eight', async () => {
    const c = vm.createContext({ setTimeout, clearTimeout, fail });
    const client = await readFile(new URL('../src/infrastructure/tmdb/client.mjs', import.meta.url), 'utf8');
    vm.runInContext(client.slice(client.indexOf('let tmdbActive = 0'), client.indexOf('export async function tmdb(')).replace('export async function withTmdbSlot', 'async function withTmdbSlot'), c);
    let active = 0, max = 0;
    const results = await Promise.all(Array.from({ length: 25 }, (_, i) => c.withTmdbSlot(async () => { active++; max = Math.max(max, active); await new Promise(r => setTimeout(r, 5)); active--; return i; })));
    assert.equal(max, 8);
    assert.equal(results.length, 25);
    assert.equal(active, 0);
});
test('two distinct browser cookies receive independent session objects and caches', async () => {
    const sessions = new Map();
    const c = vm.createContext({ sessions, random: () => randomBytes(32).toString('base64url'), secure: true, fail, persistentSessions: false });
    vm.runInContext(part('function sessionCookie(', 'function json('), c);
    async function open(cookie = '') { let value; const session = await c.session({ headers: { cookie } }, { setHeader: (n, v) => { if (n === 'Set-Cookie')
            value = v; } }); return { session, cookie: value?.split(';')[0] }; }
    const a = await open(), b = await open();
    assert.notEqual(a.cookie, b.cookie);
    a.session.token = { access_token: 'userA' };
    b.session.token = { access_token: 'userB' };
    a.session.cache.set('history', ['private A']);
    assert.equal(b.session.cache.has('history'), false);
    assert.equal((await open(a.cookie)).session.token.access_token, 'userA');
    assert.equal((await open(b.cookie)).session.token.access_token, 'userB');
});
test('late token refresh cannot restore a session after logout', async () => {
    let resolve;
    const c = vm.createContext({ token: () => new Promise(r => resolve = r) });
    const client = await readFile(new URL('../src/infrastructure/trakt/client.mjs', import.meta.url), 'utf8');
    vm.runInContext(client.slice(client.indexOf('async function access(s)'),client.indexOf('async function get(s, path')), c);
    const s = { token: { expiresAt: 0, refresh_token: 'old' } };
    const pending = c.access(s);
    delete s.token;
    resolve({ access_token: 'late', expiresAt: 9999999999999 });
    assert.equal(await pending, null);
    assert.equal(s.token, undefined);
});
