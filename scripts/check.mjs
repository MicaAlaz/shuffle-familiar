import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
async function check(dir) {
    for (const e of await readdir(dir,{withFileTypes:true})) {
        const p=dir+'/'+e.name;
        if(e.isDirectory()) await check(p);
        else if(/\.(mjs|js)$/.test(e.name)) {
            const r=spawnSync(process.execPath,['--check',p],{stdio:'inherit'});
            if(r.status!==0) process.exit(1);
        }
    }
}
for(const dir of ['src','public','tests','scripts']) await check(dir);
console.log('Sintaxis correcta');
