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
if(video && 'IntersectionObserver' in window){
  const videoObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting && entry.intersectionRatio>=.55){
        video.muted=true;
        const playPromise=video.play();
        if(playPromise?.then)playPromise.then(()=>videoWrap?.classList.add('is-playing')).catch(()=>videoWrap?.classList.remove('is-playing'));
      }else{
        video.pause();
        videoWrap?.classList.remove('is-playing');
      }
    });
  },{threshold:[0,.2,.55,.8],rootMargin:'0px'});
  videoObserver.observe(video);
}
video?.addEventListener('play',()=>videoWrap?.classList.add('is-playing'));
video?.addEventListener('pause',()=>videoWrap?.classList.remove('is-playing'));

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
