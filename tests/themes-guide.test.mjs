import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import '../public/js/data/themes.js';
const themes=globalThis.MatineThemes;
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
function luminance(hex){const channels=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;}
function contrast(a,b){const [lo,hi]=[luminance(a),luminance(b)].sort((a,b)=>a-b);return (hi+.05)/(lo+.05);}
test('all palette IDs are distinct; retro themes have semantic and legacy colors and readable core contrast', async()=>{
 assert.equal(themes.length,15);assert.equal(new Set(themes.map(x=>x.id)).size,15);
 const css=await read('public/styles/themes-guide.css');
 for(const t of themes.slice(7)){ assert.ok(css.includes(`:root[data-theme="${t.id}"]`)); for(const key of ['bg','panel','fg','muted','accent','accent2','border'])assert.ok(css.includes(`--${key}: ${t[key]}`)); for(const pair of [[t.fg,t.bg],[t.fg,t.panel],[t.muted,t.panel],[t.accent,t.bg]])assert.ok(contrast(...pair)>=4.5,t.id+': '+pair);}
});
test('guide targets exist in the expected page and navigation includes guide',async()=>{
 const html=await read('public/index.html');const app=await read('public/js/app.js');assert.ok(app.includes("'together', 'guide'"));assert.equal((html.match(/data-view-link="guide"/g)||[]).length,3);
 for(const match of html.matchAll(/data-guide-view="([^"]+)"(?: data-guide-target="([^"]*)")?/g)){assert.ok(html.includes(`data-view="${match[1]}"`));if(match[2])assert.ok(html.includes(`id="${match[2]}"`));}
});
