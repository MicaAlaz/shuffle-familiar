import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import '../public/js/ui/onboarding.js';
const {steps,normalize,transition}=globalThis.MatineOnboarding;
test('welcome is optional, bounded and resumable; only finish or last next complete it',()=>{
 let s=transition(null,'start');assert.deepEqual(s,{step:0,status:'active'});
 s=transition(s,'next');assert.equal(s.step,1);assert.equal(transition(s,'resume').step,1);
 assert.deepEqual(transition(s,'action'),s);assert.deepEqual(transition(s,'pause'),s);
 assert.equal(transition(s,'back').step,0);assert.equal(transition(s,'finish').status,'done');
 for(let i=1;i<steps.length;i++)s=transition(s,'next');assert.equal(s.status,'done');assert.deepEqual(transition(s,'start'),{step:0,status:'active'});
});
test('welcome ignores corrupt stored state',()=>{assert.deepEqual(normalize({step:999,status:'invalid'}),{step:steps.length-1,status:'new'});assert.deepEqual(normalize({step:'1'}),{step:0,status:'new'});});
test('all tour targets and moved activity elements are unique and in the right panel',async()=>{
 const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');const activity=html.slice(html.indexOf('id="profileActivity"'),html.indexOf('id="profileSettings"'));
 for(const id of ['nationalCount','nationalProgress','nationalWatched','eligible','active','watched','homeDashboard','activityCountry']){assert.ok(activity.includes(`id="${id}"`),id);assert.equal(html.split(`id="${id}"`).length,2,id);}
 for(const {target} of steps)assert.equal(html.split(`id="${target}"`).length,2,target);
 assert.ok(html.indexOf('id="welcomeBanner"')<html.indexOf('id="roulette"'));assert.match(html,/src="onboarding.js"/);assert.match(html,/href="\/privacidad.html"/);
});
