/* Shared presentation helpers: no credentials or personal data stored. */
(function(global){
  const palettes = new Map();
  function palette(url) {
    if (palettes.has(url)) return palettes.get(url);
    const promise = new Promise(resolve => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onerror = () => resolve(null); setTimeout(()=>resolve(null),8000);
      img.onload = () => { try {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
        const ctx = canvas.getContext('2d', {willReadFrequently:true}); ctx.drawImage(img,0,0,32,32);
        const data = ctx.getImageData(0,0,32,32).data, bins = new Map();
        for(let i=0;i<data.length;i+=4){ const [r,g,b,a]=data.slice(i,i+4), max=Math.max(r,g,b), min=Math.min(r,g,b); if(a<200||max<40||min>220||max-min<25)continue; const key=[r,g,b].map(v=>Math.floor(v/32)).join(','); const entry=bins.get(key)||{n:0,r:0,g:0,b:0}; entry.n++;entry.r+=r;entry.g+=g;entry.b+=b;bins.set(key,entry); }
        const best=[...bins.values()].sort((a,b)=>b.n-a.n)[0]; if(!best)return resolve(null);
        const rgb=['r','g','b'].map(k=>Math.round(best[k]/best.n)); const light=0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2]; const adjusted=rgb.map(v=>Math.round(light<105?v+(255-v)*.32:v)); resolve(`rgb(${adjusted.join(',')})`);
      } catch { resolve(null); } }; img.src=url;
    }); if(palettes.size>=200)palettes.delete(palettes.keys().next().value); palettes.set(url,promise); return promise;
  }
  function applyPalette(node,url){ palette(url).then(color=>{if(color){node.style.setProperty('--progress-color',color);node.dataset.paletteSource='cover';}else node.dataset.paletteSource='fallback';}); }
  function skeleton(node){const el=document.createElement('div');el.className='loading-skeleton';el.setAttribute('aria-hidden','true');node.append(el);return el;}
  function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
  function mediaCard(x,{state='',open}={}){const card=node('button','title-search-card national-film');card.type='button';const art=node('div','title-search-art');if(x.poster){const img=node('img');img.src=x.poster;img.alt='';img.loading='lazy';img.onerror=()=>{img.remove();art.textContent='Sin póster';};art.append(img);}else art.textContent='Sin póster';const copy=node('div','title-search-copy');copy.append(node('strong','',x.title),node('span','small muted',String(x.year||'')));if(state){card.classList.toggle('is-seen',state!=='Pendiente');copy.append(node('span','tiny media-state'+(state==='Pendiente'?' pending':''),state));}card.append(art,copy);card.onclick=()=>open?.(x,card);return card;}
  function discoveryCard(box,x,{card,open,after}={}){box.replaceChildren();box.hidden=false;const art=card?card(x):mediaCard(x,{open});art.onclick=()=>open?.(x,art);const copy=node('div','national-copy');copy.append(node('strong','',x.title),node('p','small muted',[x.year,x.runtime?x.runtime+' min':'',x.rating?'★ '+Number(x.rating).toFixed(1):''].filter(Boolean).join(' · ')),node('p','small',x.overview||'Sin sinopsis disponible.'));const actions=node('div','season-result-actions'),detail=node('button','secondary','Ver ficha');detail.type='button';detail.onclick=()=>open?.(x,detail);actions.append(detail);copy.append(actions);after?.(copy,x);if(global.MatineExperience)copy.append(global.MatineExperience.ticket(x));box.append(art,copy);}
  global.MatineUI={applyPalette,skeleton,mediaCard,discoveryCard};
})(globalThis);
