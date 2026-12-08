import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const src = await readFile(new URL('../src/interfaces/http/server.mjs', import.meta.url), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(src.slice(src.indexOf('function contentWarnings('), src.indexOf('async function mediaExtras(')), ctx);
const result = x => JSON.parse(JSON.stringify(ctx.contentWarnings(x)));
test('movie tags detect possible animal harm, suicide and self harm independently', () => {
    const x = result({ keywords: { keywords: [{ name: 'dog death' }, { name: 'suicide attempt' }, { name: 'self-harm' }, { name: 'dog death' }] } });
    assert.equal(x.status, 'signals');
    assert.deepEqual(x.labels, ['Muerte o daño a animales', 'Suicidio', 'Autolesiones']);
});
test('series keyword structure supported', () => { assert.deepEqual(result({ keywords: { results: [{ name: 'domestic violence' }] } }), { status: 'signals', labels: ['Violencia doméstica'] }); });
test('no matching tags is not a safety guarantee', () => { assert.deepEqual(result({ keywords: { keywords: [{ name: 'dog' }, { name: 'friendship' }] } }), { status: 'no-signals', labels: [] }); });
test('empty and malformed keywords explicitly unknown', () => { for (const x of [{}, { keywords: { results: [] } }, { keywords: { results: null } }])
    assert.deepEqual(result(x), { status: 'unknown', labels: [] }); });
