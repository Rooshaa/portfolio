(() => {
let cleanups=[];
// Starts the section after the hero just below the first screen.
function mountFoldSpacing(root){
 const track=root.closest('[data-hero-track]')||root;
 const next=track.nextElementSibling;
 if(!next?.classList.contains('work-projects'))return ()=>{};
 const update=()=>{
  // Measured from the track, because the hero itself is sticky and tilts.
  const heroBottom=track.getBoundingClientRect().top+window.scrollY+root.offsetHeight;
  next.style.setProperty('--work-fold-gap',`${Math.max(0,window.innerHeight+24-heroBottom)}px`);
 };
 const observer=new ResizeObserver(update);observer.observe(root);
 window.addEventListener('resize',update);update();
 return ()=>{observer.disconnect();window.removeEventListener('resize',update)};
}
function mount(root){

const topics=[
 {t:"Anticipating behaviour",c:"The line moves to where the dot will land, before it gets there."},
 {t:"Reading the data",c:"Scattered numbers settle into a pattern, then a trend."},
 {t:"Shaping discovery",c:"One shopper's path through categories to the right product."},
 {t:"Personalizing journeys",c:"The experience rearranges itself around one person."},
 {t:"Testing to learn",c:"Traffic splits between A and B. The one that converts wins."},
 {t:"Protecting the system",c:"Competing asks settle into clear rules and tiers."}
];
const menu=root.querySelector('[data-expertise-menu]'),cv=root.querySelector('.expertise-stage canvas'),g=cv.getContext('2d');
if (!g) return () => {};
let disposed=false, visible=true, frameId, initialized=false, clock=0;
menu.innerHTML=topics.map((x,i)=>`<li><button data-i="${i}" aria-pressed="false">${x.t}</button></li>`).join('');
const marker=document.createElement('li');marker.className='expertise-marker';marker.setAttribute('aria-hidden','true');menu.append(marker);
function moveMarker(){
 const button=menu.querySelector('[aria-pressed="true"]');if(!button)return;
 const first=!marker.dataset.ready;if(first)marker.style.transition='none';
 marker.style.transform=`translate(${button.offsetLeft}px,${button.offsetTop+(button.offsetHeight-8)/2}px)`;
 if(first){marker.getBoundingClientRect();marker.dataset.ready='true';marker.style.transition='';}
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let reduce=reducedMotion.matches;
let mode=0,t0=0,auto=true,S=0,st={};
const probe=document.createElement('i');probe.style.display='none';root.append(probe);
const css=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color};
let col={};
function colors(){col={ink:css('--ink'),q:css('--quiet'),f:css('--faint'),ring:css('--color-ink-400'),a:css('--color-brand-2')}}
function size(){const r={width:cv.offsetWidth},d=Math.min(devicePixelRatio||1,2);cv.width=r.width*d;cv.height=r.width*d;S=r.width;g.setTransform(d,0,0,d,0,0);colors();if(initialized){drawStill();moveMarker()}}
const ro=new ResizeObserver(size);ro.observe(cv);ro.observe(menu);

const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-((-2*k+2)**2)/2,cl=k=>Math.max(0,Math.min(1,k));
// unit space: -1..1 mapped to inner square
const X=u=>S/2+u*S*.3,Y=v=>S/2+v*S*.3;
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r,0,7);g.fill()}
function sq(x,y,s,c){g.fillStyle=c;g.fillRect(X(x)-s/2,Y(y)-s/2,s,s)}
function line(x1,y1,x2,y2,c,w,dash){g.strokeStyle=c;g.lineWidth=w||1;g.setLineDash(dash||[]);g.beginPath();g.moveTo(X(x1),Y(y1));g.lineTo(X(x2),Y(y2));g.stroke();g.setLineDash([])}
// Positive canvas angles rotate clockwise; one full turn takes 90 seconds.
function ring(){const n=120,R=S*.48,rotation=clock/90000*Math.PI*2;g.strokeStyle=col.ring;g.lineWidth=1.5;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rotation,c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(S/2+c*R,S/2+s*R);g.lineTo(S/2+c*(R-S*.022),S/2+s*(R-S*.022));g.stroke()}}

const modes=[
// 1 behaviour: ping pong, paddles anticipate
{init(){st={p:[0,0],v:[.9,.55],L:0,R:0,trail:[]}},
 step(dt){const s=st;s.p[0]+=s.v[0]*dt;s.p[1]+=s.v[1]*dt;
  if(s.p[1]>.85||s.p[1]<-.85){s.v[1]*=-1;s.p[1]=Math.sign(s.p[1])*.85}
  if(s.p[0]>.8||s.p[0]<-.8){s.v[0]*=-1;s.p[0]=Math.sign(s.p[0])*.8;s.v[1]+=rnd(-.25,.25);s.v[1]=Math.max(-.9,Math.min(.9,s.v[1]))}
  // predict landing
  let q=[...s.p],w=[...s.v],path=[[...q]];for(let i=0;i<400;i++){q[0]+=w[0]*.01;q[1]+=w[1]*.01;if(q[1]>.85||q[1]<-.85){w[1]*=-1;path.push([...q])}if(Math.abs(q[0])>=.8)break}path.push([...q]);
  const side=w[0]>0?'R':'L';s[side]=lerp(s[side],q[1],cl(dt*3));
  s.trail.push([...s.p]);if(s.trail.length>26)s.trail.shift();
  line(-1,-.92,1,-.92,col.f,1);line(-1,.92,1,.92,col.f,1);
  for(let i=1;i<path.length;i++)line(path[i-1][0],path[i-1][1],path[i][0],path[i][1],col.a,1,[3,5]);
  s.trail.forEach((p,i)=>i%3==0&&sq(p[0],p[1],3,col.q));
  line(-.86,s.L-.22,-.86,s.L+.22,col.ink,2.5);line(.86,s.R-.22,.86,s.R+.22,col.ink,2.5);
  dot(s.p[0],s.p[1],S*.018,col.a)}},
// 2 data: numbers settle onto a trend
{init(){st={k:0,pts:Array.from({length:34},()=>{const x=rnd(-.85,.85);return{x0:rnd(-.9,.9),y0:rnd(-.9,.9),x,y:-.55*x+rnd(-.22,.22),n:[Math.round(rnd(2,99))+'',rnd(1,9).toFixed(1),Math.round(rnd(5,95))+'%'][Math.floor(rnd(0,3))],d:rnd(0,.25)}})}},
 step(dt){const s=st;s.k+=dt/7;if(s.k>1)this.init();const k=st.k;
  line(-1,0,1,0,col.f,1);line(0,-1,0,1,col.f,1);
  g.font=`${Math.max(10,S*.024)}px Rules, sans-serif`;g.textAlign='center';g.textBaseline='middle';
  st.pts.forEach(p=>{const m=ease(cl((k-.12-p.d)/.3)),x=lerp(p.x0,p.x,m),y=lerp(p.y0,p.y,m);
   if(m<.5){g.globalAlpha=1-m*2;g.fillStyle=col.q;g.fillText(p.n,X(x),Y(y));g.globalAlpha=1}
   if(m>.3){g.globalAlpha=cl((m-.3)/.4);dot(x,y,S*.008,col.ink);g.globalAlpha=1}});
  const L=ease(cl((k-.62)/.2));if(L>0)line(-.9,.495,lerp(-.9,.9,L),lerp(.495,-.495,L),col.a,2);
  if(k>.82){g.globalAlpha=cl((k-.82)/.06)*(k>.94?cl((1-k)/.06):1);dot(.6,-.33,S*.016,col.a);g.globalAlpha=1}}},
// 3 discovery: path through a tree
{init(){const L1=[-.6,0,.6],L2=[],L3=[];L1.forEach(a=>[-.22,0,.22].forEach(b=>L2.push(a+b)));L2.forEach(a=>L3.push(a));
  st={root:[0,-.8],L1,L2,L3,path:null,k:1,hist:[]};this.step(0)},
 step(dt){const s=st;s.k+=dt/2.6;
  if(s.k>=1){if(s.path)s.hist.push({p:s.path,a:1});const i=Math.floor(rnd(0,3)),j=i*3+Math.floor(rnd(0,3));s.path=[s.root,[s.L1[i],-.25],[s.L2[j],.3],[s.L2[j],.78]];s.k=0}
  const n=[s.root];s.L1.forEach((x,i)=>{line(0,-.8,x,-.25,col.f,1);s.L2.slice(i*3,i*3+3).forEach(y=>{line(x,-.25,y,.3,col.f,1);line(y,.3,y,.78,col.f,1)})});
  s.hist.forEach(h=>{h.a-=dt*.35;g.globalAlpha=Math.max(0,h.a)*.5;for(let i=1;i<4;i++)line(h.p[i-1][0],h.p[i-1][1],h.p[i][0],h.p[i][1],col.ink,1.5);g.globalAlpha=1});s.hist=s.hist.filter(h=>h.a>0);
  sq(0,-.8,7,col.ink);s.L1.forEach(x=>sq(x,-.25,6,col.ink));s.L2.forEach(x=>{dot(x,.3,3,col.ink);sq(x,.78,5,col.q)});
  const seg=Math.min(2.999,ease(cl(s.k*1.15))*3),i=Math.floor(seg),f=seg-i,P=s.path;
  for(let j=0;j<i;j++)line(P[j][0],P[j][1],P[j+1][0],P[j+1][1],col.ink,2);
  const x=lerp(P[i][0],P[i+1][0],f),y=lerp(P[i][1],P[i+1][1],f);line(P[i][0],P[i][1],x,y,col.ink,2);
  if(s.k*1.15>=1){sq(P[3][0],P[3][1],12,col.a)}else dot(x,y,S*.016,col.a)}},
// 4 personalization: field adapts around one person
{init(){st={t:0,g:[]};for(let i=0;i<9;i++)for(let j=0;j<9;j++)st.g.push([-.8+i*.2,-.8+j*.2])},
 step(dt){const s=st;s.t+=dt;const px=Math.sin(s.t*.6)*.55,py=Math.sin(s.t*.83+1)*.5;
  s.g.forEach(([x,y])=>{const dx=px-x,dy=py-y,d=Math.hypot(dx,dy),k=cl(1-d/.6),e=k*k;
   const nx=x+dx*e*.35,ny=y+dy*e*.35;if(e>.15)dot(nx,ny,2+e*4,col.ink);else sq(nx,ny,3,col.f)});
  dot(px,py,S*.018,col.a)}},
// 5 experimentation: A/B split
{init(){st={k:0,drops:[],A:[],B:[],sp:0}},
 step(dt){const s=st;s.k+=dt;s.sp-=dt;
  if(s.sp<=0&&s.A.length+s.B.length+s.drops.length<48){s.sp=.22;const b=(s.A.length+s.B.length+s.drops.length)%2;s.drops.push({x:0,y:-.95,b,c:Math.random()<(b?.45:.18)})}
  line(-.4,.9,-.4,-.05,col.f,1);line(.4,.9,.4,-.05,col.f,1);line(0,-.95,0,-.35,col.f,1);line(0,-.35,-.4,-.05,col.f,1);line(0,-.35,.4,-.05,col.f,1);
  g.font=`500 ${Math.max(12,S*.03)}px Rules, sans-serif`;g.textAlign='center';g.fillStyle=col.q;g.fillText('A',X(-.4),Y(-.2));g.fillText('B',X(.4),Y(-.2));
  s.drops=s.drops.filter(d=>{d.y+=dt*1.4;if(d.y>-.35){const tx=d.b?.4:-.4;d.x=lerp(0,tx,cl((d.y+.35)/.3))}
   const pile=d.b?s.B:s.A,lvl=Math.floor(pile.length/4),floor=.85-lvl*.1;if(d.y>=floor){pile.push(d);return false}dot(d.x,d.y,3,col.ink);return true});
  [[s.A,-.4],[s.B,.4]].forEach(([p,cx])=>p.forEach((d,i)=>{const x=cx-.15+(i%4)*.1,y=.85-Math.floor(i/4)*.1;d.c?dot(x,y,4.5,col.a):dot(x,y,3,col.ink)}));
  if(s.A.length+s.B.length>=48){const win=s.B.filter(d=>d.c).length>=s.A.filter(d=>d.c).length?.4:-.4;g.strokeStyle=col.a;g.lineWidth=2;g.strokeRect(X(win-.22),Y(.92)-2,S*.3*.44,-(S*.3*.7));if(s.k>18)this.init()}}},
// 6 system: chaos to tiers
{init(){st={k:0,p:Array.from({length:36},(_,i)=>({x:rnd(-.85,.85),y:rnd(-.85,.85),vx:rnd(-.4,.4),vy:rnd(-.4,.4),gx:-.75+(i%6)*.3,gy:-.75+Math.floor(i/6)*.3,r:Math.floor(i/6)}))}},
 step(dt){const s=st;s.k+=dt/8;if(s.k>1)this.init();const k=s.k,m=ease(cl((k-.25)/.25)),out=ease(cl((k-.88)/.12));
  if(m>.99&&out<.01){line(-.9,-.6,.9,-.6,col.f,1,[2,4]);line(-.9,-.3,.9,-.3,col.f,1,[2,4])}
  s.p.forEach(p=>{if(m<1||out>0){p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.abs(p.x)>.9)p.vx*=-1;if(Math.abs(p.y)>.9)p.vy*=-1}
   const w=m*(1-out),x=lerp(p.x,p.gx,w),y=lerp(p.y,p.gy,w);
   const c=w>.9?(p.r==0?col.a:p.r==1?col.ink:col.f):col.q;p.r==0&&w>.9?dot(x,y,5,c):sq(x,y,p.r==1&&w>.9?7:5,c)})}}
];

function pick(i,byUser){mode=i;if(byUser)auto=false;t0=clock;modes[i].init();cv.setAttribute('aria-label',topics[i].t+': '+topics[i].c);
 menu.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j==i));moveMarker()}

function drawStill(){
 g.clearRect(0,0,S,S);ring();modes[mode].step(0);
}
function settle(){
 for(let i=0;i<150;i++){g.clearRect(0,0,S,S);modes[mode].step(.03)}
 drawStill();
}
function click(e){
 const b=e.target.closest('button');if(!b||!menu.contains(b))return;
 pick(+b.dataset.i,true);if(reduce)settle();else drawStill();
}
menu.addEventListener('click',click);
let last;
function frame(now){
 frameId=undefined;
 if(disposed||!visible||document.hidden||reduce){last=undefined;return}
 const dt=Math.max(0,Math.min(.05,(now-(last??now))/1000));last=now;clock+=dt*1000;
 if(auto&&clock-t0>5000)pick((mode+1)%6,false);
 g.clearRect(0,0,S,S);ring();modes[mode].step(dt*1.8);
 frameId=requestAnimationFrame(frame);
}
function resume(){
 cancelAnimationFrame(frameId);frameId=undefined;last=undefined;
 reduce=reducedMotion.matches;
 if(disposed)return;
 if(reduce){settle();return}
 if(visible&&!document.hidden)frameId=requestAnimationFrame(frame);
}
size();pick(0,false);initialized=true;drawStill();
const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
visibility.observe(root);
document.addEventListener('visibilitychange',resume);
reducedMotion.addEventListener('change',resume);
resume();
return ()=>{
 disposed=true;cancelAnimationFrame(frameId);ro.disconnect();visibility.disconnect();
 menu.removeEventListener('click',click);document.removeEventListener('visibilitychange',resume);
 reducedMotion.removeEventListener('change',resume);probe.remove();
};

}
function mountArchive(root){
 const thumbnail=root.querySelector('.archive-thumbnail');
 const image=thumbnail.querySelector('img');
 const hover=window.matchMedia('(hover: hover) and (pointer: fine)');
 const rows=[...root.querySelectorAll('[data-archive-image]')];
 function move(event){
  const bounds=root.getBoundingClientRect();
  const half=thumbnail.offsetWidth/2+20;
  thumbnail.style.left=`${Math.max(half,Math.min(bounds.width-half,event.clientX-bounds.left))}px`;
 }
 function enter(event){
  if(!hover.matches || event.pointerType==='touch')return;
  const row=event.currentTarget;
  const bounds=root.getBoundingClientRect();
  const rowBounds=row.getBoundingClientRect();
  image.src=row.dataset.archiveImage;
  thumbnail.style.setProperty('--archive-angle',`${row.dataset.archiveAngle}deg`);
  thumbnail.style.top=`${rowBounds.top-bounds.top+rowBounds.height/2}px`;
  move(event);thumbnail.classList.add('is-visible');
 }
 const leave=()=>thumbnail.classList.remove('is-visible');
 rows.forEach(row=>{row.addEventListener('pointerenter',enter);row.addEventListener('pointermove',move)});
 root.addEventListener('pointerleave',leave);
 window.addEventListener('scroll',leave,{passive:true});
 return ()=>{rows.forEach(row=>{row.removeEventListener('pointerenter',enter);row.removeEventListener('pointermove',move)});root.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',leave)};
}
// Scroll cue: fades in shortly after the page settles at the top and fades
// out as soon as the visitor scrolls; it returns when they are back at the top.
// It sits centred in the space left between the hero and the bottom edge.
function mountScrollCue(cue){
 const hero=document.querySelector('[data-work-hero], [data-hero-panel]');
 const update=()=>cue.classList.toggle('is-hidden',window.scrollY>40);
 const place=()=>{
  if(!hero)return;
  const track=hero.closest('[data-hero-track]')||hero;
  const free=window.innerHeight-(track.getBoundingClientRect().top+window.scrollY+hero.offsetHeight);
  if(free>=44)cue.style.setProperty('--scroll-cue-bottom',`${Math.max(4,(free-44)/2)}px`);
  else cue.style.removeProperty('--scroll-cue-bottom');
 };
 update();place();
 const frame=requestAnimationFrame(()=>cue.classList.add('is-ready'));
 const heroObserver=hero&&new ResizeObserver(place);heroObserver?.observe(hero);
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',place);
 return ()=>{cancelAnimationFrame(frame);heroObserver?.disconnect();window.removeEventListener('scroll',update);window.removeEventListener('resize',place)};
}
// Hero tilt: the hero stays pinned (CSS sticky) while the page scrolls and tips
// back in 3D like a thin slab, moving up to make room for the projects rising
// beneath it. Desktop and tablet only; skipped for reduced motion.
// About has no slab: there, only the header moves, with the same timing.
function mountHeroTilt(track){
 const slab=track.querySelector('[data-hero-slab]');
 const hero=track.querySelector('[data-work-hero]')||track;
 const projects=track.nextElementSibling;
 // The header is pinned too and leaves a little slower than the hero.
 const header=document.querySelector('[data-site-header]');
 let headerLift=0;
 const allowed=window.matchMedia('(min-width: 721px) and (prefers-reduced-motion: no-preference)');
 let top=0,travel=1,lift=0,progress=0,frame=0,last=0;
 const target=()=>Math.min(1,Math.max(0,window.scrollY/travel));
 const draw=()=>{
  const p=progress;
  if(slab)track.classList.toggle('is-tilting',p>0.001);
  if(p<=0.001){if(slab)slab.style.transform='';if(header)header.style.transform='';return;}
  const ease=p*p*(3-2*p);
  if(header)header.style.transform=`translateY(${-headerLift*ease**1.25}px)`;
  if(!slab)return;
  slab.style.setProperty('--tilt',ease.toFixed(4));
  slab.style.transform=`translateY(${-lift*ease}px) scale(${1-0.3*ease}) rotateX(${60*ease}deg) rotateZ(${-9*ease}deg)`;
 };
 const step=time=>{
  const elapsed=Math.min(time-last,64);last=time;
  const goal=target();
  progress+=(goal-progress)*(1-Math.exp(-elapsed/70));
  if(Math.abs(goal-progress)<0.0005)progress=goal;
  draw();
  frame=progress===goal?0:requestAnimationFrame(step);
 };
 const wake=()=>{
  if(frame||!allowed.matches)return;
  last=performance.now();frame=requestAnimationFrame(step);
 };
 const measure=()=>{
  if(!allowed.matches){
   cancelAnimationFrame(frame);frame=0;progress=0;draw();
   track.classList.remove('is-pinned');header?.classList.remove('is-hero-pinned');return;
  }
  const view=window.innerHeight;
  top=track.getBoundingClientRect().top+window.scrollY;
  const projectsTop=projects.getBoundingClientRect().top+window.scrollY;
  // Pinned until the projects have risen to 45% of the window height.
  travel=Math.max(240,projectsTop-view*0.45);
  lift=top+hero.offsetHeight/2-view*0.2;
  // At least its own height, so it always clears the screen.
  headerLift=Math.max(lift*0.7,(header?.offsetHeight||0)+8);
  header?.classList.add('is-hero-pinned');
  if(slab){
   track.style.setProperty('--hero-top',`${top}px`);
   track.style.setProperty('--hero-travel',`${travel}px`);
   track.classList.add('is-pinned');
  }
  progress=target();draw();
 };
 // Tabbing back into the header while it is off screen returns to the top.
 const onHeaderFocus=event=>{
  if(progress>0.2&&event.target.matches(':focus-visible'))window.scrollTo({top:0,behavior:'instant'});
 };
 header?.addEventListener('focusin',onHeaderFocus);
 measure();
 const observer=new ResizeObserver(measure);observer.observe(hero);
 window.addEventListener('scroll',wake,{passive:true});
 window.addEventListener('resize',measure);
 allowed.addEventListener('change',measure);
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();header?.removeEventListener('focusin',onHeaderFocus);header?.classList.remove('is-hero-pinned');if(header)header.style.transform='';window.removeEventListener('scroll',wake);window.removeEventListener('resize',measure);allowed.removeEventListener('change',measure)};
}
// Scroll ink: text that is always visible in grey deepens to ink word by word
// as it moves up the screen, and lightens again when scrolling back.
function mountScrollInk(text){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 const original=text.textContent;
 const words=original.trim().split(/\s+/).map(word=>{
  const span=document.createElement('span');span.className='scroll-ink-word';span.textContent=word;return span;
 });
 text.replaceChildren(...words.flatMap((word,index)=>index?[' ',word]:[word]));
 const spread=4; // how many words are changing at once
 let frame=0;
 const draw=()=>{
  frame=0;
  const view=window.innerHeight,box=text.getBoundingClientRect();
  // Starts when the text is 18% up from the bottom, ends just above the middle.
  const progress=Math.min(1,Math.max(0,(view*0.82-box.top)/(view*0.38)));
  words.forEach((word,index)=>{
   const lit=Math.min(1,Math.max(0,(progress*(words.length+spread)-index)/spread));
   word.style.setProperty('--lit',`${Math.round(lit*100)}%`);
  });
 };
 const wake=()=>{if(!frame)frame=requestAnimationFrame(draw)};
 draw();
 window.addEventListener('scroll',wake,{passive:true});window.addEventListener('resize',wake);
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',wake);window.removeEventListener('resize',wake);text.textContent=original};
}
window.initWorkHero=(root=document)=>{
 cleanups.forEach(cleanup=>cleanup());
 cleanups=[...root.querySelectorAll('[data-work-hero], [data-hero-panel]')].map(mountFoldSpacing);
 cleanups.push(...[...root.querySelectorAll('[data-work-hero]')].map(mount));
 cleanups.push(...[...root.querySelectorAll('[data-hero-track], [data-hero-panel]')].map(mountHeroTilt));
 cleanups.push(...[...root.querySelectorAll('[data-scroll-ink]')].map(mountScrollInk));
 cleanups.push(...[...root.querySelectorAll('[data-scroll-cue]')].map(mountScrollCue));
 cleanups.push(...[...root.querySelectorAll('.archived-work')].map(mountArchive));
};
window.initWorkHero();
})();
