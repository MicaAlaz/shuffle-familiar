import test from 'node:test';
import assert from 'node:assert/strict';
import {createCatalogueService} from '../src/application/catalogue-service.mjs';
import * as mapping from '../src/infrastructure/tmdb/media-mapper.mjs';
import '../public/js/domain/logic.js';
const film = id => ({id, type:'movie',tmdb:id});
test('sequential collection advances without wrapping or repeating',()=>{
 const rows=[1,2,3,4].map(film), eligible=[rows[0],rows[2],rows[3]], next=globalThis.ShuffleLogic.sequentialNext;
 assert.equal(next(rows,null,eligible).id,1);assert.equal(next(rows,rows[0],eligible).id,3);assert.equal(next(rows,rows[3],eligible),null);
});
test('country discovery verifies production and separates coproductions',async()=>{
 const rows=[1,2,3,4].map(id=>({id,title:'Film '+id,release_date:'2020-01-01'}));
 const production={1:['UY'],2:['UY','AR'],3:['US'],4:[]};
 const service=createCatalogueService({...mapping,tmdb:async path=>path==='/discover/movie'?{results:rows,total_pages:1,total_results:4}:{production_countries:production[path.split('/').pop()].map(iso_3166_1=>({iso_3166_1}))}});
 const national=await service.nationalCatalogue(new URL('http://localhost/?country=UY&page=1'));
 const co=await service.nationalCatalogue(new URL('http://localhost/?country=UY&page=1&mode=coproduction'));
 assert.deepEqual(national.items.map(x=>x.tmdb),[1]);assert.deepEqual(co.items.map(x=>x.tmdb),[2]);
});
