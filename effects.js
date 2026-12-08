const entry=$('#entry'),aim=$('#aim'),fxButton=$('#soundFx');
entry.showModal();
run();

// The meter follows the actual first-screen assets, including the local typefaces.
const resources=[
 ...[...document.querySelectorAll('.brand img,#mask img,.emblem img')].map(img=>img.decode()),
 ...['1em Anton','1em Space','700 1em Space','1em Plex'].map(font=>document.fonts.load(font))
];
let completed=0,progress=0,leaving=false;
const loadStart=performance.now();
$('#loadingText').textContent=t('Carregando','Loading');
function meter(now){
 const time=still?1:Math.max(0,Math.min(1,(now-loadStart)/2500));
 const target=Math.round((completed/resources.length)*100);
 progress=Math.min(target,Math.floor(100*time));
 $('.meter i').style.transform='scaleX('+progress/100+')';
 $('.meter').setAttribute('aria-valuenow',progress);
 $('#percent').textContent=progress+'%';
 if(progress===100)$('#loadingText').textContent=t('Pronto para entrar','Ready to enter');
 else if(entry.open)requestAnimationFrame(meter);
}
resources.forEach(resource=>resource.catch(()=>{}).then(()=>completed++));
requestAnimationFrame(meter);

// A short, unpitched switch click for the interface. Independent of the music player.
let context,clickBuffer,sound=false;
function soundMode(on){
 try{
  if(on){
   context??=new AudioContext();
   context.resume().catch(()=>soundMode(false));
   if(!clickBuffer){
    clickBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.038),context.sampleRate);
    const data=clickBuffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.13*Math.exp(-i*7/data.length);
   }
  }
  sound=on;
 }catch{sound=false}
 fxButton.setAttribute('aria-pressed',sound);
 $('#soundFx b').textContent=sound?'ON':'OFF';
}
function clickSound(){
 if(!sound)return;
 const source=context.createBufferSource();
 source.buffer=clickBuffer;source.connect(context.destination);source.start();
}
fxButton.onclick=()=>soundMode(!sound);
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled),a'))clickSound()});
function enter(on){
 if(leaving)return;
 leaving=true;
 soundMode(on);
 if(on)start();
 function finish(){
  entry.close();entry.hidden=true;
  document.body.append(aim);run();syncRail();
  if(!location.hash&&keyboardEntry)$('.brand').focus({preventScroll:true});
 }
 if(still){finish();return}
 entry.classList.add('exiting');
 entry.addEventListener('animationend',e=>{if(e.animationName==='shutter'&&entry.open)finish()});
 setTimeout(()=>{if(entry.open)finish()},740);
}
let keyboardEntry=true;
$('#audioOn').onclick=e=>{keyboardEntry=e.detail===0;enter(true)};
$('#audioOff').onclick=e=>{keyboardEntry=e.detail===0;enter(false)};
entry.oncancel=e=>{e.preventDefault();enter(false)};

// Keep native wheel, touch and keyboard scrolling. The rail only handles thumb dragging.
const rail=$('#rail'),thumb=$('#rail i'),pointer=matchMedia('(pointer:fine) and (hover:hover) and (forced-colors:none)');
function syncRail(){
 const total=html.scrollHeight-innerHeight;
 const size=Math.min(innerHeight,Math.max(40,innerHeight**2/html.scrollHeight));
 thumb.style.height=size+'px';
 thumb.style.transform='translateY('+(total>0?scrollY/total*(innerHeight-size):0)+'px)';
 rail.style.visibility=total>0?'visible':'hidden';
}
function inputMode(){html.classList.toggle('pointer',pointer.matches);syncRail()}
inputMode();pointer.onchange=inputMode;
addEventListener('scroll',syncRail,{passive:true});
addEventListener('resize',syncRail);
new ResizeObserver(syncRail).observe(document.body);
let grab=0;
function dragRail(e){
 if(!rail.hasPointerCapture(e.pointerId))return;
 const fraction=(e.clientY-grab)/Math.max(1,innerHeight-thumb.offsetHeight);
 window.scrollTo({top:fraction*(html.scrollHeight-innerHeight),behavior:'instant'});
}
rail.onpointerdown=e=>{
 if(e.button!==0)return;
 e.preventDefault();rail.setPointerCapture(e.pointerId);
 grab=e.target===thumb?e.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2;
 dragRail(e);
};
rail.onpointermove=dragRail;
entry.append(aim);
new MutationObserver(()=>{(viewer.open?viewer:document.body).append(aim)}).observe(viewer,{attributes:true,attributeFilter:['open']});
document.addEventListener('pointermove',e=>{
 if(!pointer.matches||still||e.pointerType==='touch')return;
 aim.style.setProperty('--x',e.clientX+'px');
 aim.style.setProperty('--y',e.clientY+'px');
 if(!aim.classList.contains('visible')){
  aim.classList.add('visible');html.classList.add('tracking');
 }
 aim.classList.toggle('hot',!!e.target.closest('a,button:not(:disabled),#full,#rail,input'));
},{passive:true});
document.addEventListener('pointerdown',()=>aim.classList.add('down'));
document.addEventListener('pointerup',()=>aim.classList.remove('down'));
function hideAim(){aim.classList.remove('visible','down');html.classList.remove('tracking')}
document.addEventListener('pointerleave',hideAim);
window.addEventListener('blur',hideAim);

// A narrow band of light follows the pointer over each print.
$('#gallery').addEventListener('pointermove',e=>{
 const frame=e.target.closest('.frame');
 if(!frame||still||!pointer.matches)return;
 const rect=frame.getBoundingClientRect();
 const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
 frame.style.setProperty('--u',u*100+'%');frame.style.setProperty('--v',v*100+'%');
 frame.style.setProperty('--tilt','perspective(1000px) rotateX('+(0.5-v)*7+'deg) rotateY('+(u-0.5)*8+'deg)');
});
for(const link of document.querySelectorAll('nav a,.primary,#more,footer a')){
 link.addEventListener('pointerenter',()=>{
  if(still||!pointer.matches)return;
  link.animate([
   {textShadow:'none'},{textShadow:'3px 0 #9469ff,-2px 0 #e4ddff',translate:'-2px'},
   {textShadow:'-2px 0 #9564f4,1px 0 #f1eaff',translate:'2px'},{textShadow:'none',translate:'0'}
  ],{duration:245,easing:'steps(2)'});
 });
}

// A short split scan on the masks, then a clean silhouette.
$('#swap').addEventListener('click',()=>{
 if(still)return;
 mask.animate([
  {clipPath:'inset(0)'},{clipPath:'polygon(0 0,100% 0,100% 38%,0 38%,0 41%,100% 41%,100% 75%,0 75%,0 77%,100% 77%,100% 100%,0 100%)',translate:'-8px',filter:'contrast(1.4)'},
  {clipPath:'inset(0)',translate:'6px',filter:'contrast(1.1)'},{translate:'0'}
 ],{duration:260,easing:'steps(3)'});
});
const sections=new IntersectionObserver(entries=>{
 for(const item of entries){
  if(!item.isIntersecting)continue;
  sections.unobserve(item.target);
  if(still)continue;
  item.target.animate([{opacity:0,transform:'translateY(34px)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'none'}],{duration:720,easing:'cubic-bezier(.18,.82,.29,1)'});
 }
},{threshold:.17});
document.querySelectorAll('.section-title,.bio,.terminal,#contact h2,#contact .pair').forEach(el=>sections.observe(el));
