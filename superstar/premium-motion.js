(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bar=document.createElement('div');bar.id='ux-progress';bar.innerHTML='<span></span>';document.body.appendChild(bar);
 const fill=bar.firstElementChild;let ticking=false;
 const update=()=>{const d=document.documentElement;const max=d.scrollHeight-innerHeight;fill.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';topBtn.classList.toggle('ux-show',scrollY>520);ticking=false};
 const onScroll=()=>{if(!ticking){requestAnimationFrame(update);ticking=true}};
 const topBtn=document.createElement('button');topBtn.className='ux-top';topBtn.type='button';topBtn.setAttribute('aria-label','العودة إلى أعلى الصفحة');topBtn.textContent='↑';topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));document.body.appendChild(topBtn);
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});update();
 const revealTargets=[...document.querySelectorAll('section h2, .card, [class*=card], .service, .product, .review, article, .gallery-item, .feature')];
 const filtered=revealTargets.filter((el,i,a)=>a.indexOf(el)===i&&!el.closest('header,footer')&&!el.classList.contains('ux-reveal'));
 filtered.forEach((el,i)=>{el.classList.add('ux-reveal');if(el.parentElement){const siblings=[...el.parentElement.children].filter(x=>x.classList.contains('ux-reveal'));el.style.setProperty('--ux-delay',Math.min(siblings.length-1,5)*75+'ms')}});
 if('IntersectionObserver'in window&&!reduce){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ux-visible');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});filtered.forEach(el=>io.observe(el))}else filtered.forEach(el=>el.classList.add('ux-visible'));
 const tiltTargets=[...document.querySelectorAll('.card, [class*=card], .service, .product, .review, article, .gallery-item')].filter(el=>el.offsetWidth>0);
 if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce){tiltTargets.forEach(el=>{if(el.dataset.uxTilt)return;el.dataset.uxTilt='1';el.classList.add('ux-tilt');el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty('--ux-x',x*100+'%');el.style.setProperty('--ux-y',y*100+'%');el.style.transform=`perspective(900px) rotateX(${(0.5-y)*5}deg) rotateY(${(x-.5)*6}deg) translateY(-2px)`},{passive:true});el.addEventListener('pointerleave',()=>{el.style.transform='';},{passive:true})})}
 document.querySelectorAll('a.btn,button,.cta,a[role=button]').forEach(el=>el.classList.add('ux-tap'));
 document.querySelectorAll('img').forEach((img,i)=>{if(!img.hasAttribute('loading')&&i>1)img.loading='lazy';if(!img.hasAttribute('decoding'))img.decoding='async'});
})();
