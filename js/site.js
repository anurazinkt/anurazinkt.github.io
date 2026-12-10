/* Portfolio motion: preloader, smooth scroll, menu, clock, hero letters, scroll scenes. Plain JS, no build step. */
(()=>{
const D=document,R=D.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;

/* hero name: split into letters */
D.querySelectorAll('.hname .ln').forEach((ln,li)=>{const t=ln.textContent;ln.textContent='';let c=li*6;[...t].forEach(ch=>{const s=D.createElement('span');s.className='ch';s.style.setProperty('--c',c++);s.textContent=ch===' '?' ':ch;ln.appendChild(s)})});
const sig=D.querySelector('.sig path');if(sig)sig.style.setProperty('--len',Math.ceil(sig.getTotalLength()));

/* preloader: once per session */
const pre=D.getElementById('pre'),pn=D.getElementById('pn'),pd=D.getElementById('pd');
const go=()=>R.classList.add('ready');
let first=true;try{first=!sessionStorage.getItem('seen');sessionStorage.setItem('seen','1')}catch(e){}
if(!pre||still||!first){pre&&pre.remove();requestAnimationFrame(go)}
else{const t0=performance.now(),dur=1500;const tick=()=>{const p=clamp((performance.now()-t0)/dur),e=1-Math.pow(1-p,3);pn.textContent=Math.round(e*100)+'%';if(p<1)requestAnimationFrame(tick);else{pd.classList.remove('pulse');pre.style.background='transparent';pre.classList.add('grow');setTimeout(()=>{R.style.background='';pre.classList.add('out');go()},700);setTimeout(()=>pre.remove(),1400)}};requestAnimationFrame(tick)}

/* smooth scroll on desktop pointers */
let lenis=null;if(!still&&fine&&window.Lenis){lenis=new Lenis({lerp:.1,anchors:true,autoRaf:true});window.lenis=lenis}

/* menu */
const mp=D.getElementById('mpill'),menu=D.getElementById('menu'),ml=D.getElementById('mlab');
const setM=o=>{R.classList.toggle('mopen',o);mp.setAttribute('aria-expanded',o);ml.textContent=o?'Close':'Menu';menu.inert=!o;if(lenis)o?lenis.stop():lenis.start();if(o)setTimeout(()=>menu.querySelector('a').focus({preventScroll:true}),300)};
mp.addEventListener('click',()=>setM(!R.classList.contains('mopen')));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setM(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&R.classList.contains('mopen')){setM(false);mp.focus()}});

/* Kerala clock */
const clk=D.getElementById('clk');if(clk){const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false});const t=()=>clk.textContent=f.format(new Date());t();setInterval(t,15000)}

/* reveals */
D.querySelectorAll('.split-w').forEach(h=>{let n=0;const words=h.textContent.trim().split(/\s+/);h.textContent='';words.forEach((w,i)=>{const o=D.createElement('span');o.className='w';const s=D.createElement('span');s.style.setProperty('--d',n++);s.textContent=w;o.appendChild(s);h.appendChild(o);if(i<words.length-1)h.appendChild(D.createTextNode(' '))})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
D.querySelectorAll('.rv,.split-w').forEach(el=>still?el.classList.add('in'):io.observe(el));

/* statement words light up as you scroll */
const stmt=D.getElementById('stmt');let sws=[];
if(stmt){const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=D.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.appendChild(D.createTextNode(p));return}const s=D.createElement('span');s.className='sw';s.textContent=p;f.appendChild(s);sws.push(s)});c.replaceWith(f)}else walk(c)})};walk(stmt);if(still)sws.forEach(s=>s.style.setProperty('--o',1))}

/* scroll scenes */
const pin=D.getElementById('photo'),panel=D.getElementById('ppanel'),pimg=D.getElementById('pimg'),pword=D.getElementById('pword'),pcap=D.getElementById('pcap'),tags=[...D.querySelectorAll('.ptag')];
const tpath=D.getElementById('tpath'),badge=D.getElementById('badge'),trail=D.getElementById('trail');
const ssec=D.getElementById('services'),sh=[...D.querySelectorAll('#slist h3')],svs=[...D.querySelectorAll('.scard .sv')],sdesc=D.getElementById('sdesc');
const SD=['Vertical animated videos that explain a topic clearly in under a minute.','Research, scripting and production of short-form content built to teach.','Practical tools that check AI output or automate creative work, such as Claude Code plugins.'];
let tl=0;if(tpath){tl=tpath.getTotalLength();tpath.style.strokeDasharray=tl;tpath.style.strokeDashoffset=still?0:tl}
let cur=-1;const setS=i=>{if(i===cur)return;cur=i;sh.forEach((h,k)=>h.classList.toggle('on',k===i));svs.forEach((v,k)=>v.classList.toggle('on',k===i));if(sdesc)sdesc.textContent=SD[i]};
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const frame=()=>{const H=innerHeight;
 if(pin){const p=still?1:prog(pin),e=1-Math.pow(1-clamp(p/.55),3);
  panel.style.setProperty('--pi',lerp(22,0,e).toFixed(2)+'%');panel.style.setProperty('--pj',lerp(innerWidth<700?8:30,0,e).toFixed(2)+'%');panel.style.setProperty('--pr',lerp(28,0,e).toFixed(1)+'px');
  pimg.style.setProperty('--py',lerp(30,0,e).toFixed(2)+'%');pimg.style.setProperty('--ps',lerp(.8,1,e).toFixed(3));
  pword.style.setProperty('--wx',(lerp(30,-30,p)).toFixed(2)+'vw');pcap.style.setProperty('--po',clamp((p-.3)*4).toFixed(2));
  tags.forEach((t,i)=>t.classList.toggle('on',p>.35+i*.12||still))}
 if(stmt&&!still){const r=stmt.getBoundingClientRect();const p=clamp((H*.85-r.top)/(r.height+H*.45));const n=sws.length;sws.forEach((s,i)=>s.style.setProperty('--o',(.18+.82*clamp(p*n*1.1-i)).toFixed(2)))}
 if(tpath&&!still){const r=trail.getBoundingClientRect();const p=clamp((H*.9-r.top)/(H*.75));tpath.style.strokeDashoffset=(tl*(1-p)).toFixed(1);const pt=tpath.getPointAtLength(tl*p),sx=r.width/900,sy=r.height/180;badge.style.transform='translate('+(pt.x*sx).toFixed(1)+'px,'+(pt.y*sy).toFixed(1)+'px)';badge.style.setProperty('--br',lerp(-14,10,p).toFixed(1)+'deg')}
 if(ssec&&sh.length){const p=prog(ssec);setS(Math.min(sh.length-1,Math.floor(p*sh.length*.999)))}
};
if(tpath&&still&&badge){const pt=tpath.getPointAtLength(tl);requestAnimationFrame(()=>{const r=trail.getBoundingClientRect();badge.style.transform='translate('+(pt.x*r.width/900)+'px,'+(pt.y*r.height/180)+'px)'})}
let qd=false;const req=()=>{if(qd)return;qd=true;requestAnimationFrame(()=>{qd=false;frame()})};
if(lenis)lenis.on('scroll',req);addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();

/* magnetic pills */
if(fine&&!still)D.querySelectorAll('.pill,.mpill,.askfab').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)*.22,y=(e.clientY-r.top-r.height/2)*.3;b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'});b.addEventListener('pointerleave',()=>{b.style.transform=''})});
})();
