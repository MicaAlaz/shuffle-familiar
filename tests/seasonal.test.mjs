import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import '../public/js/features/seasonal.js';
const source = await readFile(new URL('../src/application/catalogue-service.mjs', import.meta.url),'utf8');
const excerpt = (a,b) => source.slice(source.indexOf(a), source.indexOf(b,source.indexOf(a)));
test('seasonal defaults follow the calendar in the southern hemisphere',()=>{
 const f=globalThis.RandomSeasonal.defaultSeason;
 assert.equal(f(12),'christmas'); assert.equal(f(10),'halloween'); assert.equal(f(2),'romance'); assert.equal(f(7),'winter'); assert.equal(f(9),'spring');
});
test('seasonal catalogue resolves exact keyword names and uses paginated discovery',async()=>{
 const calls=[];
 const ctx=vm.createContext({tmdb:async(path,params)=>{calls.push([path,params]);if(path==='/search/keyword')return {results:[{id:4,name:params.query},{id:8,name:'unrelated'}]};return {total_pages:30,results:[{id:77},{id:78,adult:true}]};},released:x=>!x.adult,tmdbRow:x=>x,fail:m=>Error(m)});
 vm.runInContext(excerpt('async function seasonalCatalogue','async function nationalCatalogue'),ctx);
 const result=await ctx.seasonalCatalogue(new URL('http://local/?season=christmas&page=2'));
 assert.equal(result.items.length,1);assert.equal(result.page,2);assert.equal(result.more,true);assert.equal(calls[2][1].with_keywords,'4');assert.equal(calls[2][1].page,'2');
 await assert.rejects(ctx.seasonalCatalogue(new URL('http://local/?season=bad')));await assert.rejects(ctx.seasonalCatalogue(new URL('http://local/?page=501')));
});
test('agenda artwork is bounded, deduplicated and returns partial successes',async()=>{
 let input={items:[{type:'movie',id:1},{type:'movie',id:1},{type:'show',id:2}]};const calls=[];
 const ctx=vm.createContext({body:async()=>input,tmdb:async(path)=>{calls.push(path);if(path.endsWith('/2'))throw Error('unavailable');return {poster_path:'/test.jpg'};},tmdbImage:x=>x,fail:m=>Error(m)});
 vm.runInContext(excerpt('async function agendaArt','async function seasonalCatalogue'),ctx);const d=await ctx.agendaArt({});assert.equal(calls.length,2);assert.equal(d.items.length,1);assert.equal(d.items[0].poster,'/test.jpg');input={items:Array(9).fill({type:'movie',id:1})};await assert.rejects(ctx.agendaArt({}));
});
