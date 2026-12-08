const deck=$('#deck'),toggle=$('#playerToggle'),seek=$('.seek input');
const queue=$('#queue'),queueButton=$('#showQueue');
const sessions={};
let languageKey,player,index=0,shuffle=false;
const icons={
 shuffle:'M3 6h3c4 0 7 12 11 12h4m-3-3 3 3-3 3M3 18h3c1.5 0 2.5-1.6 4-4M14 9q2-3 4-3h3m-3-3 3 3-3 3',
 prev:'M5 5v14m14-14L8 12l11 7Z',play:'M7 4v16l12-8Z',pause:'M8 5v14m8-14v14',
 next:'M19 5v14M5 5l11 7-11 7Z',repeat:'M3 11V9a3 3 0 0 1 3-3h14l-3-3m0 6 3-3M21 13v2a3 3 0 0 1-3 3H4l3-3m0 6-3-3'
};
const list=()=>tracks[languageKey];
const stamp=v=>Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00';
function controls(){
 toggle.classList.toggle('playing',!player.paused);
 const labels={shuffle:t('Aleatório','Shuffle'),prev:t('Anterior','Previous'),play:t('Reproduzir','Play'),pause:t('Pausar','Pause'),next:t('Próxima','Next'),repeat:t('Repetir','Repeat')};
 const active=document.activeElement?.dataset.control;
 $('#controls').innerHTML=['shuffle','prev',player.paused?'play':'pause','next','repeat'].map(key=>{
 const state=key==='shuffle'?shuffle:key==='repeat'?player.loop:null;
 return '<button data-control="'+key+'" title="'+labels[key]+'" aria-label="'+labels[key]+'" '+(state===null?'':'aria-pressed="'+state+'" ')+(list().length?'':'disabled')+'><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg></button>';
 }).join('');
 if(active)($('#controls [data-control="'+active+'"]')||$('#controls button:nth-child(3)')).focus({preventScroll:true});
}
function updateTime(){
 const available=!!list().length;
 $('#elapsed').textContent=stamp(available?player.currentTime:0);$('#length').textContent=stamp(available?player.duration:0);
 seek.disabled=!available||!Number.isFinite(player.duration)||!player.duration;
 seek.value=seek.disabled?0:player.currentTime/player.duration*100;
 seek.style.setProperty('--played',seek.value+'%');
}
function renderTrack(){
 const track=list()[index];
 queueButton.hidden=!track;
 if(!track)showQueue(false);
 queueButton.querySelector('span').textContent=track?t('Faixa ','Track ')+(index+1)+' / '+list().length:'';
 for(const item of queue.children)item.setAttribute('aria-current',String(+item.dataset.track===index));
 $('#songName').textContent=track?.title||t('Nenhuma faixa disponível','No tracks available');
 $('#artist').textContent=track?.artist||'MrRafa7x';
 const cover=$('#cover');
 cover.alt=track?.cover?t('Capa de ','Cover of ')+track.title+' — '+track.artist:'';
 cover.classList.toggle('album',!!track?.cover);
 cover.onerror=()=>{
  cover.onerror=null;
  cover.alt='';
  cover.classList.remove('album');
  cover.src='assets/7x.svg';
 };
 cover.src=track?.cover||'assets/7x.svg';
 controls();updateTime();
}
function loadTrack(i,play){
 if(!list().length)return;
 index=(i+list().length)%list().length;
 player.pause();
 player.replaceChildren();
 player.load();
 renderTrack();
 if(play)start();
}
function start(){
 if(!list()[index])return;
 const source=player;
 if(!source.childElementCount){
  const track=list()[index];
  const formats=[[track.opus,'audio/ogg; codecs="opus"'],[track.src,'audio/mpeg']];
  for(const [url,type] of formats){
   if(!url)continue;
   const candidate=document.createElement('source');
   candidate.type=type;
   candidate.src=url;
   source.append(candidate);
  }
 }
 $('#artist').textContent=list()[index].artist;
 source.play().catch(err=>{
  if(source===player&&err.name!=='AbortError')$('#artist').textContent=t('Áudio indisponível','Audio unavailable');
 });
}
function advance(){loadTrack(shuffle&&list().length>1?index+1+Math.floor(Math.random()*(list().length-1)):index+1,true)}
$('#controls').onclick=e=>{
 switch(e.target.closest('button')?.dataset.control){
 case 'shuffle':shuffle=!shuffle;break;
 case 'prev':loadTrack(index-1,true);break;
 case 'play':start();break;
 case 'pause':player.pause();break;
 case 'next':advance();break;
 case 'repeat':player.loop=!player.loop;break;
 }
 controls();
};
seek.oninput=()=>{if(player.duration)player.currentTime=player.duration*seek.value/100};
function showQueue(open){
 queue.hidden=!open;queueButton.setAttribute('aria-expanded',String(open));
 if(open)queue.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
}
function renderQueue(){
 queue.replaceChildren();
 list().forEach((track,i)=>{
  const item=document.createElement('button');
  item.dataset.track=i;
  item.textContent=track.number+'   '+track.title;
  item.onclick=()=>{loadTrack(i,true);showQueue(false);queueButton.focus({preventScroll:true})};
  queue.append(item);
 });
}
queueButton.onclick=()=>showQueue(queue.hidden);
function showDeck(open){deck.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(!open)showQueue(false)}
toggle.onclick=()=>showDeck(deck.hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#player'))showDeck(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!deck.hidden){showDeck(false);toggle.focus()}});
function switchPlaylist(){
 const next=en?'en':'pt';
 if(next===languageKey){renderTrack();return}
 const playing=!!player&&!player.paused&&!player.ended;
 if(player){
  sessions[languageKey]={player,index,playing,shuffle};
  player.pause();
 }
 languageKey=next;
 const savedSession=sessions[next];
 player=savedSession?.player??new Audio();
 index=savedSession?.index??0;
 shuffle=savedSession?.shuffle??false;
 if(!savedSession){
  player.preload='none';
  player.volume=.35;
  player.ontimeupdate=player.ondurationchange=updateTime;
  player.onplay=player.onpause=controls;
  player.onended=event=>{if(event.target===player)advance()};
 }
 showQueue(false);
 renderQueue();
 renderTrack();
 if(savedSession?.playing??playing)start();
}
document.addEventListener('language',switchPlaylist);
switchPlaylist();
