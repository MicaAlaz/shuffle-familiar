import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read = path => readFile(new URL('../'+path,import.meta.url),'utf8');
test('welcome appearance uses scoped compact grid without nested scrolling',async()=>{const css=await read('public/styles/videoclub.css');assert.match(css,/#welcomeSettings #appearance\{display:block/);assert.match(css,/#welcomeSettings #appearance .theme-choices\{[^}]*repeat\(3,minmax\(0,1fr\)\)[^}]*overflow:visible/);assert.match(css,/#welcomeSettings #appearance .theme-heading select[^}]*display:none/);});
test('explore distinguishes dynamic shelves and offers independent pagination',async()=>{const html=await read('public/index.html'),js=await read('public/js/app.js');assert.match(html,/id="moreSagaGroups"/);assert.match(html,/id="moreDirectorGroups"/);assert.doesNotMatch(html,/id="universeShelf"|value="universe"/);assert.match(js,/moreSagaGroups'\)\.onclick = \(\) => browseSection\('sagas'\)/);assert.match(js,/moreDirectorGroups'\)\.onclick = \(\) => browseSection\('directors'\)/);assert.match(js,/if \(reset\) \{ section.page = 0; shelf.replaceChildren\(\)/);});
