import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { serveStatic } from '../src/interfaces/http/static-files.mjs';
import '../public/js/ui/cinema-experience.js';
const ui=globalThis.MatineExperience;
test('symbolic ticket uses text nodes and includes title and medium',()=>{
 const old=globalThis.document;
 globalThis.document={createElement(tag){return {tag,children:[],textContent:'',append(...items){this.children.push(...items);}};}};
 try { const t=ui.ticket({title:'<script>película</script>',type:'movie',year:2024});assert.equal(t.className,'symbolic-draw-ticket');assert.equal(t.children[0].children[1].textContent,'<script>película</script>');assert.match(t.children[0].children[2].textContent,/Película · 2024/);assert.match(t.children[0].children[0].textContent,/SIMBÓLICA/); }
 finally {globalThis.document=old;}
});
test('cinema experience assets are public and HTML has reversible mode controls',async()=>{
 for(const path of ['/cinema-experience.js','/cinema-experience.css']){let code,bytes;assert.equal(await serveStatic(path,{writeHead(x){code=x;},end(x){bytes=x;}}),true);assert.equal(code,200);assert.ok(bytes.length);}
 const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');for(const id of ['enterScreening','exitScreening','cinemaLoading','memberRefresh','memberMovies'])assert.ok(html.includes(`id="${id}"`));assert.ok(html.indexOf('src="cinema-experience.js"')<html.indexOf('src="app.js"'));
});
