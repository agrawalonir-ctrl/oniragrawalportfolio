const nav=document.querySelector('#main-nav');
const menu=document.querySelector('.menu-toggle');
const dropToggles=[...document.querySelectorAll('.nav-drop-toggle')];

const closeDropdowns=(except=null)=>{
  dropToggles.forEach(button=>{
    if(button!==except){
      button.setAttribute('aria-expanded','false');
      button.closest('.nav-group')?.classList.remove('is-open');
    }
  });
};
dropToggles.forEach(button=>{
  button.addEventListener('click',event=>{
    event.stopPropagation();
    const willOpen=button.getAttribute('aria-expanded')!=='true';
    closeDropdowns(button);
    button.setAttribute('aria-expanded',String(willOpen));
    button.closest('.nav-group')?.classList.toggle('is-open',willOpen);
  });
  button.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'){
      event.preventDefault();
      button.setAttribute('aria-expanded','true');
      button.closest('.nav-group')?.classList.add('is-open');
      button.nextElementSibling?.querySelector('a')?.focus();
    }
  });
});
menu?.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'×':'☰';
  if(!open)closeDropdowns();
});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded','false');
  if(menu)menu.textContent='☰';
  closeDropdowns();
}));
document.addEventListener('click',event=>{
  if(!event.target.closest('.nav-group'))closeDropdowns();
  if(nav?.classList.contains('open') && !nav.contains(event.target) && !menu?.contains(event.target)){
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded','false');
    if(menu)menu.textContent='☰';
    closeDropdowns();
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    closeDropdowns();
    if(nav?.classList.contains('open')){
      nav.classList.remove('open');
      menu?.setAttribute('aria-expanded','false');
      if(menu)menu.textContent='☰';
      menu?.focus();
    }
  }
});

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
// Muted inline autoplay is the only reliable autoplay mode across mobile browsers.
// Retry when media becomes ready or the tab returns to the foreground.
if(video){
  video.muted=true;
  video.defaultMuted=true;
  video.playsInline=true;
  video.setAttribute('muted','');
  video.setAttribute('playsinline','');
  video.preload='auto';
  const startPlayback=()=>{
    if(document.visibilityState==='hidden')return;
    const attempt=video.play();
    if(attempt && typeof attempt.catch==='function')attempt.catch(()=>{});
  };
  const observer='IntersectionObserver' in window
    ? new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(entry.isIntersecting && entry.intersectionRatio>=0.15){
            startPlayback();
          }else if(!entry.isIntersecting){
            video.pause();
          }
        }
      },{threshold:[0,0.15,0.5]})
    : null;
  if(observer)observer.observe(video);
  else startPlayback();
  video.addEventListener('loadeddata',startPlayback,{once:true});
  video.addEventListener('canplay',startPlayback);
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible' && (!observer || video.getBoundingClientRect().top<innerHeight && video.getBoundingClientRect().bottom>0))startPlayback();
  });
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


// Compact glass dock: show reading progress and mark the current section.
const dockProgress=document.querySelector('.dock-progress i');
const updateDockProgress=()=>{
  if(!dockProgress)return;
  const max=document.documentElement.scrollHeight-innerHeight;
  const progress=max>0?Math.min(100,Math.max(0,scrollY/max*100)):0;
  dockProgress.style.height=progress+'%';
};
addEventListener('scroll',updateDockProgress,{passive:true});
addEventListener('resize',updateDockProgress);
updateDockProgress();
