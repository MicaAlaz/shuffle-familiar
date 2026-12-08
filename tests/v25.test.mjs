import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import '../public/js/ui/videoclub.js';
const ui=globalThis.MatineVideoclub;
test('watchlist artwork accepts exact proxy paths and trusted TMDB urls only',()=>{
 const url='/api/image/'+'a'.repeat(64);assert.equal(ui.safePoster(url),url);assert.equal(ui.safePoster('https://image.tmdb.org/t/p/w185/example.jpg'),'https://image.tmdb.org/t/p/w185/example.jpg');
 for(const bad of ['/api/image/abc','//evil.test/api/image/'+'a'.repeat(64),'https://image.tmdb.org.evil.test/t/p/w185/x.jpg','/api/image/'+'a'.repeat(64)+'?x=1','javascript:alert(1)'])assert.equal(ui.safePoster(bad),'');
});
test('artwork IDs are TMDB IDs with type validation, not Trakt IDs',()=>{assert.equal(ui.artKey({type:'show',id:1,tmdb:7}),'show:7');assert.equal(ui.artKey({type:'movie',id:2}),null);assert.equal(ui.artKey({type:'movie',tmdb:'1&other=2'}),null);});
test('videoteca searches all saved titles, ignores accents and filters by media type',()=>{const rows=[{title:'Échappées Belles',type:'show'},{title:'Echappees',type:'movie'},{title:'Otro',type:'show'}];assert.deepEqual(ui.filterItems(rows,' echappees ','show'),[rows[0]]);assert.equal(ui.filterItems(rows,'','all').length,3);});
test('profile groups remain accessible with guide targets and dashboard moved',async()=>{const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');for(const name of ['library','activity','settings'])assert.match(html,new RegExp('data-profile-tab="'+name+'"'));assert.match(html,/id="homeDashboard"/);assert.doesNotMatch(html,/data-view="roulette" id="homeDashboard"/);for(const id of ['subscriptionsPanel','appearance','preferenceBackup','contentPreferences','vhsQuery','vhsType','vhsNext'])assert.match(html,new RegExp('id="'+id+'"'));});
