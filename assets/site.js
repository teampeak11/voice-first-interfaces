{
// Scenariusze demo są w <script type="application/json" id="vui-data"> na każdej stronie językowej.
const S = JSON.parse(document.getElementById('vui-data').textContent);
const $ = id => document.getElementById(id);
const scr=$('scr'), who=$('who'), you=$('you'), bot=$('bot'), cards=$('cards'), ok=$('ok'), done=$('done'), mic=$('mic');
const steps=[...document.querySelectorAll('#steps li')];
const tabs=[...document.querySelectorAll('#tabs button')];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
let cur=0, tok=0;

const step=i=>steps.forEach((li,j)=>li.classList.toggle('on',j===i));
const card=c=>`<div class="card${c.tag?' best':''}">${c.tag?`<small>${c.tag}</small>`:''}<div><b>${c.t}</b><span>${c.d}</span></div><em>${c.p}</em>${c.bar?`<i style="--w:${c.bar}%"></i>`:''}</div>`;

// Stała wysokość ekranu: najwyższy stan ze wszystkich scenariuszy, żeby telefon nie skakał w trakcie rozmowy.
function fit(){
  const c=scr.cloneNode(true);
  c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  c.removeAttribute('id');
  c.setAttribute('aria-hidden','true');
  c.style.cssText=`position:absolute;visibility:hidden;left:-9999px;top:0;min-height:0;height:auto;width:${scr.getBoundingClientRect().width}px`;
  document.body.appendChild(c);
  const [cy,cb,cc,co,cd]=['.you','.bot','.cards','.ok','.done'].map(s=>c.querySelector(s));
  let max=0;
  for(const s of S){
    cy.hidden=false; cy.textContent=s.say;
    cb.hidden=false; cb.textContent=s.reply;
    cc.innerHTML=s.items.map(card).join('');
    co.textContent=s.ok; cd.querySelector('span').textContent=s.done;
    for(const fin of [false,true]){ co.hidden=fin; cd.hidden=!fin; max=Math.max(max,c.scrollHeight); }
  }
  c.remove();
  scr.style.minHeight=Math.ceil(max)+'px';
}
let lastW=0;
const ro=new ResizeObserver(()=>{ const w=scr.getBoundingClientRect().width; if(Math.abs(w-lastW)>0.5){ lastW=w; fit(); } });
ro.observe(scr);
if(document.fonts) document.fonts.ready.then(fit);

function pick(i){
  cur=i;
  tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});
  who.textContent=S[i].who;
}
function show(i){
  tok++; pick(i); const s=S[i];
  you.hidden=false; you.textContent=s.say;
  bot.hidden=false; bot.textContent=s.reply;
  cards.innerHTML=s.items.map(card).join('');
  for(const c of cards.children) c.classList.add('in');
  ok.textContent=s.ok; ok.hidden=false; done.hidden=true;
  scr.classList.remove('live'); step(1);
}
async function play(){
  const my=++tok, s=S[cur];
  you.hidden=true; you.textContent=''; bot.hidden=true; cards.innerHTML=''; ok.hidden=true; done.hidden=true;
  scr.classList.add('live'); step(0);
  await wait(300);
  for(const w of s.say.split(' ')){ if(my!==tok) return; you.hidden=false; you.textContent+=(you.textContent?' ':'')+w; await wait(140); }
  await wait(400); if(my!==tok) return;
  scr.classList.remove('live'); step(1);
  bot.hidden=false; bot.textContent='…';
  await wait(600); if(my!==tok) return;
  bot.textContent='';
  for(const w of s.reply.split(' ')){ if(my!==tok) return; bot.textContent+=(bot.textContent?' ':'')+w; await wait(60); }
  cards.innerHTML=s.items.map(card).join('');
  for(const c of cards.children){ await wait(180); if(my!==tok) return; c.classList.add('in'); }
  await wait(250); if(my!==tok) return;
  ok.textContent=s.ok; ok.hidden=false;
}
ok.addEventListener('click',()=>{
  tok++; ok.hidden=true;
  done.querySelector('span').textContent=S[cur].done; done.hidden=false;
  scr.classList.remove('live'); step(2);
});
mic.addEventListener('click',play);
tabs.forEach((b,i)=>{
  b.addEventListener('click',()=>{pick(i);play()});
  b.addEventListener('keydown',e=>{
    const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(!d) return;
    const n=(i+d+tabs.length)%tabs.length; tabs[n].focus(); pick(n); play();
  });
});

// Etykiety komórek tabeli porównania na wąskich ekranach (.stack).
for(const t of document.querySelectorAll('table.stack')){
  const heads=[...t.rows[0].cells].map(c=>c.textContent);
  for(const r of [...t.tBodies[0].rows]) [...r.cells].forEach((c,i)=>{ c.dataset.l=heads[i]||''; });
}

fit();
show(0);
}
