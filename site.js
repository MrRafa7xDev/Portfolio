const $=s=>document.querySelector(s);
const html=document.documentElement;
const saved=k=>{try{return localStorage.getItem(k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let en=saved('lang')==='en';
const t=(pt,eng)=>en?eng:pt;
const works=[
 ['7x Studios','7XStudios',1],
 ['Wave System','waveSystem',2],
 ['Sky Apps','skyApps',1],
 ['Complexo da Penha','complexoPenha',2],
 ['Novo Cangaço','novoCangaco',1],
 ['MrRafa7x','WallpaperPessoal',3],
 ['Wave System','waveSystem',1],
 ['Sky Apps','skyApps',2],
 ['Complexo da Penha','complexoPenha',1],
 ['MrRafa7x','logoPessoal',1],
 ['GGMAX','anuncioGGMAX',2],
 ['GGMAX V2','anuncioGGMAX2',2],
 ['Minato Bolha','minatoBolha',1],
 ['yGui Bolha','yGuiBolha',1],
 ['MrRafa Bolha','MrRafaBolha',1],
 ['Robux','tabelaDePrecosRobux',2],
 ['Blox Fruits','tabelasDePrecosBloxFruits',2]
].map(([name,file,type])=>({name,type,src:'art/'+(type===1?'logos-':'banners-')+file+'.webp'}));
const categories=()=>[t('Todos','All'),t('Logos','Logos'),t('Banners','Banners'),'Wallpaper'];
const reveal=new IntersectionObserver(entries=>{
 for(const item of entries){
  if(!item.isIntersecting)continue;
  reveal.unobserve(item.target);
  if(still)continue;
  item.target.animate([{clipPath:'inset(0 0 98% 0)'},{clipPath:'inset(0)'}],{duration:820,easing:'cubic-bezier(.18,.79,.21,1)'});
 }
},{threshold:.08});
let filter=0,all=false,visible=[],current=0;
function gallery(){
 const collection=filter?works.filter(w=>w.type===filter):works;
 visible=all||filter?collection:collection.slice(0,6);
 $('#filters').innerHTML=categories().map((name,i)=>'<button aria-pressed="'+(i===filter)+'">'+name+'</button>').join('');
 $('#gallery').innerHTML=visible.map((w,i)=>'<button data-index="'+i+'" class="card '+(w.type===1?'logo':'')+'"><span class="frame"><img loading="lazy" src="'+w.src+'" alt=""></span><span class="caption">'+w.name+'<small>'+category(w)+'</small></span></button>').join('');
 $('#more').hidden=!!filter;
 reveal.disconnect();
 document.querySelectorAll('.card .frame').forEach(el=>reveal.observe(el));
 $('#more').textContent=all?t('Mostrar seleção','Show selection'):t('Ver todos os 17 trabalhos','View all 17 works');
}
function category(w){return w.type===1?t('Logotipo','Logo'):w.type===2?'Banner':'Wallpaper'}
$('#filters').onclick=e=>{
 if(!e.target.matches('button'))return;
 const i=[...e.currentTarget.children].indexOf(e.target);
 filter=i;all=true;gallery();$('#filters').children[i].focus({preventScroll:true});
};
$('#more').onclick=()=>{
 all=!all;gallery();
 if(!all)$('#work').scrollIntoView();
 else $('#gallery').children[6].focus();
};
const viewer=$('#viewer');
function openArt(id){
 current=(id+visible.length)%visible.length;
 const w=visible[current];
 $('#full').src=w.src;$('#full').alt=w.name;
 $('.picture').classList.remove('zoom');
 $('#artName').textContent=w.name;
 $('#category').textContent=category(w);
 $('#position').textContent=(current+1)+' / '+visible.length;
 $('.pager').hidden=visible.length<2;
 if(!viewer.open)viewer.showModal();
}
$('#gallery').onclick=e=>{const b=e.target.closest('button');if(b)openArt(+b.dataset.index)};
$('#close').onclick=()=>viewer.close();
$('#prev').onclick=()=>openArt(current-1);
$('#next').onclick=()=>openArt(current+1);
viewer.onkeydown=e=>{
 if(e.key==='ArrowLeft')openArt(current-1);
 if(e.key==='ArrowRight')openArt(current+1);
};
$('#full').onclick=({currentTarget:img})=>{
 const box=$('.picture');
 if(!img.naturalHeight)return;
 img.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
 box.classList.toggle('zoom');
 box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2);
};
let touch;
viewer.ontouchstart=e=>touch=e.touches[0].clientX;
viewer.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-touch;
 if(Math.abs(dx)>65&&!$('.picture').classList.contains('zoom'))openArt(current-Math.sign(dx));
};
function menu(open){
 $('header').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',String(open));
 $('main').inert=open;$('footer').inert=open;$('#player').inert=open;
}
$('#menu').onclick=()=>menu(!$('header').classList.contains('open'));
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header').classList.contains('open')){menu(false);$('#menu').focus()}});
matchMedia('(max-width:700px)').onchange=()=>menu(false);
const pref=matchMedia('(prefers-reduced-motion: reduce)');
let still=pref.matches||saved('paused')==='1';
let flip=false,px=0,py=0,x=0,y=0,clock=0,last=0,frame=0;
const hero=$('#home'),mask=$('#mask'),dust=$('#dust'),ctx=dust.getContext('2d');
const stars=Array.from({length:290},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
function resize(){
 dust.width=hero.clientWidth;dust.height=hero.clientHeight;
 paint();
}
function paint(){
 const w=dust.width,h=dust.height,scroll=Math.min(1,window.scrollY/h);
 const tick=still?0:clock;
 ctx.clearRect(0,0,w,h);
 for(const [u,v,r,a] of stars){
  const xx=(u*w+x*13*r+w)%w, yy=(v*h-tick*(2+r*5)+y*9*r+h*1000)%h;
  ctx.fillStyle='rgba(217,205,255,'+(.08+r*.38+.07*Math.sin(a+tick))+')';
  ctx.fillRect(xx,yy,.4+r*1.25,.4+r*1.25);
 }
 mask.style.transform=still?'none':`translate(${x*13}px,${y*10+Math.sin(tick*1.25)*6+scroll*85}px) rotate(${x*3}deg)`;
}
function render(now){
 const dt=Math.min((now-last)/1000,.05);
 if(dt>=.022){
  last=now;clock+=dt;
  x+=(px-x)*.09;y+=(py-y)*.09;
  paint();
 }
 frame=requestAnimationFrame(render);
}
function run(){
 cancelAnimationFrame(frame);
 if(still){x=y=0;paint()}
 else if(!document.hidden&&hero.getBoundingClientRect().bottom>0&&!viewer.open&&!$('#entry').open)frame=requestAnimationFrame(render);
}
new IntersectionObserver(run).observe(hero);
document.addEventListener('visibilitychange',run);
new MutationObserver(run).observe(viewer,{attributes:true,attributeFilter:['open']});
hero.onpointermove=e=>{px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1};
hero.onpointerleave=()=>{px=py=0};
$('#swap').onclick=()=>{
 flip=!flip;mask.classList.toggle('reversed',flip);$('#swap').setAttribute('aria-pressed',String(flip));run();
};
function motion(){
 html.classList.toggle('still',still);
 if(still)document.getAnimations().filter(a=>a.effect?.target?.closest('main,nav,footer')).forEach(a=>a.cancel());
 $('#motion').setAttribute('aria-label',still?t('Ativar movimento','Enable motion'):t('Pausar movimento','Pause motion'));
 $('#motion').title=$('#motion').ariaLabel;
 $('#motion path').setAttribute('d',still?'M7 4l12 8-12 8Z':'M8 5v14M16 5v14');
 run();
}
$('#motion').onclick=()=>{still=!still;save('paused',still?'1':'0');motion()};
pref.onchange=e=>{still=e.matches||saved('paused')==='1';motion()};
window.addEventListener('resize',resize);
const code=$('#code');
function profile(){
 const lines=['const '+t('perfil','profile')+' = {','  '+t('nome','name')+': "MrRafa7x",','  backend: ["C#", "Python", "MySQL"],','  web: ["HTML", "CSS", "JS"],','  design: ["Photoshop", "Premiere"],','  '+t('estudando: "Modelagem 3D no Blender"','learning: "3D modeling in Blender"'),'};','▌'];
 code.innerHTML=lines.map((l,i)=>'<div><small aria-hidden="true">0'+(i+1)+'</small><span>'+l.replace(/"[^"]*"|const/g,m=>'<b>'+m+'</b>')+'</span></div>').join('');
}
new IntersectionObserver(([entry],obs)=>{
 if(!entry.isIntersecting)return;
 if(!still)[...code.querySelectorAll('span')].forEach((row,i)=>row.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:340,delay:i*260,easing:'steps(28)',fill:'backwards'}));
 obs.disconnect();
},{threshold:.4}).observe(code);
function language(){
 html.lang=en?'en':'pt-BR';
 document.querySelectorAll('[data-en]').forEach(el=>{
  el.dataset.pt??=el.textContent;el.textContent=en?el.dataset.en:el.dataset.pt;
 });
 document.querySelectorAll('.lang button').forEach(el=>el.setAttribute('aria-pressed',String((el.lang==='en')===en)));
 for(const [sel,pt,eng] of [['#filters','Filtros','Filters'],['#close','Fechar','Close'],['#prev','Anterior','Previous'],['#next','Próximo','Next'],['.seek input','Tempo','Time']])$(sel).setAttribute('aria-label',t(pt,eng));
 gallery();profile();motion();document.dispatchEvent(new Event('language'));
}
$('.lang').onclick=e=>{if(e.target.lang){en=e.target.lang==='en';save('lang',en?'en':'pt');language()}};
resize();language();
let copyTimer;
$('#copyNick').onclick=async()=>{
 const label=$('#copyNick span');
 clearTimeout(copyTimer);
 let copied=false;
 try{await navigator.clipboard.writeText('mrrafa7x');copied=true}
 catch{
  const field=document.createElement('textarea');
  field.value='mrrafa7x';field.style.cssText='position:fixed;top:0;opacity:0';
  document.body.append(field);field.select();
  try{copied=document.execCommand('copy')}catch{}
  field.remove();$('#copyNick').focus({preventScroll:true});
 }
 label.textContent=copied?t('Copiado!','Copied!'):'mrrafa7x';
 if(!copied){const sel=getSelection();sel.selectAllChildren(label)}
 copyTimer=setTimeout(()=>label.textContent=t(label.dataset.pt,label.dataset.en),copied?2000:7500);
};
