/* Optional, resumable welcome. Independent of watchlist and remote API availability. */
(function(g){
 const KEY='matine:welcome:v2';
 const steps=Object.freeze([
  {title:'Tu primera función',text:'Podés sortear sin una cuenta. Si conectás Trakt, Matiné puede usar tus listas y tu historial.',action:'Ver conexión a Trakt',view:'roulette',target:'guideAccount'},
  {title:'Tu cine, tus plataformas',text:'Elegí los servicios que usás. Si preferís, podés hacerlo más tarde en Mi espacio → Configuración.',action:'Configurar plataformas',view:'mySpace',target:'subscriptionsPanel'},
  {title:'Tu estilo',text:'Elegí una de las paletas retro de Matiné en Configuración → Apariencia.',action:'Elegir apariencia',view:'mySpace',target:'appearance'},
  {title:'Que empiece la función',text:'Ajustá los filtros y sorteá. Tu videoteca, actividad y ayuda están en Mi espacio.',action:'Abrir filtros',view:'roulette',target:'guideFilters'}
 ]);
 function normalize(value){return {step:Number.isInteger(value?.step)?Math.max(0,Math.min(steps.length-1,value.step)):0,status:['new','active','done'].includes(value?.status)?value.status:'new'};}
 function transition(state,event){const s=normalize(state);switch(event){case 'start':return {step:0,status:'active'};case 'resume':return {...s,status:'active'};case 'next':return s.step===steps.length-1?{...s,status:'done'}:{step:s.step+1,status:'active'};case 'back':return {step:Math.max(0,s.step-1),status:'active'};case 'finish':return {...s,status:'done'};default:return s;}}
 function mount(goView){
  const $=id=>document.getElementById(id), d=$('welcomeDialog');if(!d||d.dataset.mounted)return;d.dataset.mounted='true';
  let state=normalize();try{const saved=localStorage.getItem(KEY);state=normalize(saved?JSON.parse(saved):{status:localStorage.getItem('matine-welcome-seen')==='1'?'done':'new'});}catch{}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
  function banner(){const active=state.status==='active';$('welcomeBanner').hidden=state.status==='done';$('welcomeStart').textContent=active?'Continuar recorrido':'Empezar recorrido';$('welcomeBannerText').textContent=active?`Tu recorrido · paso ${state.step+1} de ${steps.length}`:'¿Primera vez en Matiné? Te acompañamos.';}
  function paint(){const s=steps[state.step];$('welcomeStep').textContent=`TU PRIMERA ENTRADA · ${state.step+1}/${steps.length}`;$('welcomeTitle').textContent=s.title;$('welcomeText').textContent=s.text;$('welcomeAction').textContent=s.action;$('welcomeBack').disabled=state.step===0;$('welcomeNext').textContent=state.step===steps.length-1?'Terminar':'Siguiente →';}
  function change(event){state=transition(state,event);save();banner();paint();}
  function launch(event){change(event);g.MatineExperience?.leave();if(d.open)return;if(typeof d.showModal==='function'){try{d.showModal();}catch{d.setAttribute('open','');}}else d.setAttribute('open','');$('welcomeNext').focus();}
  function close(){if(d.open){if(typeof d.close==='function')d.close();else d.removeAttribute('open');}}
  function finish(){change('finish');close();}
  $('welcomeStart').onclick=()=>launch(state.status==='active'?'resume':'start');$('welcomeReplay').onclick=()=>launch('start');$('welcomeSkip').onclick=finish;$('welcomeClose').onclick=finish;
  $('welcomePause').onclick=()=>{close();};d.addEventListener('cancel',e=>{e.preventDefault();close();});
  $('welcomeBack').onclick=()=>change('back');$('welcomeNext').onclick=()=>{change('next');if(state.status==='done')close();};
  $('welcomeAction').onclick=()=>{const s=steps[state.step];close();goView(s.view);g.MatineGuide?.openTarget(s.target);};
  banner();paint();
 }
 g.MatineOnboarding={steps,normalize,transition,mount};
})(globalThis);
