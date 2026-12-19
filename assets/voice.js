import {stage} from './stage.js?v=11';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const header=$('.header'), burger=$('.burger');
// Use the stationary link, not the bouncing portrait, as the pointer reference.
const brand=header.querySelector('.logo'),mark=brand.querySelector('.echo-mark');
brand.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType==='touch')return;
  const r=brand.getBoundingClientRect(),size=mark.clientWidth;
  const horizontal=(e.clientX-r.left)/size-.5,vertical=(e.clientY-r.top)/r.height-.5;
  mark.style.setProperty('--eye-x',(-2.2+3.45*Math.tanh(3*horizontal)).toFixed(2)+'px');
  mark.style.setProperty('--eye-y',(1.1+4.4*Math.tanh(3*vertical)).toFixed(2)+'px');
},{passive:true});
function menu(open) {
  burger.setAttribute('aria-expanded',String(open));
  header.classList.toggle('open',open);
}
burger.addEventListener('click',()=>menu(!header.classList.contains('open')));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);burger.focus()}});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))menu(false)});
function head(){header.classList.toggle('scrolled',window.scrollY>30)}
addEventListener('scroll',head,{passive:true});head();
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(item=>{
   if(item.isIntersecting){item.target.classList.add('in');reveal.unobserve(item.target)}
 }),{rootMargin:'0px 0px 50px 0px'});
 $$('.reveal').forEach(el=>reveal.observe(el));
 document.body.classList.add('ready');
}
// Offline demo timeline. No microphone permission, recordings or external services.
const anim=$('#animate'),lines=$$('#transcript p');
const bars=Array.from({length:64},(_,i)=>{
 const bar=document.createElement('b');
 bar.style.height=(5+36*Math.abs(Math.sin(i*.41)*Math.cos(i*2.2)))+'px';
 $('.bars').append(bar);return bar;
});
let playing=false,offset=0,started=0,timer;
function tab(id){
 $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.tab)));
 $$('.sheet').forEach(s=>s.hidden=s.id!==id);
}
function paint(){
 $('#elapsed').textContent='00:0'+Math.floor(offset/1000);
 lines.forEach((p,i)=>p.classList.toggle('active',Math.floor(offset/3000)===i&&offset>0));
 bars.forEach((b,i)=>b.classList.toggle('passed',i<offset/9000*bars.length));
}
function stop(){
 playing=false;clearInterval(timer);
 anim.setAttribute('aria-label',offset&&offset<9000?'Продолжить демо':'Запустить демо');
 anim.querySelector('use').setAttribute('href','#play');
}
function start(reset=true){
 $('#replay').lastChild.textContent='Показать ещё раз';
 if(reset||offset>=9000)offset=0;
 stop();tab('transcript');paint();started=performance.now()-offset;playing=true;
 anim.setAttribute('aria-label','Остановить демо');anim.querySelector('use').setAttribute('href','#pause');
 timer=setInterval(()=>{offset=Math.min(9000,performance.now()-started);paint();if(offset===9000){stop();tab('quotes')}},70);
}
anim.onclick=()=>playing?stop():start(false);
$('#replay').onclick=()=>{if(innerWidth<=900)$('#demo').scrollIntoView({block:'center'});start()};
$('#show').addEventListener('click',e=>{e.preventDefault();start();(innerWidth<=900?$('#demo'):$('#how')).scrollIntoView({block:'center'})});
$$('.tabs button').forEach(b=>b.onclick=()=>{stop();tab(b.dataset.tab)});
$$('.parts details').forEach((el,i)=>el.addEventListener('toggle',()=>{
 if(!el.open)return;
 $$('.parts details').forEach(o=>{if(o!==el)o.open=false});
 const img=$('#detail img');
 img.src='/assets/vm/'+el.dataset.img+'.webp';
 img.alt=['Диктофон сбоку','Диктофон спереди','Клипса на обратной стороне диктофона'][i]+' — концепт';

 if(!reduce.matches)img.animate([{transform:'translateY(10px) rotate(-5deg)',opacity:.3},{transform:'none',opacity:1}],{duration:470,easing:'ease-out'});
}));

// Keep bookmarks to the former Android section working.
if(location.hash==='#download')location.replace('#app');
const openExample=()=>$('#show').click();
$('#guide').addEventListener('click',openExample);
stage(reduce,openExample);

const copyAddress=$('#copy-email'),address=$('#address'),confirmation=$('.copied');
if(navigator.clipboard?.writeText)copyAddress.hidden=false;
let clearCopyNotice;
copyAddress.addEventListener('click',async()=>{
 clearTimeout(clearCopyNotice);
 try{
   await navigator.clipboard.writeText(address.textContent);
   confirmation.textContent='Адрес скопирован';
 }catch{
   const range=document.createRange();
   range.selectNodeContents(address);
   const selection=window.getSelection();
   selection.removeAllRanges();selection.addRange(range);
   confirmation.textContent='Скопируйте выделенный адрес';
 }
 clearCopyNotice=setTimeout(()=>confirmation.textContent='',3200);
});
