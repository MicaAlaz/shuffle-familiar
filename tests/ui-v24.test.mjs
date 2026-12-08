import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read = p => readFile(new URL('../'+p,import.meta.url),'utf8');
test('tickets no longer interrupt any result while album recording remains',async()=>{
 const app=await read('public/js/app.js'),components=await read('public/js/ui/components.js');
 assert.doesNotMatch(app+components,/MatineExperience\.ticket\(/);
 for(const source of ['Sorteo principal','Colecciones','Cine por país','Temporadas'])assert.match(app,new RegExp(`MatineVideoclub\\.record\\([^;]*'${source}'`));
});
test('screening control is before discovery and is not hidden by screening mode',async()=>{
 const html=await read('public/index.html'),css=await read('public/styles/cinema-experience.css');
 assert.ok(html.indexOf('id="enterScreening"')<html.indexOf('id="roulette"'));
 assert.match(html,/aria-describedby="screeningTip"/);assert.match(html,/id="screeningTip" role="tooltip"/);
 assert.match(css,/:not\(\.layout\):not\(\.screening-controls\)/);
});
test('navigation order and opt-in sample match DOM order and initial visibility',async()=>{
 const html=await read('public/index.html'),js=await read('public/js/ui/refinement.js');
 const index=id=>html.indexOf(`id="${id}"`);
 assert.ok(index('previousCollection')<index('doneCollection')&&index('doneCollection')<index('rerollCollection'));
 assert.ok(index('previousTitle')<index('skip')&&index('skip')<index('draw'));
 assert.match(html,/id="eligiblePool" data-user-collapsed="true"/);assert.match(js,/id==='eligiblePool'\?prefs\[id\]===true/);
 assert.ok(index('history')>index('eligiblePool'));
});
