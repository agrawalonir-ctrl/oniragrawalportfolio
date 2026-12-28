const nav=document.querySelector('#main-nav');
const menu=document.querySelector('.menu-toggle');
menu?.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'×':'☰';
});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded','false');
  if(menu)menu.textContent='☰';
}));

const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealEls=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target);}
  }),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
  revealEls.forEach(el=>revealObserver.observe(el));
}else revealEls.forEach(el=>el.classList.add('in-view'));

document.documentElement.dataset.motion='ready';

const video=document.querySelector('[data-scroll-video]');
const videoWrap=video?.closest('.reel-video-wrap');
// Start the reel when it enters the viewport and pause it when the visitor scrolls away.
// Muted autoplay is required by iOS, Android and most desktop browser policies.
if(video){
  video.muted=true;
  video.defaultMuted=true;
  video.playsInline=true;
  video.volume=1;
  const playInView=()=>{
    const attempt=video.play();
    if(attempt?.catch)attempt.catch(()=>{});
  };
  if('IntersectionObserver' in window){
    const videoObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting && entry.intersectionRatio>=0.5){
          playInView();
        }else if(!entry.isIntersecting){
          video.pause();
        }
      });
    },{threshold:[0,0.5,0.75]});
    videoObserver.observe(video);
  }else{
    playInView();
  }
  video.addEventListener('play',()=>videoWrap?.classList.add('is-playing'));
  video.addEventListener('pause',()=>videoWrap?.classList.remove('is-playing'));
}

// GSAP is progressive enhancement: the page remains fully usable without the CDN.
window.addEventListener('load',()=>{
  if(reduceMotion || !window.gsap || !window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.timeline-item,.capability-list span,.footer-col').forEach((el,i)=>{
    gsap.from(el,{y:22,opacity:0,duration:.65,delay:(i%4)*.04,ease:'power3.out',
      scrollTrigger:{trigger:el,start:'top 92%',once:true}});
  });
  gsap.utils.toArray('.section-head').forEach(el=>{
    gsap.from(el,{opacity:0,x:-18,duration:.7,ease:'power2.out',
      scrollTrigger:{trigger:el,start:'top 94%',once:true}});
  });
});


// Count-up figures: animate once when the case-study metrics enter the viewport.
const countEls=document.querySelectorAll('[data-count]');
const formatCount=(value,el)=>{
  const decimals=Number(el.dataset.decimals||0);
  const rounded=decimals?value.toFixed(decimals):Math.round(value).toLocaleString('en-IN');
  const formatted=el.dataset.pad?String(Math.round(value)).padStart(Number(el.dataset.pad),'0'):rounded;
  return (el.dataset.prefix||'')+formatted+(el.dataset.suffix||'');
};
const runCount=el=>{
  if(el.dataset.counted)return;
  el.dataset.counted='true';
  const target=Number(el.dataset.count);
  if(reduceMotion){el.textContent=formatCount(target,el);return;}
  const duration=1500;
  const start=performance.now();
  const tick=now=>{
    const progress=Math.min((now-start)/duration,1);
    const eased=1-Math.pow(1-progress,3);
    el.textContent=formatCount(target*eased,el);
    if(progress<1)requestAnimationFrame(tick);
    else el.textContent=formatCount(target,el);
  };
  requestAnimationFrame(tick);
};
if('IntersectionObserver' in window){
  const countObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){runCount(entry.target);countObserver.unobserve(entry.target);}
  }),{threshold:.55});
  countEls.forEach(el=>countObserver.observe(el));
}else countEls.forEach(runCount);


// Keep the compact navigation keyboard- and touch-friendly.
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav?.classList.contains('open')){
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded','false');
    if(menu)menu.textContent='☰';
    menu?.focus();
  }
});
document.addEventListener('click',event=>{
  if(nav?.classList.contains('open') && !nav.contains(event.target) && !menu?.contains(event.target)){
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded','false');
    if(menu)menu.textContent='☰';
  }
});
