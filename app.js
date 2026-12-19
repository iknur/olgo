const $=s=>document.querySelector(s);
const store={
 get(k,d){try{return JSON.parse(localStorage.getItem("oego_"+k))??d}catch{return d}},
 set(k,v){localStorage.setItem("oego_"+k,JSON.stringify(v))}
};
let cat="all",traits=new Set();

function chip(label,on,fn){
 const b=document.createElement("button");
 b.className="chip"+(on?" on":"");b.textContent=label;b.onclick=fn;return b;
}

function renderModels(){
 const box=$("#models");box.innerHTML="";
 const cats=document.createElement("div");cats.className="chips";
 for(const c of["all","sahaba","tabiin","ulama"])
  cats.appendChild(chip(c==="all"?"Все":CATS[c],cat===c,()=>{cat=c;renderModels()}));
 box.appendChild(cats);
 const tr=document.createElement("div");tr.className="chips";
 for(const[id,label]of TRAITS)
  tr.appendChild(chip(label,traits.has(id),()=>{
   traits.has(id)?traits.delete(id):traits.add(id);renderModels();
  }));
 box.appendChild(tr);
 const list=MODELS.filter(m=>(cat==="all"||m.cat===cat)&&
  (traits.size===0||m.traits.some(t=>traits.has(t))));
 if(!list.length){box.appendChild(Object.assign(document.createElement("p"),{className:"empty",textContent:"Пусто"}));return}
 for(const m of list)box.appendChild(modelCard(m));
}

function modelCard(m){
 const el=document.createElement("article");el.className="card";
 const h=document.createElement("h2");h.textContent=m.name;el.appendChild(h);
 const era=document.createElement("div");era.className="era";era.textContent=m.era;el.appendChild(era);
 const tr=document.createElement("div");tr.className="traits";
 for(const t of m.traits)tr.appendChild(chip(TR[t],traits.has(t),()=>{
  traits.has(t)?traits.delete(t):traits.add(t);renderModels();
 }));
 el.appendChild(tr);
 const d=document.createElement("details");
 d.innerHTML=`<summary>Подробнее</summary><div class="body">
  <p>${m.story}</p>
  ${m.quote?`<p class="q">${m.quote.t}</p><p class="src">${m.quote.s}</p>`:""}
  <p><b>Сегодня:</b> ${m.practice}</p></div>`;
 d.addEventListener("toggle",()=>{if(d.open){const s=new Set(store.get("seen",[]));s.add(m.id);store.set("seen",[...s])}});
 el.appendChild(d);
 return el;
}

function renderTest(){
 const box=$("#test");box.innerHTML="";
 const saved=store.get("arch",null);
 if(saved){showArch(saved);return}
 quizStep(0,{});
}
function quizStep(i,scores){
 const box=$("#test");box.innerHTML="";
 if(i>=QUIZ.length){
  const top=Object.entries(scores).sort((a,b)=>b[1]-a[1])[0];
  const arch=top?top[0]:"scholar";store.set("arch",arch);showArch(arch);return;
 }
 const q=QUIZ[i];
 const p=document.createElement("div");p.className="progress";p.textContent=`${i+1} / ${QUIZ.length}`;
 box.appendChild(p);
 const h=document.createElement("p");h.style.marginBottom="12px";h.textContent=q.q;box.appendChild(h);
 for(const[label,val]of q.opts){
  const b=document.createElement("button");b.className="opt";b.textContent=label;
  b.onclick=()=>{scores[val]=(scores[val]||0)+1;quizStep(i+1,scores)};
  box.appendChild(b);
 }
}
function showArch(arch){
 const box=$("#test");box.innerHTML="";
 const h=document.createElement("h2");h.textContent="Твой архетип: "+ARCH[arch];box.appendChild(h);
 const p=document.createElement("p");p.className="progress";p.textContent="Твои модели:";box.appendChild(p);
 for(const id of(ARCH_MODELS[arch]||[]).slice(0,3)){
  const m=MODELS.find(x=>x.id===id);if(m)box.appendChild(modelCard(m));
 }
 const r=document.createElement("button");r.className="opt";r.textContent="Пройти заново";
 r.onclick=()=>{localStorage.removeItem("oego_arch");renderTest()};
 box.appendChild(r);
}

function renderGames(){
 const box=$("#games");box.innerHTML="";
 for(const g of GAMES){
  const el=document.createElement("article");el.className="card";
  const h=document.createElement("h2");h.textContent=g.name;el.appendChild(h);
  const d=document.createElement("div");d.className="era";d.textContent=g.desc+" · "+g.age;el.appendChild(d);
  if(!g.soon){
   const b=document.createElement("button");b.className="opt";b.style.marginTop="10px";b.textContent="Играть";
   b.onclick=()=>({memory:playMemory,team:playTeam,timeline:playTimeline}[g.id]||playGuess)();el.appendChild(b);
  }else{
   const s=document.createElement("details");
   s.innerHTML="<summary>Скоро</summary><div class='body'><p>В разработке.</p></div>";
   el.appendChild(s);
  }
  box.appendChild(el);
 }
}

function playGuess(){
 const box=$("#test");
 let round=0,score=0,best=store.get("best",0);
 const pool=[...MODELS];
 function next(){
  box.innerHTML="";
  if(round>=5){
   if(score>best){best=score;store.set("best",best)}
   const h=document.createElement("h2");h.textContent=`Счёт: ${score} / 5`;box.appendChild(h);
   const b=document.createElement("button");b.className="opt";b.textContent="Ещё раз";
   b.onclick=()=>{round=0;score=0;next()};box.appendChild(b);return;
  }
  const idx=Math.floor(Math.random()*pool.length);
  const m=pool.splice(idx,1)[0];round++;
  const p=document.createElement("div");p.className="progress";p.textContent=`${round} / 5 · счёт ${score}`;
  const h=document.createElement("h2");h.textContent="Кто это?";
  const tr=document.createElement("div");tr.className="traits";
  for(const t of m.traits.slice(0,3))tr.appendChild(chip(TR[t],false,()=>{}));
  const d=document.createElement("details");
  d.innerHTML=`<summary>Подсказка</summary><div class="body"><p>${m.story.slice(0,120)}…</p></div>`;
  box.append(p,h,tr,d);
  const others=MODELS.filter(x=>x.id!==m.id).sort(()=>Math.random()-.5).slice(0,3);
  const opts=[m,...others].sort(()=>Math.random()-.5);
  for(const o of opts){
   const b=document.createElement("button");b.className="opt";b.textContent=o.name;
   b.onclick=()=>{if(o.id===m.id)score++;next()};
   box.appendChild(b);
  }
 }
 next();
}

function playMemory(){
 const box=$("#test");
 function start(){
  const pool=[...MODELS].sort(()=>Math.random()-.5).slice(0,6);
  const cards=pool.flatMap(m=>[
   {t:m.name,pair:m.id},
   {t:m.practice.length>36?m.practice.slice(0,36)+"…":m.practice,pair:m.id}
  ]).sort(()=>Math.random()-.5);
  let open=null,lock=false,matches=0,moves=0;
  box.innerHTML="";
  const h=document.createElement("h2");h.textContent="Memory pairs";box.appendChild(h);
  const p=document.createElement("div");p.className="progress";p.textContent="Сопоставь: название и практика";box.appendChild(p);
  const grid=document.createElement("div");grid.className="mgrid";
  for(const c of cards){
   const b=document.createElement("button");b.className="mcard";b.dataset.pair=c.pair;b.textContent=c.t;
   b.onclick=()=>{
    if(lock||b.classList.contains("flip"))return;
    b.classList.add("flip");
    if(!open){open=b;return}
    moves++;p.textContent="Ходы: "+moves;
    if(open.dataset.pair===b.dataset.pair){
     open.classList.add("hit");b.classList.add("hit");open=null;
     if(++matches===6)setTimeout(()=>{p.textContent="Готово за "+moves+" ходов"},400);
    }else{
     lock=true;
     setTimeout(()=>{open.classList.remove("flip");b.classList.remove("flip");open=null;lock=false},700);
    }
   };
   grid.appendChild(b);
  }
  box.appendChild(grid);
  const again=document.createElement("button");again.className="opt";again.textContent="Ещё раз";again.onclick=start;
  box.appendChild(again);
 }
 start();
}

function playTeam(){
 const box=$("#test");
 const MISSIONS=[
  {need:["courage","strength"],t:"Нужна армия для битвы"},
  {need:["business","generosity"],t:"Нужен купец для торга"},
  {need:["scholarship","memory"],t:"Нужен учёный для толкования"},
  {need:["patience","zuhd"],t:"Нужен наставник для терпения"}
 ];
 function start(){
  const m=MISSIONS[Math.floor(Math.random()*MISSIONS.length)];
  let picked=[],round=1;
  const need=m.need.filter(t=>new Set(MODELS.flatMap(x=>x.traits)).has(t));
  const pool=[...MODELS].sort(()=>Math.random()-.5);
  function draw(){
   box.innerHTML="";
   const h=document.createElement("h2");h.textContent="Собери армию";box.appendChild(h);
   const p=document.createElement("div");p.className="progress";
   p.textContent=m.t+" · "+round+"/5";box.appendChild(p);
   const tr=document.createElement("div");tr.className="traits";
   for(const t of need)tr.appendChild(chip(TR[t],false,()=>{}));
   box.appendChild(tr);
   const sc=document.createElement("p");sc.style.margin="8px 0";
   sc.textContent="Подходит: "+picked.length+" / 5";box.appendChild(sc);
   const o=pool.shift();
   if(!o){
    const d=document.createElement("details");
    d.innerHTML="<summary>Итог</summary><div class='body'><p>Собрано: "+
      picked.map(x=>x.name).join(", ")+"</p></div>";
    box.appendChild(d);
    const b=document.createElement("button");b.className="opt";b.textContent="Ещё раз";b.onclick=start;
    box.appendChild(b);return;
   }
   const yes=need.filter(t=>o.traits.includes(t)).length>0;
   const b=document.createElement("button");b.className="opt";b.textContent=o.name;
   b.onclick=()=>{if(yes)picked.push(o);round++;draw()};
   box.appendChild(b);
   const n=document.createElement("button");n.className="opt";n.textContent="Пропустить";
   n.onclick=()=>{round++;draw()};
   box.appendChild(n);
  }
  draw();
 }
 start();
}

function playTimeline(){
 const box=$("#test");
 function start(){
  const items=[...EVENTS].sort(()=>Math.random()-.5);
  let pos=0;
  function draw(){
   box.innerHTML="";
   const h=document.createElement("h2");h.textContent="Лента времени";box.appendChild(h);
   const p=document.createElement("div");p.className="progress";
   p.textContent="Вставь: "+items[pos].t+" ("+items[pos].y+")";box.appendChild(p);
   const list=document.createElement("div");list.className="mgrid";
   EVENTS.forEach(function(ev,i){
    const b=document.createElement("button");b.className="mcard";b.textContent=ev.t;
    b.onclick=function(){
     if(i===pos){
      b.classList.add("hit");
      if(++pos>=EVENTS.length){
       setTimeout(function(){p.textContent="Готово!"},300);
       const again=document.createElement("button");again.className="opt";again.textContent="Ещё раз";again.onclick=start;
       box.appendChild(again);
      }else draw();
     }else b.classList.add("flip");
    };
    list.appendChild(b);
   });
   box.appendChild(list);
  }
  draw();
 }
 start();
}

function renderProfile(){
 const box=$("#profile");box.innerHTML="";
 const seen=store.get("seen",[]).length;
 const best=store.get("best",0);
 const arch=store.get("arch",null);
 const stats=[["Изучено моделей",seen+" / "+MODELS.length],
  ["Лучший счёт в игре",best+" / 5"],
  ["Архетип",arch?ARCH[arch]:"не пройден"]];
 for(const[k,v]of stats){
  const el=document.createElement("article");el.className="card";
  el.innerHTML=`<h2>${k}</h2><div class="era">${v}</div>`;
  box.appendChild(el);
 }
 const b=document.createElement("button");b.className="opt";b.textContent="Сбросить прогресс";
 b.onclick=()=>{["seen","best","arch"].forEach(k=>localStorage.removeItem("oego_"+k));renderProfile()};
 box.appendChild(b);
}

const renderers={models:renderModels,test:renderTest,games:renderGames,profile:renderProfile};
document.querySelectorAll("nav button").forEach(b=>{
 b.onclick=()=>{
  document.querySelectorAll("nav button").forEach(x=>x.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");b.dataset.tab;
  $("#"+b.dataset.tab).classList.add("active");
  renderers[b.dataset.tab]();
 };
});

let defPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{
 e.preventDefault();defPrompt=e;$("#installBtn").hidden=false;
});
$("#installBtn").onclick=async()=>{
 if(!defPrompt)return;
 defPrompt.prompt();await defPrompt.userChoice;
 defPrompt=null;$("#installBtn").hidden=true;
};
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
renderModels();
