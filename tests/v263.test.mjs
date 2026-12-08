import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const src = await readFile(new URL('../src/interfaces/http/server.mjs',import.meta.url),'utf8');
const code=src.slice(src.indexOf('async function browseGroups(u)'),src.indexOf('const rooms ='));
test('browse endpoint independently selects sagas or directors',async()=>{
 const calls=[];
 const ctx=vm.createContext({tmdb:async(path,params)=>{calls.push({path,params});return path==='/discover/movie'?{results:[{id:1}],total_pages:3}:{belongs_to_collection:{id:5,name:'Saga'},credits:{crew:[{id:7,name:'Director',job:'Director'}]}}},released:()=>true,tmdbImage:()=>null,fail:message=>new Error(message)});
 vm.runInContext(code,ctx);
 const sagas=await ctx.browseGroups(new URL('http://local/?kind=sagas&page=2'));
 assert.equal(sagas.sagas.length,1);assert.equal(sagas.directors.length,0);assert.equal(calls[1].params.append_to_response,undefined);assert.equal(sagas.more,true);
 const directors=await ctx.browseGroups(new URL('http://local/?kind=directors&page=3'));
 assert.equal(directors.directors.length,1);assert.equal(directors.sagas.length,0);assert.equal(calls[3].params.append_to_response,'credits');assert.equal(directors.more,false);
 await assert.rejects(ctx.browseGroups(new URL('http://local/?kind=unknown')));
});
