import { fail } from '../../shared/errors.mjs';
// Bounded cache: URL registry, payload budget, and concurrent downloads.
export function createImageCache({fetcher=fetch, maxEntries=20000, maxBytes=32*1024*1024, maxImage=5e6, maxActive=8}={}) {
    const entries = new Map(), payloads = new Map(), pending = new Map();
    let bytes = 0, active = 0;
    const queue = [];
    async function slot(task) {
        if(active>=maxActive) await new Promise(resolve=>queue.push(resolve)); else active++;
        try { return await task(); } finally { const next=queue.shift(); if(next) next(); else active--; }
    }
    function drop(key) { const item=payloads.get(key); if(item) { bytes-=item.bytes.length; payloads.delete(key); } }
    return {
        register(key,url) {
            entries.delete(key); entries.set(key,url);
            while(entries.size>maxEntries) { const oldest=entries.keys().next().value; entries.delete(oldest); drop(oldest); }
        },
        async get(key) {
            if(!entries.has(key)) throw fail('Imagen no disponible.',404);
            if(payloads.has(key)) { const item=payloads.get(key); payloads.delete(key); payloads.set(key,item); return item; }
            if(pending.has(key)) return pending.get(key);
            if(pending.size>=maxActive+80) throw fail('Demasiadas imágenes en carga. Reintentá.',503);
            const url=entries.get(key);
            const task=slot(async()=>{
                const r=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
                const type=r.headers.get('content-type');
                if(!r.ok || !/^image\/(?:jpeg|png|webp|gif|avif)(?:;|$)/i.test(type||'')) { await r.body?.cancel(); throw fail('Imagen no disponible.',404); }
                if(Number(r.headers.get('content-length'))>maxImage) { await r.body?.cancel(); throw fail('Imagen demasiado grande.',413); }
                const reader=r.body.getReader(), chunks=[]; let size=0;
                try { while(true) { const {done,value}=await reader.read(); if(done) break; size+=value.byteLength; if(size>maxImage) { await reader.cancel(); throw fail('Imagen demasiado grande.',413); } chunks.push(value); } } finally { reader.releaseLock(); }
                const item={bytes:Buffer.concat(chunks,size),type};
                if(entries.has(key)&&size<=maxBytes) { while(bytes+size>maxBytes && payloads.size) drop(payloads.keys().next().value); payloads.set(key,item); bytes+=size; }
                return item;
            });
            pending.set(key,task);
            try { return await task; } finally { pending.delete(key); }
        }
    };
}
