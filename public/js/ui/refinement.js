(function(){
 const items={eligiblePool:'Mostrar muestra de títulos elegibles',guideFilters:'Filtros del sorteo',quickPreset:'Selector de ánimo',nationalResult:'Resultado de cine por país',seasonResult:'Resultado de temporada',nationalCinema:'Cine por país',seasonCinema:'Temporadas',cinemaFeature:'Cartelera',sagaSuggestion:'Resultado de colección',groupPanel:'Detalle de colección'};
 const controls=new Map();
 const key='matine:visible-sections:v1'; let prefs={}; try{prefs=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
 function apply(id,on){ const node=document.getElementById(id),el=id==='quickPreset'?node?.closest('.quick-discovery'):node;if(el)el.dataset.userCollapsed=String(!on); }
 // Approved assets may be registered here after checking each brand's usage rules.
 const approvedBrands={};
 function decorateBrands(root){for(const el of root.querySelectorAll('a,button')){if(el.querySelector('img, .brand-inline-logo'))continue;const name=Object.keys(approvedBrands).find(n=>el.textContent.toLowerCase().includes(n.toLowerCase()));if(!name)continue;const img=document.createElement('img');img.className='brand-inline-logo';img.alt='';img.src=approvedBrands[name];img.onerror=()=>img.remove();el.prepend(img);}}
 function mount(){ decorateBrands(document); for(const host of document.querySelectorAll('[data-visibility-options]')) {for(const [id,label] of Object.entries(items)){if((host.dataset.visibilityOptions==='collections')!==(['sagaSuggestion','groupPanel'].includes(id)))continue;const row=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=id==='eligiblePool'?prefs[id]===true:prefs[id]!==false;controls.set(id,c);row.append(c,document.createTextNode(label));host.append(row);apply(id,c.checked);c.onchange=()=>{prefs[id]=c.checked;apply(id,c.checked);try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}};}}
 const drawIds=['draw','nationalDraw','seasonDraw','discoverSaga'];for(const id of drawIds){const b=document.getElementById(id);if(!b)continue;b.addEventListener('click',()=>{queueMicrotask(()=>{if(b.disabled)b.dataset.loading='true';});});new MutationObserver(()=>{if(!b.disabled)delete b.dataset.loading;}).observe(b,{attributes:true,attributeFilter:['disabled']});}
 document.addEventListener('click',e=>{for(const d of document.querySelectorAll('.genre-picker[open]'))if(!d.contains(e.target))d.open=false;});
 }
 globalThis.MatineRefinement={reveal(id){const c=controls.get(id);if(c&&!c.checked){c.checked=true;c.onchange();}else apply(id,true);}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
