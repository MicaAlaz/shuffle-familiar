/* Welcome edits the real preference controls in place, then restores their DOM positions. */
(function(g){
 const KEY='matine:welcome:v3', PANELS=['subscriptionsPanel','appearance','contentPreferences'];
 function initialStatus(saved,previous){return saved==='done'||previous?.status==='done'?'done':'new';}
 let refresh=()=>{}, ready=()=>{};
 function mount(config){
  const $=id=>document.getElementById(id),d=$('welcomeDialog');if(!d||d.dataset.mounted)return;d.dataset.mounted='true';
  let done=false,started=false,moved=[];try{done=initialStatus(localStorage.getItem(KEY),JSON.parse(localStorage.getItem('matine:welcome:v2')||'null'))==='done';}catch{}
  function banner(){$('welcomeBanner').hidden=done;$('welcomeBannerText').textContent='¿Primera vez en Matiné? Configurá tu experiencia en un solo lugar.';$('welcomeStart').textContent='Preparar mi Matiné';}
  function mark(){done=true;try{localStorage.setItem(KEY,'done');}catch{}banner();}
  function restore(){for(const {panel,marker,open} of moved){marker.replaceWith(panel);panel.open=open;}moved=[];}
  function close(){if(d.open)d.close();restore();}
  function finish(){config.setOnly($('welcomeOnly').checked);mark();close();}
  function launch(){if(d.open)return;g.MatineExperience?.leave();for(const id of PANELS){const panel=$(id),marker=document.createComment('welcome:'+id);panel.before(marker);moved.push({panel,marker,open:panel.open});$('welcomeSettings').append(panel);panel.open=id==='subscriptionsPanel'||id==='appearance';}$('welcomeOnly').checked=config.getOnly();refresh();d.showModal();$('welcomeNext').focus();}
  refresh=()=>{const a=config.account();$('welcomeAction').hidden=a.connected||a.demo||!a.configured;$('welcomeAccountNote').textContent=a.connected?'Trakt conectado.':a.configured?'Trakt es opcional: conectalo para usar tus listas e historial.':'Podés explorar sin cuenta.';};
  ready=()=>{if(started)return;started=true;refresh();banner();};
  $('welcomeStart').onclick=launch;$('welcomeReplay').onclick=launch;$('welcomeSkip').onclick=mark;
  $('welcomeNext').onclick=()=>{finish();config.goView('roulette');};$('welcomeAction').onclick=()=>{finish();config.connect();};$('welcomeClose').onclick=()=>{finish();};d.addEventListener('cancel',e=>{e.preventDefault();finish();});d.addEventListener('close',restore);banner();refresh();
 }
 g.MatineOnboarding={mount,initialStatus,updateAccount:()=>refresh(),ready:()=>ready()};
})(globalThis);
