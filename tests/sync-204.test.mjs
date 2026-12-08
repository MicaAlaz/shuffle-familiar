import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source = await readFile(new URL('../src/interfaces/http/server.mjs', import.meta.url), 'utf8');
const traktSource = await readFile(new URL('../src/infrastructure/trakt/client.mjs', import.meta.url), 'utf8');
const between = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const readJSONSource = (await readFile(new URL('../src/infrastructure/http/read-json.mjs', import.meta.url), 'utf8')).split('export ')[1];
function setup(responses) {
    const logs = [];
    const calls = [];
    const ctx = vm.createContext({ Response, AbortSignal, URL, console: { warn: (...v) => logs.push(v) }, fetch: async (url) => { calls.push(url); assert.ok(responses.length, 'unexpected fetch'); return responses.shift(); }, client: 'test-client', api: 'https://api.trakt.tv', traktUserAgent: 'test', access: async () => 'test-token', fail: (message, status = 400) => Object.assign(new Error(message), { status }) });
    vm.runInContext(readJSONSource + traktSource.slice(traktSource.indexOf('async function get(s, path'),traktSource.indexOf('return {token,access,get,pages}')) + between('async function syncPart', 'async function providerDirectory'), ctx);
    return { sync: kind => ctx.syncPart({ cache: new Map() }, new URL('http://localhost/api/sync-part?kind=' + kind)), pages: (path, opts) => ctx.pages({ cache: new Map() }, path, opts), logs, calls };
}
const empty = () => new Response(null, { status: 204 });
const plain = (x, status = 200) => new Response(JSON.stringify(x), { status });
test('personal and liked 204 terminate without warnings', async () => { for (const kind of ['personal', 'liked']) {
    const h = setup([empty()]);
    const r = await h.sync(kind);
    assert.equal(r.items.length, 0);
    assert.equal(r.more, false);
    assert.equal(h.logs.length, 0);
    assert.equal(h.calls.length, 1);
} });
test('personal list JSON is retained', async () => { const h = setup([plain([{ ids: { trakt: 4 }, name: 'Pendientes', item_count: 9 }])]); const r = await h.sync('personal'); assert.equal(r.items[0].name, 'Pendientes'); assert.equal(r.items[0].count, 9); });
test('empty 200 and malformed JSON still fail', async () => { for (const body of ['', '{']) {
    const h = setup([new Response(body, { status: 200 })]);
    await assert.rejects(h.sync('personal'), e => e.status === 502);
    assert.equal(h.logs.length, 1);
} });
test('204 in watched history is not silently accepted', async () => { const h = setup([empty()]); await assert.rejects(h.sync('movies'), e => e.status === 502); });
test('legacy paginated list also terminates on 204', async () => { const h = setup([empty()]); const r = await h.pages('/users/me/lists/personal', { privateData: true, allowEmptyList: true }); assert.equal(r.length, 0); assert.equal(h.calls.length, 1); });
test('authorization errors remain errors', async () => { const h = setup([plain({}, 403)]); await assert.rejects(h.sync('personal'), e => e.status === 403); });
