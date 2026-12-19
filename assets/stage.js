// The same clock drives the camera, the recorder, and Echo's gaze.
export function stage(reduce, play) {
  const $=s=>document.querySelector(s);
  const hero=$('.hero'),pin=$('.pin'),product=$('#recorder'),echo=$('#echo');
  const title=$('.hero h1'), copy=$('.pitch'),friend=$('.friend'),views=$('.views');
  const shadow=$('.floor-shadow'),surface=$('.studio'),transition=$('#transition');
  const trace=$('#transition .trace'),talk=$('#hello');
  const line=$('#transition p'),words=line.textContent.split(' ').map(w=>{
    const span=document.createElement('span');span.textContent=w;return span;
  });
  line.replaceChildren(...words.flatMap(w=>[w,' ']));
  document.querySelectorAll('.trace').forEach((node,j)=>{
    for(let i=0;i<64;i++){
      const item=document.createElement('b');
      item.style.height=9+91*Math.abs(Math.sin(i*.39+j)*Math.cos(i*1.55+.26))+'%';
      node.append(item);
    }
  });
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
  const follow=(x,to,damping,dt)=>x+(to-x)*(-Math.expm1(-damping*dt));
  // Exact critically damped step. Reversing the pointer preserves velocity at any frame rate.
  function axis(omega,rest=0){
    let position=rest,velocity=0;
    return (goal,seconds)=>{
      if(!seconds){velocity=0;return position=rest}
      const delta=position-goal,slope=velocity+omega*delta,decay=Math.exp(-omega*seconds);
      position=goal+(delta+slope*seconds)*decay;
      velocity=(velocity-omega*slope*seconds)*decay;
      return position;
    };
  }
  const tiltX=axis(14),tiltY=axis(14),lookX=axis(19,-.64),lookY=axis(19,-.22),interest=axis(14);
  let pointer=false,px=0,py=0,ex=0,ey=0,radius=1;
  let main,pet,drag=null,dt=0,last=0,t=0,frame=0,visible=true,dirty=true;
  let target=0,yaw=0,velocity=0,spin=0,speed=0,view=0,jumped=-5;
  let tour=0,prev=-1,extent=0,mobile=false;
  const photos=['front','angle','rear'],angles=[0,1.5,Math.PI],circle=Math.PI*2;
  const nearest=(a,b)=>a+Math.round((b-a)/circle)*circle;
  const pose=()=>{
    const n=((yaw%circle)+circle)%circle;
    return n<.75||n>Math.PI*1.5?0:n<2.32?1:2
  };
  function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
  function select(step){
    if(drag)return;
    view=(view+step+photos.length)%photos.length;
    const a=angles[view];
    let end=nearest(a,target);
    if((end-target)*step<-.001)end+=circle*step;
    target=end;spin=0;
    if(!main)product.querySelector('img').src='/assets/vm/'+photos[view]+'.webp';
    request();
  }
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>select(Number(b.dataset.step)));
  product.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(e.key==='ArrowLeft'?-1:1)}
  });
  product.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||tour>.27)return;
    spin=speed=velocity=0;target=yaw;
    drag={id:e.pointerId,origin:e.clientX,x:e.clientX,time:e.timeStamp,moved:false,
          scale:5.1/Math.max(250,product.clientWidth),rotation:yaw};
    product.setPointerCapture(e.pointerId);
  };
  product.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.origin;
    if(Math.abs(dx)>4)drag.moved=true;
    if(!main||!drag.moved)return;
    const delta=Math.max(.004,(e.timeStamp-drag.time)/1000);
    const v=clamp(drag.scale*(e.clientX-drag.x)/delta,-8,8);
    speed=follow(speed,v,33,delta);
    target=drag.rotation+drag.scale*dx;drag.x=e.clientX;drag.time=e.timeStamp;
    request();
  };
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;
    if(e.type==='pointerup'&&(!d.moved||!main)){select(e.clientX<d.origin?-1:1);return}
    spin=(!reduce.matches&&e.type==='pointerup'&&e.timeStamp-d.time<78)?speed:0;
    view=pose();request();
  }
  product.onlostpointercapture=product.onpointercancel=product.onpointerup=release;
  // The fixed header and the hero share a single pointer plane. No per-event layout reads.
  addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType==='touch'||!e.isPrimary||!visible)return;
    pointer=true;px=e.clientX;py=e.clientY;
    request();
  },{passive:true});
  function rest(){pointer=false;request()}
  document.documentElement.addEventListener('pointerleave',rest);
  addEventListener('blur',rest);
  reduce.addEventListener('change',rest);
  function greet(open){
    echo.setAttribute('aria-expanded',open?'true':'false');
    talk.hidden=!open;
    if(open){jumped=t;request()}
  }
  echo.onclick=()=>greet(talk.hidden);
  $('#echo-demo').onclick=()=>{greet(false);play()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!talk.hidden){greet(false);echo.focus()}});
  document.addEventListener('click',e=>{if(!talk.hidden&&!friend.contains(e.target))greet(false)});
  function fade(element,value){element.style.opacity=value}
  function project(p){
    if(prev===p)return;
    prev=p;
    const move=ease(p/.84),out=1-ease(p/.36);
    title.style.transform='translate(-50%,'+(-50-p*28)+'%)';
    fade(title,out);fade(copy,out);fade(friend,out);fade(views,out);fade(shadow,out);
    fade(surface,1-.92*move);
    friend.style.transform='translateX('+(-50+move*24)+'%)';
    copy.style.transform='translateY('+(-move*40)+'px)';
    for(const el of [copy,friend,views,product])el.inert=p>.31;
    if(!talk.hidden&&p>.1)greet(false);
    const shift=mobile?15.6:-30;
    product.style.transform='translate(-50%,-50%) translate('+(shift*move)+'vw,'+(-move*(mobile?-1:10))+'vh) scale('+(1+move*(mobile?.39:1.38))+')';
    fade(transition,ease((p-.32)*4));
    trace.style.transform='scaleY('+(1-.8*ease((p-.54)*2.3))+')';
    trace.style.opacity=1-.62*ease((p-.54)*2.3);
    words.forEach((word,i)=>{
      const amount=ease((p-.42-i*.071)*7);
      word.style.opacity=.26+.74*amount;word.style.transform='translateY('+(1-amount)*14+'px)';
    });
  }
  function draw(now){
    frame=0;
    if(document.hidden||!visible)return;
    const fixed=reduce.matches;
    dt=last?clamp((now-last)*.001,.001,.048):.0167;
    last=now;
    if(!fixed)t+=dt;
    if(dirty){
      mobile=innerWidth<=900;
      extent=hero.offsetHeight-pin.offsetHeight;
      const face=echo.getBoundingClientRect();
      ex=face.left+face.width*(.5-.24*ease(tour/.84));
      ey=face.top+face.height*.56;
      radius=Math.max(150,face.width*.65);
      main?.resize();pet?.resize();prev=-1;dirty=false;
    }
    const scrolled=extent>0?clamp(scrollY/extent):0;
    tour=fixed?0:follow(tour,scrolled,24,dt);
    if(Math.abs(tour-scrolled)<.0004)tour=scrolled;
    project(tour);
    const seconds=fixed?0:dt;
    const parallax=pointer&&!drag;
    const x=tiltX(parallax?Math.tanh((px/innerWidth-.54)*2.65):0,seconds);
    const y=tiltY(parallax?Math.tanh((py/innerHeight-.5)*2.45):0,seconds);
    const dx=(px-ex)/radius,dy=(py-ey)/radius;
    const gazeX=lookX(pointer?Math.tanh(dx):-.64,seconds);
    const gazeY=lookY(pointer?Math.tanh(dy):-.22,seconds);
    const focus=interest(!talk.hidden?1:pointer?Math.exp(-1.6*(dx*dx+dy*dy)):0,seconds);
    if(fixed){spin=velocity=0;yaw=target}
    else {
      if(!drag&&Math.abs(spin)>.015){
        const loss=Math.exp(-6.7*dt);
        target+=spin*(1-loss)/6.7;spin*=loss;view=pose();
      }
      if(drag||Math.abs(spin)>.015){
        yaw=follow(yaw,target,drag?52:36,dt);
        velocity=0;
      }else{
        // Critically damped rotation. Direction changes preserve angular velocity.
        const omega=10,offset=yaw-target,slope=velocity+omega*offset;
        const decay=Math.exp(-omega*dt);
        yaw=target+(offset+slope*dt)*decay;
        velocity=(velocity-omega*slope*dt)*decay;
      }
    }
    const zoom=ease(tour/.85),motion=fixed?0:1-ease(t/1.1);
    const angle=yaw+(nearest(.49,yaw)-yaw)*zoom-.37*motion;
    main?.render(t,x,y,angle,1,zoom);
    if(tour<.37&&pet){
      const jump=fixed?0:Math.sin(Math.PI*clamp((t-jumped)/.59))**1.6;
      pet.render(t,gazeX,gazeY,jump,focus);
    }
    if(!fixed&&(main||pet||tour!==scrolled))request();
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(!visible)pointer=false;last=0;request();
  }).observe(hero);
  function resize(){dirty=true;request()}
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',resize);reduce.addEventListener('change',resize);
  document.addEventListener('visibilitychange',()=>{last=0;request()});
  document.documentElement.classList.add('enhanced');
  request();
  if(navigator.connection?.saveData)return;
  Promise.all([import('./vm/recorder.js?v=11'),document.fonts.load('500 16px Onest','VoiceMind')]).then(([lib])=>{
    phoneScene(lib,reduce);
    main=lib.createRecorder(product,()=>product.classList.add('loaded'));
    resize();
    pet=lib.makeEcho(echo,()=>echo.classList.add('loaded'));
  }).catch(()=>request());
}

// The lower scene sleeps independently of the recorder, including while its section is offscreen.
function phoneScene(lib,reduce){
  const button=document.querySelector('#guide');
  const scene=button.closest('.phone-scene');
  const track=scene.querySelector('.trace');
  const bars=[...track.children];
  const activeBars=new Set();
  let actor,visible=false,raf=0,prev=0,t=0,mx=0,my=0,x=0,y=0,interest=0,until=-1,waved=-10;
  let entered=false,dirty=true;
  const awake=()=>visible&&!reduce.matches&&!document.hidden;
  function refresh(){
    if(!awake()){
      if(raf)cancelAnimationFrame(raf);
      raf=prev=0;
      if(reduce.matches){
        button.classList.remove('loaded');
        track.classList.remove('playing');
        button.style.removeProperty('--air');
        for(const b of bars)b.style.transform='';
      }
      return;
    }
    if(!actor){
      actor=lib.makeEcho(button,()=>button.classList.add('loaded'));
      if(!actor)return;
    }
    button.classList.add('loaded');
    track.classList.add('playing');
    if(!raf)raf=requestAnimationFrame(draw);
  }
  function draw(now){
    raf=0;
    if(!awake())return;
    if(dirty){actor.resize();dirty=false}
    const dt=prev?Math.min(.055,(now-prev)/1000):1/60;
    t+=dt;prev=now;
    const k=1-Math.exp(-9*dt);
    interest+=((entered||t<until?1:0)-interest)*k;
    x+=(mx-x)*k;y+=(my-y)*k;
    const beat=t*4*Math.PI;
    actor.perform(t,beat,x,y,interest,t-waved);
    const cursor=(t%4)/4;
    track.style.setProperty('--play',(cursor*100).toFixed(2)+'%');
    const center=Math.round(cursor*(bars.length-1));
    for(const i of activeBars){
      if(Math.abs(i-center)>6){bars[i].style.transform='';activeBars.delete(i)}
    }
    for(let i=Math.max(0,center-6);i<=Math.min(bars.length-1,center+6);i++){
      const distance=Math.abs(i-center);
      const scale=1+.64*(1-distance/6)*(.62+.38*Math.cos(beat-.48*distance));
      bars[i].style.transform='scaleY('+scale.toFixed(3)+')';
      activeBars.add(i);
    }
    raf=requestAnimationFrame(draw);
  }
  scene.addEventListener('pointermove',e=>{
    if(!awake()||e.pointerType==='touch')return;
    const rect=button.getBoundingClientRect();
    mx=Math.tanh(2.4*((e.clientX-rect.left)/rect.width-.5));
    my=Math.tanh(2.4*((e.clientY-rect.top)/rect.height-.5));
    until=t+1.4;
  });
  const greet=()=>{entered=true;if(t-waved>1.65)waved=t};
  button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')greet()});
  button.addEventListener('focus',greet);
  for(const name of ['pointerleave','blur'])button.addEventListener(name,()=>{entered=false;until=t+.25});
  addEventListener('resize',()=>{dirty=true});
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',refresh);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;refresh();
  },{threshold:.05}).observe(button);
  else {visible=true;refresh()}
}
