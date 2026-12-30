{
const $=q=>document.querySelector(q),main=$('#main');
const KEY='school-lab-v1';
let save={cls:6,x:{}};
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.x)save=j}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const rec=id=>save.x[id]??={o:[0,0,0],k:[],p:null,a:{}};
const got=id=>(save.x[id]?.o||[]).filter(Boolean).length;
const SUB={chem:'Chemistry',bio:'Biology'};
const LIQ={6:'#ffc93c',7:'#ff7a9c',8:'#4fc3f7',9:'#7ed957',10:'#c58bff'};
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="m" cx="12" cy="12" r="10"/><path class="k" d="M7 12.5l3.5 3.5L17 9"/></svg>';
const by=(c,s)=>LAB.filter(e=>e.c===c&&e.s===s);
// The first option written in the data is the right one, so options are shuffled the same way every time.
const order=(n,seed)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>rnd(seed*7+a*3.3)-rnd(seed*7+b*3.3));
const seedOf=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
let E=null,S=null,t=0,last=0,sig='',raf=0;

const svg=(e,s,tt,label)=>`<svg viewBox="0 0 480 340" role="img" aria-label="${label}">${e.draw(s,tt)}</svg>`;
const thumb=e=>svg(e,Object.assign(e.init(),{log:[]},e.th||{}),1.3,e.t);

function jar(c){
  const on=save.cls===c;
  return `<button id="class-${c}" aria-pressed="${on}" aria-label="Class ${c}"><svg viewBox="0 0 160 170" aria-hidden="true"><path d="M14 20h132v128q0 18-18 18H32q-18 0-18-18Z" fill="#ffffff22"/><path class="liq" d="M17 44h126v104q0 15-15 15H32q-15 0-15-15Z" fill="${LIQ[c]}"/><path d="M6 12q8 0 8 10v126q0 18 18 18h96q18 0 18-18V22q0-10 8-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M146 60h-16M146 85h-22M146 110h-16" stroke="#fff" stroke-width="3"/><text class="c" x="76" y="80" text-anchor="middle" style="fill:${on?INK:'#fff'}">Class</text><text class="n" x="76" y="138" text-anchor="middle" style="fill:${INK}">${c}</text></svg></button>`;
}
function home(){
  E=null;const c=save.cls;
  const card=e=>{const g=got(e.id);return `<a class="card" href="#${e.id}">${thumb(e)}<div><h3>${e.t}</h3><p>${e.q}</p><span class="st">${g?`${g} of 3 outcomes reached`:'Start'}</span></div></a>`};
  const total=LAB.filter(e=>e.c===c).reduce((a,e)=>a+got(e.id),0);
  main.innerHTML=`<div class="hero"><div class="in"><h1>Pick your class, then start an experiment</h1><p>Predict, try it, watch closely, then find out why. Nothing here can spill, burn or break.</p><div class="shelf" role="group" aria-label="Choose a class">${[6,7,8,9,10].map(jar).join('')}</div></div><div class="wood"></div></div>`+
  ['chem','bio'].map(s=>`<section class="sub ${s==='bio'?'b':''}"><div class="in"><div class="hd"><h2>Class ${c} ${SUB[s].toLowerCase()}</h2>${s==='chem'?`<span class="muted">${total} of 18 learning outcomes reached on this device</span>`:''}</div><div class="cards">${by(c,s).map(card).join('')}</div></div></section>`).join('');
  main.querySelectorAll('.shelf button').forEach(b=>b.onclick=()=>{save.cls=+b.id.slice(6);keep();home();$('#'+b.id).focus({preventScroll:true})});
}
function outcomes(){
  E=null;
  main.innerHTML=`<div class="in out"><h1>Learning outcomes</h1><p style="margin-top:8px">Every experiment has three outcomes. A student reaches one by answering its question correctly after the experiment. Ticks show progress on this device only.</p><div class="jump">${[6,7,8,9,10].map(c=>`<button data-j="${c}">Class ${c}</button>`).join('')}</div>`+
  [6,7,8,9,10].map(c=>`<section id="k${c}"><h2>Class ${c}</h2><div class="og">${LAB.filter(e=>e.c===c).map(e=>`<div><h3><a href="#${e.id}">${e.t}</a></h3><p class="muted">${SUB[e.s]}. NCERT chapter: ${e.ch}</p><ul style="list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px">${e.out.map((o,i)=>`<li class="tk ${rec(e.id).o[i]?'y':''}">${TICK}<span>${o}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`).join('')+'</div>';
  main.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>$('#k'+b.dataset.j).scrollIntoView({behavior:calm?'auto':'smooth'}));
}
function open(e){
  E=e;save.cls=e.c;keep();fresh();
  const r=rec(e.id),list=LAB.filter(x=>x.c===e.c),nx=list[(list.indexOf(e)+1)%list.length];
  main.innerHTML=`<div class="in exp"><div class="crumb"><a href="#home">Back to class ${e.c}</a><span style="align-self:center">${SUB[e.s]}. NCERT chapter: ${e.ch}</span></div>
  <h1>${e.t}</h1><p class="q">${e.q}</p>
  <div class="two"><div><div class="stage" id="stage"></div><div class="say" id="say" aria-live="polite"></div><div class="ctl" id="ctl"></div></div>
  <div class="side"><section id="pre"></section><section><h3>Do these in the lab</h3><ul id="tasks"></ul></section><section><h3>What you will learn</h3><ul id="outs"></ul></section></div></div>
  <div class="low"><section><h2>Your notebook</h2><div class="scroll" id="note"></div></section>
  <section class="why"><h2>Why it happens</h2><details id="why"><summary>Show the explanation</summary>${e.why}<p class="key">${e.key}</p><dl>${e.words.map(w=>`<div><dt>${w[0]}:</dt> <dd>${w[1]}</dd></div>`).join('')}</dl></details></section>
  <section class="full"><h2>Check what you learned</h2><div class="qs" id="qs"></div></section>
  <section class="full"><h2>Doing it in the real lab</h2><p style="margin-top:8px">${e.real}</p></section></div>
  <div class="next"><a href="#${nx.id}">Next: ${nx.t}</a></div></div>`;
  pre();quiz();outs();sig='';all();
  if(r.k.filter(Boolean).length===e.tasks.length)$('#why').open=true;
  cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(loop);
}
function fresh(){S=E.init();S.log=[];t=0}
function pre(){
  const [q,o]=E.pre,r=rec(E.id),done=r.k.filter(Boolean).length===E.tasks.length,ord=order(o.length,seedOf(E.id));
  $('#pre').innerHTML=`<h3>First, predict</h3><p style="margin-top:6px">${q}</p><div class="opts">${ord.map(i=>`<button data-p="${i}" class="${done&&r.p!==null&&i===0?'r':r.p===i?'p':''}" aria-pressed="${r.p===i}">${o[i]}</button>`).join('')}</div>${r.p===null?'':`<p class="fb">${done?(r.p===0?'Your prediction matched the experiment.':'The experiment showed something different from your prediction. That is how scientists learn.'):'Prediction saved. Now test it.'}</p>`}`;
  $('#pre').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{r.p=+b.dataset.p;keep();pre();$(`[data-p="${r.p}"]`).focus()});
}
const outs=()=>{$('#outs').innerHTML=E.out.map((o,i)=>`<li class="tk ${rec(E.id).o[i]?'y':''}">${TICK}<span>${o}</span></li>`).join('')};
function quiz(){
  const r=rec(E.id);
  $('#qs').innerHTML=E.qz.map(([q,o,w],n)=>{const a=r.a[n],ok=a===0;return `<div><h3>${q}</h3><div class="opts">${order(o.length,seedOf(E.id)+n+1).map(i=>`<button data-q="${n}" data-i="${i}" class="${a===i?(ok?'r':'w'):''}" ${ok?'disabled':''}>${o[i]}</button>`).join('')}</div><p class="fb ${ok?'y':'n'}" role="status">${a===undefined?'':ok?'Correct. '+w:'Not quite. Try the experiment again, then choose another answer.'}</p></div>`}).join('');
  $('#qs').querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=+b.dataset.q,i=+b.dataset.i;r.a[n]=i;if(i===0)r.o[n]=1;keep();quiz();outs()});
}
function tasks(){
  const r=rec(E.id);let ch=false;
  E.tasks.forEach((k,i)=>{if(!r.k[i]&&k[1](S)){r.k[i]=1;ch=true}});
  const h=E.tasks.map((k,i)=>`<li class="tk ${r.k[i]?'y':''}">${TICK}<span>${k[0]}</span></li>`).join('');
  if(tasks.h!==h||!$('#tasks').innerHTML){$('#tasks').innerHTML=tasks.h=h}
  if(ch){keep();if(r.k.filter(Boolean).length===E.tasks.length){$('#why').open=true;pre()}}
}
const val=(c)=>`${S[c[1]]}${c[6]?' '+c[6]:''}`;
function controls(){
  const cs=E.ctl(S),g=JSON.stringify(cs);
  if(g!==sig){sig=g;const act=document.activeElement?.id;
    let h='',row='';const flush=()=>{if(row)h+=`<div class="row">${row}</div>`;row=''};
    cs.forEach(c=>{if(c[0]==='btn')row+=`<button id="b-${c[1]}" data-b="${c[1]}" class="${c[3]?'go':''}" ${c[4]?'disabled':''}>${c[2]}</button>`;
      else{flush();if(c[0]==='seg')h+=`<div role="group" aria-label="${c[2]}"><span class="lb">${c[2]}</span><div class="row">${c[3].map(o=>`<button id="s-${c[1]}-${String(o[0]).replace(/\W/g,'')}" data-s="${c[1]}" data-v='${JSON.stringify(o[0])}' ${c[4]?'disabled':''}>${o[1]}</button>`).join('')}</div></div>`;
      else h+=`<div><label class="lb" for="r-${c[1]}">${c[2]}: <output id="o-${c[1]}"></output></label><input type="range" id="r-${c[1]}" data-r="${c[1]}" min="${c[3]}" max="${c[4]}" step="${c[5]}" ${c[7]?'disabled':''}></div>`}});
    row+='<button id="b-reset" data-b="reset">Start again</button>';flush();$('#ctl').innerHTML=h;if(act)document.getElementById(act)?.focus({preventScroll:true})}
  cs.forEach(c=>{if(c[0]==='range'){const i=$('#r-'+c[1]);if(+i.value!==S[c[1]])i.value=S[c[1]];$('#o-'+c[1]).textContent=val(c)}
    if(c[0]==='seg')$('#ctl').querySelectorAll(`[data-s="${c[1]}"]`).forEach(b=>b.setAttribute('aria-pressed',JSON.stringify(S[c[1]])===b.dataset.v))});
}
function note(){const h=S.log.length?`<table><thead><tr>${E.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${S.log.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="muted" style="margin-top:8px">Your results will be written here as you work.</p>';if(note.h!==h||!$('#note').innerHTML)$('#note').innerHTML=note.h=h}
const paint=()=>{$('#stage').innerHTML=svg(E,S,calm?1.3:t,E.t)};
function all(){controls();paint();const m=E.say(S),b=$('#say');if(b.textContent!==m)b.textContent=m;note();tasks()}
function loop(now){
  if(!E)return;raf=requestAnimationFrame(loop);
  const dt=last?Math.min(.05,(now-last)/1000):0;
  if(now-last<30&&last)return;last=now;t+=dt;
  if(E.tick&&E.tick(S,dt))all();else if(!calm)paint();
}
main.addEventListener('click',ev=>{const b=ev.target.closest('#ctl button');if(!b||b.disabled||!E)return;
  if(b.dataset.b){if(b.dataset.b==='reset')fresh();else E.do(b.dataset.b,S)}
  else{const k=b.dataset.s;S[k]=JSON.parse(b.dataset.v);E.set?.(S,k)}all()});
main.addEventListener('input',ev=>{const r=ev.target.dataset?.r;if(!r||!E)return;S[r]=+ev.target.value;E.set?.(S,r);all()});
function route(){
  cancelAnimationFrame(raf);const h=location.hash.slice(1),e=LAB.find(x=>x.id===h);
  tasks.h=note.h=null;if(e)open(e);else if(h==='outcomes')outcomes();else home();scrollTo(0,0);
}
addEventListener('hashchange',route);
window.labTest={state:()=>S,step(sec){for(let i=0;i<sec*25;i++)E.tick?.(S,.04);all()}};
const hot=self.claude?.hot;hot?.snapshot?.(()=>({id:E?.id,S}));
route();
hot?.ready?.(d=>{if(d?.S&&E&&d.id===E.id){S=d.S;sig='';all()}});
}
