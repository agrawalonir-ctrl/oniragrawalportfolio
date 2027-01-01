const nav=document.querySelector('#site-nav'),menu=document.querySelector('.menu-toggle');menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.innerHTML=open?'CLOSE <b>−</b>':'MENU <b>+</b>';});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.innerHTML='MENU <b>+</b>';}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.innerHTML='MENU <b>+</b>';}});
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&'IntersectionObserver'in window){const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');revealObserver.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.brand-row,.about-title,.about-image,.about-copy,.capability-columns article,.philosophy-step,.project,.workflow-grid article,.manifesto-list p,.scene-copy,.scene-meme').forEach(el=>{el.classList.add('js-reveal');revealObserver.observe(el);});}
const scenes=[...document.querySelectorAll('.timeline-scene')],progress=document.querySelector('.progress-fill');if(scenes.length&&'IntersectionObserver'in window){const sceneObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('active');}),{threshold:.48});scenes.forEach(scene=>sceneObserver.observe(scene));}
const updateProgress=()=>{if(!progress)return;const section=document.querySelector('#timeline'),r=section.getBoundingClientRect(),total=section.offsetHeight-innerHeight;const amount=Math.min(1,Math.max(0,-r.top/Math.max(1,total)));progress.style.height=(amount*100)+'%';};window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
const manifesto=[...document.querySelectorAll('.manifesto-list p')];if(manifesto.length&&'IntersectionObserver'in window){const mObs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('active');else e.target.classList.remove('active');}),{threshold:.8});manifesto.forEach(p=>mObs.observe(p));}
const header=document.querySelector('.site-header');window.addEventListener('scroll',()=>{header?.classList.toggle('scrolled',scrollY>40);},{passive:true});
const cursor=document.querySelector('.cursor-dot');if(cursor&&matchMedia('(pointer:fine)').matches){window.addEventListener('mousemove',e=>{cursor.style.opacity='1';cursor.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';},{passive:true});document.querySelectorAll('a,button').forEach(el=>el.addEventListener('mouseenter',()=>cursor.style.transform+=' scale(2.4)'));}

/* Re-render Tenor widgets after the timeline is in the DOM; embed script lazy-loads visible GIFs. */
window.addEventListener('load',()=>{if(window.Tenor?.embed?.render)window.Tenor.embed.render();});

/* Reveal editorial copy only when it enters the viewport */
if(!reduced&&'IntersectionObserver'in window){
 const copyObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('in-view');copyObserver.unobserve(entry.target);}
 }),{threshold:.18,rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.about-copy p,.experience-heading .eyebrow,.experience-heading h2,.project-info p,.scene-copy p').forEach(el=>copyObserver.observe(el));
}else{
 document.querySelectorAll('.about-copy p,.experience-heading .eyebrow,.experience-heading h2,.project-info p,.scene-copy p').forEach(el=>el.classList.add('in-view'));
}
