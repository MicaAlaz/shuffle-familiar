(function(global){
const key=x=>`${x.type}:${x.id}`;
const identity=x=>x.tmdb?`${x.type}:tmdb-${x.tmdb}`:key(x);
const hasSeen=(x,watched)=>watched.has(key(x))||watched.has(identity(x));
function unique(sources){const map=new Map();for(const source of sources){for(const item of source.items||[]){if(!['movie','show'].includes(item.type)||item.id==null)continue;const k=identity(item);if(map.has(k)){map.get(k).sources.push(source.name);}else map.set(k,{...item,sources:[source.name]});}}return [...map.values()];}
function candidates(items,filters,watched,excluded){return items.filter(x=>(filters.type==='all'||x.type===filters.type)&&(!filters.unseen||!hasSeen(x,watched))&&(!filters.genre||x.genres?.includes(filters.genre))&&(!filters.runtime||(x.type==='movie'&&Number(x.runtime)>0&&x.runtime<=filters.runtime))&&(!filters.rating||Number(x.rating)>=filters.rating)&&!excluded.has(key(x)));}
function resumeCandidates(items,days,now=Date.now()){return items.filter(x=>{const r=x.resume,last=Date.parse(r?.lastWatched);return x.type==='show'&&r&&r.watched>0&&r.aired>r.watched&&Number.isFinite(last)&&now-last>=days*86400000;});}
function nextUnseen(items,watched){return items.find(x=>!hasSeen(x,watched))||null;}
function pick(items,random=Math.random){return items.length?items[Math.floor(random()*items.length)]:null;}
global.ShuffleLogic={key,unique,candidates,resumeCandidates,nextUnseen,pick,hasSeen,identity};
})(typeof globalThis!=='undefined'?globalThis:this);
