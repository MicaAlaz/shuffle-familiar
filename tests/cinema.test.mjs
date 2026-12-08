import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const src = await readFile(new URL('../src/application/catalogue-service.mjs', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('async function cinemaCatalogue'), src.indexOf('async function seasonalCatalogue'));
function setup(response) {
    const calls = [];
    const ctx = vm.createContext({tmdb: async (path, params) => {calls.push({path, params}); return response;}, tmdbRow: (x,type) => ({...x,type}), fail: (message,status) => Object.assign(new Error(message), {status})});
    vm.runInContext(code,ctx);
    return {calls, get: query => ctx.cinemaCatalogue(new URL('http://localhost/?' + query))};
}
test('cinema queries Argentina now-playing, respects page and excludes adult content', async () => {
    const {calls,get} = setup({results:[{id:1,title:'Film'},{id:2,title:'Adult',adult:true},{id:3},{id:-1,title:'Invalid'}],total_pages:3});
    const result = await get('mode=now&page=2');
    assert.equal(calls[0].path,'/movie/now_playing');
    assert.equal(calls[0].params.region,'AR');
    assert.equal(calls[0].params.language,'es-AR');
    assert.equal(calls[0].params.page,'2');
    assert.equal(result.items.length,1); assert.equal(result.more,true);
});
test('upcoming preserves unreleased titles and caps pagination',async()=>{
    const {calls,get}=setup({results:[{id:9,title:'Future',release_date:'2099-12-31'}],total_pages:1000});
    const result=await get('mode=upcoming&page=500');
    assert.equal(calls[0].path,'/movie/upcoming'); assert.equal(result.items.length,1);assert.equal(result.more,false);
});
test('cinema rejects invalid mode/page and malformed responses',async()=>{
    const {calls,get}=setup({});
    for (const q of ['mode=other','page=501','page=0','page=1.5']) await assert.rejects(get(q),{status:400});
    assert.equal(calls.length,0);
    await assert.rejects(get(''),{status:502});
});
