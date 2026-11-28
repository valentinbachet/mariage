/* =====================================================================
   MINI-JEUX DE LA SEMAINE · un petit jeu sévillan de 7 jours, de temps en temps
   - chaque jeu a son sous-onglet dans Jeux, visible seulement pendant sa semaine
     (et en « mode test » des jeux du soir, pour l'essayer avant)
   - son classement de la semaine : {live|test}/mj/{jeu}/p/{clé} = { n: prénom, best, t }
   - son badge, ajouté à BADGES_LIST (from = début du jeu)
   - nouveau.js lit MINIGAMES_ACTIVE() pour poser « Nouveau » sur le sous-onglet
   Chargé avant nouveau.js et badges.js.
   ===================================================================== */
(function(){
const L3=(fr,es,en)=>({fr,es,en});
const at=d=>now()>=Date.parse(d);
const sim=()=>simOffset!=null;
const testMode=()=>!!(window.Live&&Live.test());

/* ---------- textes communs ---------- */
const MT={
 fr:{week:(a,b)=>`Du ${a} au ${b}`,top:"Classement de la semaine",none:"Personne n'a encore joué. À vous !",you:"vous",
  name:"Votre prénom pour le classement",namePh:"Prénom",save:"Enregistrer",best:"Votre record",ends:d=>`Jusqu'au ${d} à minuit`,
  offline:"Classement indisponible hors connexion.",guest:"Un invité",test:"Mode test : classement séparé de celui des invités.",simNote:"Aperçu : rien n'est enregistré."},
 es:{week:(a,b)=>`Del ${a} al ${b}`,top:"Clasificación de la semana",none:"Nadie ha jugado todavía. ¡Te toca!",you:"tú",
  name:"Tu nombre para la clasificación",namePh:"Nombre",save:"Guardar",best:"Tu récord",ends:d=>`Hasta el ${d} a medianoche`,
  offline:"Clasificación no disponible sin conexión.",guest:"Un invitado",test:"Modo prueba: clasificación separada de la de los invitados.",simNote:"Vista previa: no se guarda nada."},
 en:{week:(a,b)=>`From ${a} to ${b}`,top:"This week's leaderboard",none:"Nobody has played yet. Your turn!",you:"you",
  name:"Your first name for the leaderboard",namePh:"First name",save:"Save",best:"Your best",ends:d=>`Until midnight on ${d}`,
  offline:"Leaderboard unavailable offline.",guest:"A guest",test:"Test mode: separate from the guests' leaderboard.",simNote:"Preview: nothing is saved."}};
const mt=k=>(MT[lang]||MT.fr)[k]??MT.fr[k];
const dFmt=s=>new Intl.DateTimeFormat({fr:"fr-FR",es:"es-ES",en:"en-GB"}[lang]||"fr-FR",{timeZone:"Europe/Madrid",day:"numeric",month:"long"}).format(new Date(s));

/* ---------- calendrier validé ---------- */
/* to = minuit qui suit le dernier jour (heure de Séville) ; ready:false = pas encore codé, jamais affiché */
const GAMES=[
 {id:"belen",sub:"mj-belen",from:"2026-12-20T00:00:00+01:00",to:"2026-12-27T00:00:00+01:00",label:L3("Belén","Belén","Belén"),img:"img/drape/jeu-belen.svg",ready:true},
 {id:"caramelos",sub:"mj-caramelos",from:"2027-01-01T00:00:00+01:00",to:"2027-01-08T00:00:00+01:00",label:L3("Reyes","Reyes","Reyes"),img:"img/drape/jeu-caramelos.svg",ready:true},
 {id:"andalucia",sub:"mj-28f",from:"2027-02-22T00:00:00+01:00",to:"2027-03-01T00:00:00+01:00",label:L3("28-F","28-F","28-F"),ready:false},
 {id:"santacruz",sub:"mj-santacruz",from:"2027-03-22T00:00:00+01:00",to:"2027-03-29T00:00:00+02:00",label:L3("Santa Cruz","Santa Cruz","Santa Cruz"),ready:false},
 {id:"sevillanas",sub:"mj-sevillanas",from:"2027-04-12T00:00:00+02:00",to:"2027-04-19T00:00:00+02:00",label:L3("Sevillanas","Sevillanas","Sevillanas"),ready:false}
];
const live=g=>g.ready&&!!g.mount&&(testMode()||(at(g.from)&&!at(g.to)));
window.MINIGAMES_ACTIVE=()=>GAMES.filter(live).map(g=>({id:g.id,sub:g.sub}));

/* ---------- badges (icônes 24×24, même trait que badges.js) ---------- */
window.MG_ICONS={
 melchor:'<path d="M4 17.5L3 8l5 4 4-7 4 7 5-4-1 9.5z"/><path d="M4 21h16"/><circle cx="12" cy="13.5" r="1.3"/>',
 pastorcillo:'<path d="M8 21V9.5a3.5 3.5 0 0 1 7 0v.8"/><path d="M15 10.3v1.2"/><path d="M5 21h10"/><path d="M18 3.2l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z"/>'
};
const BADGES=[
 {id:"pastorcillo",game:"belen",ico:"pastorcillo",name:L3("El Pastorcillo","El Pastorcillo","El Pastorcillo"),
  how:L3("Trouver le petit berger caché dans le Belén.","Encontrar al pastorcillo escondido en el Belén.","Find the little shepherd hidden in the Belén.")},
 {id:"melchor",game:"caramelos",ico:"melchor",name:L3("Melchor","Melchor","Melchor"),
  how:L3("Attraper le caramel à couronne lancé par le char de Melchor.","Coger el caramelo de la corona que lanza la carroza de Melchor.","Catch the crowned sweet thrown from Melchor's float.")}
];
function addBadges(){const B=window.BADGES_LIST;if(!B)return;
 BADGES.forEach(b=>{const g=GAMES.find(x=>x.id===b.game);if(!g||!g.ready||B.some(x=>x.id===b.id))return;B.push({...b,from:()=>g.from,until:()=>g.to})})}

/* ---------- classement de la semaine ---------- */
const meKey=()=>(window.Profile&&Profile.key&&Profile.key())||"d_"+(window.Live?Live.dev:"x");
const myName=()=>{const n=(typeof knownName==="function"&&knownName())||store.get("mjName","");return String(n||"").trim().split(/\s+/)[0].slice(0,20)};
async function onDb(fn){if(!window.Live)throw new Error("live");try{await Live.hold();return await fn(Live.db)}finally{Live.release()}}
/* lower = le plus petit gagne (un temps), sinon le plus grand (des points) */
async function submit(g,score){
 if(sim())return;
 const n=myName(),lower=!!g.lower;
 try{await onDb(db=>db.tx("mj/"+g.id+"/p/"+meKey(),cur=>{cur=cur||{};const b=cur.best;
  const better=b==null||(lower?score<b:score>b);
  if(!better&&(cur.n||!n))return undefined;
  return{n:n||cur.n||null,best:better?score:b,t:better?db.now():(cur.t||db.now())}}))}catch(e){}
 loadBoard(g);
}
const boards={};
async function loadBoard(g){
 try{const raw=await onDb(db=>db.get("mj/"+g.id+"/p"))||{};
  const L=Object.entries(raw).filter(([k,v])=>v&&v.best!=null).map(([k,v])=>({k,n:v.n,best:v.best,t:v.t||0}))
   .sort((a,b)=>(g.lower?a.best-b.best:b.best-a.best)||a.t-b.t);
  boards[g.id]=L}catch(e){boards[g.id]=boards[g.id]||null}
 paintBoard(g);
}
function paintBoard(g){
 const box=document.querySelector(`.sub[data-subp="${g.sub}"] .mjboard`);if(!box)return;
 const L=boards[g.id],me=meKey();
 let h=`<div class="topline">${mt("top")}</div>`;
 if(L===undefined)h+=`<p class="muted mjnote">…</p>`;
 else if(L===null)h+=`<p class="muted mjnote">${mt("offline")}</p>`;
 else if(!L.length)h+=`<p class="muted mjnote">${mt("none")}</p>`;
 else{const top=L.slice(0,10),mi=L.findIndex(x=>x.k===me);
  h+=`<ol class="lb">${top.map((x,i)=>`<li class="${x.k===me?"me":""}"><span class="rk">${i+1}</span><span class="nm">${esc(x.n||mt("guest"))}${x.k===me?`<small>${mt("you")}</small>`:""}</span><b class="tabnum">${g.fmt(x.best)}</b></li>`).join("")}</ol>`;
  if(mi>=10)h+=`<ol class="lb" start="${mi+1}"><li class="me"><span class="rk">${mi+1}</span><span class="nm">${esc(L[mi].n||mt("guest"))}<small>${mt("you")}</small></span><b class="tabnum">${g.fmt(L[mi].best)}</b></li></ol>`}
 if(testMode())h+=`<p class="muted mjnote">${mt("test")}</p>`;
 box.innerHTML=h;
}

/* prénom demandé une fois, si le site ne le connaît pas encore */
function nameForm(after){
 if(myName())return"";
 return `<form class="mjname"><label>${mt("name")}<input maxlength="20" autocomplete="given-name" placeholder="${mt("namePh")}"></label><button class="btn btn-gold">${mt("save")}</button></form>`;
}
document.addEventListener("submit",e=>{const f=e.target.closest(".mjname");if(!f)return;e.preventDefault();e.stopPropagation();
 const v=f.querySelector("input").value.trim();if(!v)return;store.set("mjName",v.slice(0,20));
 const g=GAMES.find(x=>f.closest(`.sub[data-subp="${x.sub}"]`));f.remove();if(g&&g.lastScore!=null)submit(g,g.lastScore)},true);

/* ---------- sous-onglets ---------- */
function ensure(){
 const seg=document.getElementById("seg"),host=document.querySelector("#jeux .wrap");if(!seg||!host)return;
 let changed=false;
 GAMES.forEach(g=>{
  const on=live(g);let b=seg.querySelector(`button[data-sub="${g.sub}"]`),p=host.querySelector(`.sub[data-subp="${g.sub}"]`);
  if(on&&!b){b=document.createElement("button");b.type="button";b.dataset.sub=g.sub;b.style.setProperty("--simg",`url(${g.img})`);
   seg.insertBefore(b,seg.querySelector('button[data-sub="capsule"]'));
   p=document.createElement("div");p.className="sub mj";p.dataset.subp=g.sub;
   const last=host.querySelector('.sub[data-subp="capsule"]');last.parentNode.insertBefore(p,last.nextSibling);
   g.mount(p,g);loadBoard(g);changed=true}
  if(!on&&b){const was=b.getAttribute("aria-pressed")==="true";b.remove();if(p)p.remove();if(was)showSub("playlist");changed=true}
  if(b)b.textContent=pick(g.label);
 });
 if(changed&&window.Nouveau)Nouveau.paint();
 /* on revient sur le sous-onglet laissé ouvert à la dernière visite */
 const want=ensure.want;if(want&&seg.querySelector(`button[data-sub="${want}"]`)){ensure.want=null;if(curSub!==want)showSub(want)}
}
try{const s=JSON.parse(localStorage.getItem("av27_sub"));if(/^mj-/.test(s))ensure.want=s}catch(e){}
if(typeof renderAll==="function"){const r0=window.renderAll;window.renderAll=function(){const r=r0.apply(this,arguments);ensure();GAMES.forEach(g=>{if(g.refresh&&live(g))g.refresh()});return r}}
if(typeof showSub==="function"){const s0=window.showSub;window.showSub=function(k){const r=s0.apply(this,arguments);const g=GAMES.find(x=>x.sub===k);if(g&&live(g))loadBoard(g);return r}}

/* ---------- style commun ---------- */
const css=document.createElement("style");css.textContent=`
.mjnote{margin:10px 0 0;font-size:13.5px}
.mjname{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin:12px 0 0}
.mjname label{flex:1;min-width:160px;font-size:13px;color:var(--ink-soft)}
.mjname input{display:block;width:100%;margin-top:4px}
.lb li.me .nm{font-weight:600}
.sub.mj .lb b{font:400 21px/1 var(--display);letter-spacing:0}
.sub.mj .bscene,.sub.mj .ccv{outline:0;box-shadow:0 0 0 1px var(--line),0 8px 24px rgba(94,80,50,.08)}
.bitem.closed .bname,.bstrike{text-decoration:line-through;text-decoration-thickness:1px;opacity:.55}
.bitem.closed .bmed{opacity:.4}
`;document.head.appendChild(css);

window.MiniJeux={GAMES,BADGES,ensure,submit,loadBoard,paintBoard,nameForm,mt,dFmt,myName,addBadges};
document.addEventListener("DOMContentLoaded",()=>{addBadges();ensure()});
setInterval(ensure,30000);
})();


/* =====================================================================
   BELÉN · 20-26 décembre 2026
   Une crèche sévillane : retrouver les 8 objets de la liste le plus vite possible.
   Chaque partie les cache ailleurs. Un mauvais toucher coûte 2 secondes.
   Le classement garde le meilleur temps. (Un petit berger se cache aussi, hors liste.)
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="belen");if(!g)return;
const L3=(fr,es,en)=>({fr,es,en});
const PEN=2000,W=360,H=450;
const T={
 fr:{intro:"Le Belén de la semaine : retrouvez les 8 objets cachés dans la crèche, le plus vite possible. Chaque partie les cache ailleurs, et un mauvais toucher coûte 2 secondes.",
  play:"Jouer",again:"Rejouer",find:"À trouver",miss:"Raté : +2 s",done:"Tout trouvé !",time:"Votre temps",rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,
  pens:n=>n?`dont ${n} × 2 s de pénalité`:"sans pénalité",lost:"¡El pastorcillo perdido!"},
 es:{intro:"El Belén de la semana: encuentra los 8 objetos escondidos lo más rápido posible. Cada partida los esconde en otro sitio, y cada toque fallido cuesta 2 segundos.",
  play:"Jugar",again:"Otra vez",find:"Por encontrar",miss:"Fallo: +2 s",done:"¡Todo encontrado!",time:"Tu tiempo",rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,
  pens:n=>n?`con ${n} × 2 s de penalización`:"sin penalización",lost:"¡El pastorcillo perdido!"},
 en:{intro:"This week's Belén: find the 8 objects hidden in the nativity scene, as fast as you can. Each game hides them somewhere new, and a wrong tap costs 2 seconds.",
  play:"Play",again:"Play again",find:"To find",miss:"Miss: +2 s",done:"All found!",time:"Your time",rec:"New record!",notRec:t=>`Your record is still ${t}.`,
  pens:n=>n?`including ${n} × 2 s penalty`:"no penalty",lost:"¡El pastorcillo perdido!"}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.lower=true;
g.fmt=ms=>{const s=ms/1000;return s<60?s.toFixed(1).replace(".",lang==="en"?".":",")+" s":Math.floor(s/60)+" min "+String(Math.floor(s%60)).padStart(2,"0")};

/* ---------- objets (dessinés autour de 0,0, ~24 unités ; traits fins comme les illustrations du site) ---------- */
const OBJ={
 oveja:{n:L3("Mouton","Oveja","Sheep"),d:'<g><path d="M-5 6v5M-1 7v4.5M3 7v4.5M6 6v5" stroke="#2b2a28" stroke-width="1.1"/><g fill="#fbf8f2" stroke="#cfc4b2" stroke-width=".5"><circle cx="-7" cy="1" r="4.4"/><circle cx="-3" cy="-3.2" r="4.6"/><circle cx="2.4" cy="-3.4" r="4.6"/><circle cx="6" cy="1" r="4.2"/><circle cx="-2" cy="3.4" r="4.4"/><circle cx="3" cy="3.6" r="4.2"/></g><path d="M-6 0a1.6 1.6 0 0 1 3 0M-1-3a1.6 1.6 0 0 1 3 0M3 1a1.6 1.6 0 0 1 3 0M-3 4a1.6 1.6 0 0 1 3 0" fill="none" stroke="#cfc4b2" stroke-width=".5"/><path d="M8.6-4.6c3-.8 5.4.8 5.4 3.2 0 2-1.6 3.4-3.6 3.4-2.2 0-3.6-1.6-3.4-3.6z" fill="#2b2a28"/><path d="M8.4-3.8l-2.6-1.6" stroke="#2b2a28" stroke-width="1.3" stroke-linecap="round"/><circle cx="11.6" cy="-2" r=".55" fill="#fbf8f2"/></g>'},
 mula:{n:L3("Mule","Mula","Mule"),d:'<g><path d="M-8.6 3v7.4M-5.4 3.6v6.8M3 3.6v6.8M5.6 3v7.4" stroke="#6d5e45" stroke-width="1.5"/><path d="M-8.6 10.4h1.4M-5.4 10.4h1.4M3 10.4h1.4M5.6 10.4h1.4" stroke="#2b2a28" stroke-width="1"/><path d="M-11 -2c-2 1-3 4-2 7" fill="none" stroke="#6d5e45" stroke-width="1"/><path d="M-11 0c0-3 2-5 5-5h9c3 0 4 2 5 0l3-5c1-1 2.6-1 3.4 0l1.6 3.6c.4 1-.2 2-1.2 2l-2.4.2-2.4 5.2c-1 2-2 3-4 3H-7c-2.4 0-4-1.6-4-4z" fill="#8c7a5e"/><path d="M8.4-10l-1.4-4 2.2 1.6zM10.8-9.8l.4-4.2 1.4 2.4z" fill="#6d5e45"/><path d="M6.6-6c1-1.6 2-3 3-4" stroke="#6d5e45" stroke-width="1.2" fill="none"/><circle cx="11.6" cy="-7.6" r=".6" fill="#2b2a28"/><path d="M-5-5h7v6h-7z" fill="#a0523a"/><path d="M-5 1h7" stroke="#b39663" stroke-width=".6"/><path d="M-4.4 1v1.2M-2.6 1v1.2M-.8 1v1.2M1 1v1.2" stroke="#b39663" stroke-width=".4"/></g>'},
 gallo:{n:L3("Coq","Gallo","Rooster"),d:'<g><path d="M0 6v5M3 6v5M-1 11h2.4M2.2 11h2.4" stroke="#b39663" stroke-width=".9"/><path d="M-5-1c-6-1-9-6-7-11 1 4 3 5 5 5-3-4-2-8 1-10-1 4 0 7 3 8z" fill="#5e6b42"/><path d="M-9-7c1 2 2 3 3 3.4M-6-11c0 3 1 5 2 6" stroke="#4b5634" stroke-width=".5" fill="none"/><path d="M-6 6c-4-6 0-13 7-12 5 1 6 6 4 10z" fill="#c29a6b"/><path d="M-3 0c2 1 5 1 7-1M-3 3c2 1 4 1 6 0" stroke="#a8825a" stroke-width=".5" fill="none"/><circle cx="3" cy="-7" r="3.4" fill="#c29a6b"/><path d="M.6-10.2l.8-3 1.4 1.8 1.2-2.2 1 2.2.8-.4-.2 2.2z" fill="#c4553e"/><path d="M5-5.4c.6 1.4.2 2.6-.6 3" stroke="#c4553e" stroke-width="1.1" fill="none"/><path d="M6.2-7.6l3 .9-3 1.1z" fill="#b39663"/><circle cx="3.8" cy="-7.6" r=".55" fill="#2b2a28"/></g>'},
 cantaro:{n:L3("Cruche","Cántaro","Jug"),d:'<g><path d="M-4-11h8M-3.4-11l-.6 3.6c-5 2-7 6-6 11 1 5 5 8 10 8s9-3 10-8c1-5-1-9-6-11L3.4-11" fill="#c29a6b"/><path d="M-4.4-11.4h8.8" stroke="#a8825a" stroke-width="1.2"/><path d="M5-7c5-1 7 4 3 8" fill="none" stroke="#a8825a" stroke-width="1.4"/><path d="M-9 0h18" stroke="#fbf8f2" stroke-width="1.6"/><path d="M-9.4-1.6h18.8M-9.4 1.6h18.8" stroke="#a8825a" stroke-width=".4"/><g fill="#5e6b42"><circle cx="-6" cy="0" r=".7"/><circle cx="-2" cy="0" r=".7"/><circle cx="2" cy="0" r=".7"/><circle cx="6" cy="0" r=".7"/></g><path d="M-6.4-4c-1 2-1 5 0 8" stroke="#e2c49a" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>'},
 farol:{n:L3("Lampion de la Feria","Farolillo","Feria lantern"),d:'<g><path d="M0-15v3" stroke="#2b2a28" stroke-width=".8"/><path d="M-3-12h6v2h-6z" fill="#2b2a28"/><circle cx="0" cy="0" r="10" fill="#fbf8f2"/><path d="M-6-8c-2 5-2 11 0 16M0-10v20M6-8c2 5 2 11 0 16M-10 0h20" stroke="#d6cbbe" stroke-width=".5" fill="none"/><circle cx="0" cy="0" r="10" fill="none" stroke="#2b2a28" stroke-width=".6"/><g fill="#c4553e"><circle cx="-4" cy="-4.4" r="1.7"/><circle cx="4" cy="-5" r="1.7"/><circle cx="0" cy="1" r="1.7"/><circle cx="-5.6" cy="4" r="1.7"/><circle cx="5.4" cy="4.2" r="1.7"/><circle cx="0" cy="-8.2" r="1.2"/><circle cx="0" cy="7.8" r="1.2"/><circle cx="-8.4" cy="-1" r="1"/><circle cx="8.4" cy="-1" r="1"/></g><path d="M-2.4 10h4.8l-.6 2h-3.6z" fill="#2b2a28"/></g>'},
 naranja:{n:L3("Orange","Naranja","Orange"),d:'<g><circle cx="0" cy="2" r="8" fill="#d08a3a"/><circle cx="0" cy="2" r="8" fill="none" stroke="#b06d28" stroke-width=".5"/><g fill="#b06d28"><circle cx="3" cy="4" r=".4"/><circle cx="-4" cy="5" r=".4"/><circle cx="1" cy="7" r=".4"/><circle cx="5" cy="0" r=".4"/><circle cx="-1" cy="4" r=".4"/></g><path d="M-3.6-1.4a4 4 0 0 1 3-2.4" stroke="#f0c27e" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M0-6c2-4 6-5 9-4-1 3-5 5-9 4z" fill="#5e6b42"/><path d="M0-6c3-1.4 5-2.6 8.4-3.8" stroke="#8a9a6a" stroke-width=".5"/><path d="M0-5.6V-7.8" stroke="#6d5e45" stroke-width="1"/></g>'},
 pez:{n:L3("Poisson","Pez","Fish"),d:'<g><path d="M-10 0l-6.4-5.4c-.4 3.6-.4 7.2 0 10.8z" fill="#76867f"/><path d="M-15.4-3.6l4.4 3.4M-15.6 0h5M-15.4 3.6l4.4-3.4" stroke="#5f6e68" stroke-width=".4"/><path d="M-10 0c5-7 13-7 17 0-4 7-12 7-17 0z" fill="#8f9e98"/><path d="M-2-4.6c1.6-3 4-3.6 5.4-3-.4 1.4-1.4 2.4-2.4 3" fill="#76867f"/><path d="M2-5.4c-1.4 3.4-1.4 7.4 0 10.8" stroke="#76867f" stroke-width=".6" fill="none"/><path d="M-6-1.4a2 2 0 0 1 3 0M-3 1.6a2 2 0 0 1 3 0M-6 1.6a2 2 0 0 1 3 0M-3-1.4a2 2 0 0 1 3 0" stroke="#b7c4c4" stroke-width=".5" fill="none"/><circle cx="3.6" cy="-1.4" r="1.3" fill="#fbf8f2"/><circle cx="3.8" cy="-1.4" r=".7" fill="#2b2a28"/><path d="M6.8 1c-.8.4-1.6.4-2.2 0" stroke="#5f6e68" stroke-width=".5" fill="none"/></g>'},
 campana:{n:L3("Cloche","Campana","Bell"),d:'<g><path d="M-5-13h10v2.4h-10z" fill="#8c7a5e"/><path d="M0-10.6v-.8" stroke="#8c7a5e" stroke-width="2"/><path d="M-9 7c2-2 2-6 2-9a7 7 0 0 1 14 0c0 3 0 7 2 9z" fill="#b39663"/><path d="M-9.4 7h18.8" stroke="#8c7a5e" stroke-width="1.2"/><path d="M-7.4 1.4h14.8M-6.8-1h13.6" stroke="#8c7a5e" stroke-width=".5"/><path d="M-4.4-6c-1 2-1.4 6-1.6 10" stroke="#e1cb94" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M0 7.6v1.4" stroke="#6d5e45" stroke-width="1"/><circle cx="0" cy="10" r="2" fill="#8c7a5e"/></g>'},
 abanico:{n:L3("Éventail","Abanico","Fan"),d:'<g><path d="M0 8L-12-4a17 17 0 0 1 24 0z" fill="#a0523a"/><path d="M-12-4a17 17 0 0 1 24 0" fill="none" stroke="#fbf8f2" stroke-width="1.6" stroke-dasharray="1.6 1"/><path d="M0 8L-9-7M0 8L-4.6-9.8M0 8V-11M0 8L4.6-9.8M0 8L9-7" stroke="#86432f" stroke-width=".5"/><g fill="#fbf8f2"><circle cx="-5" cy="-3" r="1"/><circle cx="0" cy="-5" r="1"/><circle cx="5" cy="-3" r="1"/><circle cx="-2.4" cy="0" r=".7"/><circle cx="2.4" cy="0" r=".7"/></g><path d="M-1.6 8.4h3.2l-.4 3h-2.4z" fill="#2b2a28"/><circle cx="0" cy="8" r="1.4" fill="#b39663"/></g>'},
 cesta:{n:L3("Panier","Cesta","Basket"),d:'<g><path d="M-8-2c0-10 16-10 16 0" fill="none" stroke="#8c7a5e" stroke-width="1.5"/><path d="M-8-2c0-10 16-10 16 0" fill="none" stroke="#c9ad7a" stroke-width=".5" stroke-dasharray="1.4 1.4"/><circle cx="-4" cy="-3.6" r="2.4" fill="#d08a3a"/><circle cx="1" cy="-4" r="2.4" fill="#fbf8f2" stroke="#d6cbbe" stroke-width=".4"/><circle cx="5" cy="-3" r="2" fill="#5e6b42"/><path d="M-10-2h20l-3 11h-14z" fill="#b39663"/><path d="M-9.4 1.4h18.8M-8.6 4.6h17.2M-7.8 7.6h15.6" stroke="#8c7a5e" stroke-width=".6"/><path d="M-6-2l-1 11M-2-2l-.4 11M2-2l.4 11M6-2l1 11" stroke="#8c7a5e" stroke-width=".4"/><path d="M-10.4-2.2h20.8" stroke="#8c7a5e" stroke-width="1.1"/></g>'}
};
const KEYS=Object.keys(OBJ);
/* le petit berger : plus petit, hors liste */
const PASTOR='<g><path d="M5.6 8.4V-7a2.4 2.4 0 0 0-4.6 0" fill="none" stroke="#8c7a5e" stroke-width="1"/><path d="M-1 5v3M1.6 5v3" stroke="#2b2a28" stroke-width="1"/><path d="M-4 5l1.4-9.4h5.2L4 5z" fill="#6b7a4b"/><path d="M-2.6-4.4L4 5" stroke="#fbf8f2" stroke-width=".9"/><path d="M-.6-1v5M1.4-1v5" stroke="#4b5634" stroke-width=".4"/><circle cx="0" cy="-7" r="2.6" fill="#d8c3a5"/><path d="M-3.6-8h7.2" stroke="#8c7a5e" stroke-width=".9"/><path d="M-2.4-8.2a2.4 2.4 0 0 1 4.8 0z" fill="#8c7a5e"/></g>';

/* emplacements possibles (dans le décor, jamais dans le portal) ; w = au bord de l'eau */
const SLOTS=[[34,252],[92,236],[268,236],[330,250],[26,298],[78,318],[122,292],[248,300],[300,312],[342,330],[58,358],[128,352],[232,356],[312,362],[178,352],
 [44,402,"w"],[148,398,"w"],[214,404,"w"],[288,400,"w"],[334,396,"w"],[96,432],[258,434],[20,436],[176,436],[340,436],[140,252],[220,250]];

/* ---------- la scène : aplats de la palette du site, traits fins, ornements ---------- */
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}
const C={paper:"#f3ece0",paper2:"#ece3d3",wall:"#fbf8f2",shade:"#e6dccb",olive:"#5e6b42",olive2:"#6b7a4b",olive3:"#4b5634",sage:"#dfe3cc",sage2:"#cdd5b6",sage3:"#a3ad86",gold:"#b39663",terra:"#c29a6b",terra2:"#a8825a",brown:"#8c7a5e",brown2:"#6d5e45",ink:"#2b2a28",water:"#d3dcd6",skin:"#d8c3a5",lamp:"#f3d27a",red:"#c4553e"};
const n1=v=>+v.toFixed(1);
function palm(x,y,h,lean){const tx=x+lean,ty=y-h;let s=`<path d="M${x} ${y}Q${n1(x+lean*.2)} ${n1(y-h*.6)} ${tx} ${ty}" stroke="${C.brown}" stroke-width="2.2" fill="none"/>`;
 for(let i=1;i<9;i++){const t=i/9,px=n1(x+(tx-x)*t*t*.8+lean*.2*2*t*(1-t)),py=n1(y-h*t);s+=`<path d="M${n1(px-1.1)} ${py}h2.2" stroke="${C.brown2}" stroke-width=".5"/>`}
 [-168,-140,-112,-70,-40,-12,16].forEach(a=>{const r=a*Math.PI/180,L=a<-150||a>0?20:24,ex=tx+Math.cos(r)*L,ey=ty+Math.sin(r)*L*.45+6,mx=(tx+ex)/2,my=ty-8+Math.sin(r)*4;
  s+=`<path d="M${tx} ${ty}Q${n1(mx)} ${n1(my)} ${n1(ex)} ${n1(ey)}" stroke="${C.olive2}" stroke-width="1.1" fill="none"/>`;
  for(let k=1;k<7;k++){const t=k/7,qx=(1-t)*(1-t)*tx+2*t*(1-t)*mx+t*t*ex,qy=(1-t)*(1-t)*ty+2*t*(1-t)*my+t*t*ey;s+=`<path d="M${n1(qx)} ${n1(qy)}l${n1(Math.cos(r+.9)*3.4)} ${n1(Math.sin(r+.9)*3.4+2)}M${n1(qx)} ${n1(qy)}l${n1(Math.cos(r-.9)*3.4)} ${n1(Math.sin(r-.9)*3.4+2)}" stroke="${C.olive2}" stroke-width=".6"/>`}});
 return s+`<circle cx="${tx}" cy="${ty+2}" r="1.6" fill="${C.terra2}"/>`}
function vhouse(x,y,w,h){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.wall}"/><rect x="${x+w-3}" y="${y}" width="3" height="${h}" fill="${C.shade}"/>
 <path d="M${x-2} ${y}l3-4h${w-2}l3 4z" fill="url(#btuile)"/><path d="M${x-2} ${y+.3}h${w+4}" stroke="${C.terra2}" stroke-width=".5"/>
 <path d="M${x+w/2-3.4} ${y+h}v-7a3.4 3.4 0 0 1 6.8 0v7z" fill="${C.olive}"/><path d="M${x+w/2-4.6} ${y+h}v-7a4.6 4.6 0 0 1 9.2 0" fill="none" stroke="${C.terra}" stroke-width=".8"/>
 <path d="M${x+4} ${y+6}h4v5h-4z" fill="${C.olive}"/><path d="M${x+3.4} ${y+11.4}h5.2" stroke="${C.ink}" stroke-width=".5"/>`+(w>30?`<path d="M${x+w-10} ${y+6}h4v5h-4z" fill="${C.olive}"/><path d="M${x+w-10.6} ${y+11.4}h5.2" stroke="${C.ink}" stroke-width=".5"/>`:"")}
function scene(r){
 let s=`<defs><pattern id="btuile" width="4" height="5" patternUnits="userSpaceOnUse"><rect width="4" height="5" fill="${C.terra}"/><path d="M0 5V1.4a2 2 0 0 1 4 0V5" fill="none" stroke="${C.terra2}" stroke-width=".5"/></pattern>
  <pattern id="bazu" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${C.wall}"/><path d="M3 .6L5.4 3 3 5.4 .6 3z" fill="${C.olive2}"/><circle cx="3" cy="3" r=".8" fill="${C.gold}"/></pattern></defs>
 <rect width="${W}" height="${H}" fill="${C.paper}"/><circle cx="282" cy="86" r="38" fill="#ebe1cd"/><circle cx="282" cy="86" r="30" fill="none" stroke="${C.paper}" stroke-width=".6" opacity=".7"/>`;
 /* petites étoiles à quatre branches */
 for(let i=0;i<14;i++){const x=n1(14+r()*332),y=n1(10+r()*140),k=n1(1.4+r()*1.6);s+=`<path d="M${x} ${n1(y-k*1.6)}L${n1(x+k*.35)} ${n1(y-k*.35)} ${n1(x+k*1.6)} ${y} ${n1(x+k*.35)} ${n1(y+k*.35)} ${x} ${n1(y+k*1.6)} ${n1(x-k*.35)} ${n1(y+k*.35)} ${n1(x-k*1.6)} ${y} ${n1(x-k*.35)} ${n1(y-k*.35)}z" fill="${C.gold}" opacity="${n1(.45+r()*.4)}"/>`}
 /* l'étoile de Bethléem, sa traîne et ses rayons fins */
 s+=`<path d="M106 48C88 64 68 88 56 118" fill="none" stroke="${C.gold}" stroke-width=".9" stroke-dasharray="2 4"/><path d="M104 52C90 68 74 90 64 114" fill="none" stroke="${C.gold}" stroke-width=".5" stroke-dasharray="1 5" opacity=".7"/>
  <g transform="translate(110 42)"><g stroke="${C.gold}" stroke-width=".5">${[...Array(16)].map((_,i)=>{const a=i*Math.PI/8,a1=i%2?13:16,a2=i%2?17:23;return`<path d="M${n1(Math.cos(a)*a1)} ${n1(Math.sin(a)*a1)}L${n1(Math.cos(a)*a2)} ${n1(Math.sin(a)*a2)}"/>`}).join("")}</g>
  <path d="M0-15L2.6-2.6 15 0 2.6 2.6 0 15-2.6 2.6-15 0-2.6-2.6z" fill="${C.gold}"/><path d="M0-9L1.4-1.4 9 0 1.4 1.4 0 9-1.4 1.4-9 0-1.4-1.4z" fill="${C.lamp}" transform="rotate(45)"/><circle r="1.6" fill="${C.wall}"/></g>`;
 /* collines du fond, oliviers et cyprès */
 s+=`<path d="M0 214C60 196 120 204 180 210S300 190 360 202V300H0z" fill="${C.sage}"/><path d="M0 214C60 196 120 204 180 210S300 190 360 202" fill="none" stroke="${C.sage3}" stroke-width=".6"/>`;
 for(let i=0;i<16;i++){const x=n1(8+r()*344),y=n1(214+r()*26);s+=`<path d="M${x} ${y}v-2.4" stroke="${C.brown}" stroke-width=".6"/><circle cx="${x}" cy="${n1(y-3.4)}" r="${n1(1.8+r()*1.2)}" fill="${C.sage3}"/>`}
 [[150,206],[158,207],[236,200]].forEach(([x,y])=>s+=`<path d="M${x} ${y}c-2.4-4-2.4-14 0-20 2.4 6 2.4 16 0 20z" fill="${C.olive}"/>`);
 /* le village blanc et son clocher */
 s+=`<g><rect x="32" y="148" width="18" height="72" fill="${C.wall}"/><rect x="47" y="148" width="3" height="72" fill="${C.shade}"/>
  <path d="M30 148h22" stroke="${C.terra}" stroke-width="1.4"/><rect x="34" y="132" width="14" height="16" fill="${C.wall}"/><path d="M32 132h18" stroke="${C.terra}" stroke-width="1.2"/>
  <path d="M37.6 146v-7a2 2 0 0 1 4 0v7zM42 146v-7" fill="${C.olive}"/><path d="M36.6 146v-7.6a2.6 2.6 0 0 1 5.2 0V146" fill="none" stroke="${C.terra}" stroke-width=".5"/>
  <path d="M36 132l5-8 5 8z" fill="url(#btuile)"/><path d="M41 124v-6M39 120h4" stroke="${C.gold}" stroke-width=".8"/>
  <path d="M38.6 160a2 2 0 0 1 4 0v6h-4zM38.6 182a2 2 0 0 1 4 0v6h-4zM38.6 204a2 2 0 0 1 4 0v6h-4z" fill="${C.olive}"/><path d="M37.4 166.4h6.4M37.4 188.4h6.4" stroke="${C.ink}" stroke-width=".5"/>
  <path d="M32 156h18M32 178h18M32 200h18" stroke="${C.shade}" stroke-width=".5"/></g>`;
 [[56,186,34,28],[92,194,26,20],[268,180,40,30],[310,190,30,22]].forEach(([x,y,w,h])=>s+=vhouse(x,y,w,h));
 /* colline du milieu, herbes fines */
 s+=`<path d="M0 252C70 236 130 244 180 250S290 232 360 244V390H0z" fill="${C.sage2}"/><path d="M0 252C70 236 130 244 180 250S290 232 360 244" fill="none" stroke="${C.sage3}" stroke-width=".7"/>`;
 for(let i=0;i<34;i++){const x=n1(r()*W),y=n1(258+r()*110);s+=`<path d="M${x} ${y}l-1.4-4M${x} ${y}l.4-5M${x} ${y}l2-3.6" stroke="${C.sage3}" stroke-width=".5"/>`}
 s+=palm(26,334,76,-6)+palm(338,304,66,5);
 /* oranger en pot, pot à azulejos */
 s+=`<path d="M298 352v-22" stroke="${C.brown}" stroke-width="2"/><path d="M298 340l-5-6M298 336l4-5" stroke="${C.brown}" stroke-width=".8"/><circle cx="298" cy="318" r="16" fill="${C.olive2}"/><circle cx="292" cy="313" r="7" fill="${C.olive}" opacity=".5"/>`;
 for(let i=0;i<18;i++){const a=r()*6.28,d=2+r()*12;s+=`<path d="M${n1(298+Math.cos(a)*d)} ${n1(318+Math.sin(a)*d)}l1.6-.8" stroke="${C.olive3}" stroke-width=".5"/>`}
 for(let i=0;i<9;i++){const a=r()*6.28,d=3+r()*10;s+=`<circle cx="${n1(298+Math.cos(a)*d)}" cy="${n1(318+Math.sin(a)*d)}" r="1.7" fill="#d08a3a"/>`}
 s+=`<path d="M289 350h18l-2 11h-14z" fill="${C.terra}"/><rect x="290" y="352.4" width="16" height="4" fill="url(#bazu)"/><path d="M288 350h20" stroke="${C.terra2}" stroke-width="1.2"/>`;
 /* le portal */
 s+=`<g><circle cx="180" cy="298" r="70" fill="#f3e3bd" opacity=".45"/><circle cx="180" cy="298" r="52" fill="#f3e3bd" opacity=".4"/>
  <rect x="136" y="276" width="88" height="62" fill="${C.wall}"/><rect x="220" y="276" width="4" height="62" fill="${C.shade}"/>
  <path d="M140 300h6M150 290h8M206 292h10M212 314h8M140 326h6" stroke="${C.shade}" stroke-width=".7"/>
  <path d="M146 338v-38a34 30 0 0 1 68 0v38z" fill="${C.terra}"/><path d="M149 338v-37a31 27 0 0 1 62 0v37z" fill="${C.olive}"/>
  <path d="M149 301a31 27 0 0 1 62 0" fill="none" stroke="${C.olive3}" stroke-width=".6"/>
  <path d="M176 271.6h8l-1 4.4h-6z" fill="${C.terra2}"/>
  <!-- poutres et toit de tuiles -->
  <path d="M124 278l56-32 56 32z" fill="url(#btuile)"/><path d="M124 278l56-32 56 32" fill="none" stroke="${C.brown}" stroke-width="1.4"/><path d="M128 278h104" stroke="${C.brown}" stroke-width="2"/>
  <path d="M132 279.6v58.4M228 279.6v58.4" stroke="${C.brown}" stroke-width="2.4"/><path d="M131 284h2M131 300h2M131 316h2M227 284h2M227 300h2M227 316h2" stroke="${C.brown2}" stroke-width=".5"/>
  <path d="M180 246v-9M176.6 240.4h6.8" stroke="${C.gold}" stroke-width="1.1"/>
  <!-- lanterne suspendue -->
  <path d="M180 279v6" stroke="${C.ink}" stroke-width=".5"/><path d="M177.6 285h4.8l-.6 1.2h-3.6z" fill="${C.ink}"/><path d="M177.8 286.2h4.4l-.6 5.4h-3.2z" fill="${C.lamp}" stroke="${C.ink}" stroke-width=".5"/><path d="M178.6 291.6h2.8l-1.4 1.4z" fill="${C.ink}"/>
  <!-- paille -->
  <path d="M150 338c4-2 8-2 12 0M166 338c3-3 7-3 10-1M186 338c3-2 7-2 10 0M200 338c3-3 6-3 9-1" stroke="${C.gold}" stroke-width=".8" fill="none"/>
  <!-- María : robe blanche, manteau sauge-bleu, voile -->
  <path d="M154 338c0-17 3-30 10-30s10 13 10 30z" fill="${C.wall}"/><path d="M155 338c1-12 3-22 6-26l3 4c-2 6-3 14-3 22z" fill="#b7c4c4"/><path d="M174 338c-1-12-3-22-6-26l-3 4c2 6 3 14 3 22z" fill="#b7c4c4"/>
  <path d="M157 330c1-6 2-10 4-14M171 330c-1-6-2-10-4-14" stroke="#9aaaab" stroke-width=".5" fill="none"/><path d="M162 322c1 3 4 3 5 0" stroke="${C.skin}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M158 310a6.6 6.6 0 0 1 13 0v7c-1-3-2-5-6.5-5s-5.5 2-6.5 5z" fill="#b7c4c4"/><circle cx="164.5" cy="307" r="4.2" fill="${C.skin}"/><path d="M160 307.4a4.6 4.6 0 0 1 9 0" fill="none" stroke="${C.wall}" stroke-width="1.3"/><path d="M162.4 307.6q.7.6 1.4 0M165.4 307.6q.7.6 1.4 0" stroke="${C.ink}" stroke-width=".45" fill="none"/>
  <circle cx="164.5" cy="306.6" r="7" fill="none" stroke="${C.gold}" stroke-width=".5"/>
  <!-- José : manteau brun, robe ocre, bâton -->
  <path d="M206 338V292" stroke="${C.brown2}" stroke-width="1.1"/><path d="M188 338c0-19 2-33 9-33s9 14 9 33z" fill="${C.terra2}"/><path d="M189 338c1-14 3-26 6-30l2 5c-2 6-3 16-3 25z" fill="${C.brown}"/>
  <path d="M199 314c2 6 3 14 3 24M193 322c0 6 0 10 1 16" stroke="${C.brown2}" stroke-width=".5" fill="none"/><path d="M199 312l5 2 2-1" stroke="${C.terra2}" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="206" cy="313" r="1.4" fill="${C.skin}"/>
  <circle cx="197" cy="300" r="4.4" fill="${C.skin}"/><circle cx="195.4" cy="300" r=".5" fill="${C.ink}"/><circle cx="198.6" cy="300" r=".5" fill="${C.ink}"/><path d="M193 301c0 4 2 6 4 6s4-2 4-6c-1 1-2 1.4-4 1.4s-3-.4-4-1.4z" fill="${C.brown2}"/><path d="M192.6 299c.4-4 2.4-5.4 4.4-5.4s4 1.4 4.4 5.4c-1-2-2.4-2.6-4.4-2.6s-3.4.6-4.4 2.6z" fill="${C.brown}"/>
  <circle cx="197" cy="299.6" r="6.6" fill="none" stroke="${C.gold}" stroke-width=".5"/>
  <!-- le pesebre -->
  <path d="M168 338l2-8h20l2 8" fill="${C.brown}"/><path d="M169 334h22M171 330l-2 8M189 330l2 8" stroke="${C.brown2}" stroke-width=".6"/>
  <path d="M169 330c3-2 6-1 8-3 2 2 5 1 7 3 2-1 4-1 6 0" stroke="${C.gold}" stroke-width=".8" fill="${C.lamp}"/>
  <path d="M173 328.4c0-2.4 3-3.6 7-3.6s6 1.4 6 3.4z" fill="${C.wall}"/><path d="M176 327.6h7M175 326.4c2-.6 5-.6 7 0" stroke="${C.shade}" stroke-width=".5"/><circle cx="174.6" cy="326.4" r="2.2" fill="${C.skin}"/>
  <circle cx="174.6" cy="326.2" r="3.6" fill="none" stroke="${C.gold}" stroke-width=".5"/></g>`;
 /* le fleuve : roseaux, rides, petit pont de pierre */
 s+=`<path d="M0 378C80 368 140 392 200 384S310 372 360 380V420C300 414 240 426 180 420S60 414 0 422z" fill="${C.water}"/><path d="M0 378C80 368 140 392 200 384S310 372 360 380" fill="none" stroke="#b7c4c4" stroke-width=".7"/>`;
 for(let i=0;i<14;i++){const x=n1(r()*340),y=n1(388+r()*26),w=n1(6+r()*12);s+=`<path d="M${x} ${y}h${w}" stroke="#fbf8f2" stroke-width=".9"/><path d="M${n1(+x+3)} ${n1(+y+2)}h${n1(w*.5)}" stroke="#b7c4c4" stroke-width=".5"/>`}
 [[6,382],[108,384],[196,388],[350,384],[124,388]].forEach(([x,y])=>{s+=`<g stroke="${C.olive2}" stroke-width=".7" fill="none"><path d="M${x} ${y}q-1-8 1-14M${x+3} ${y}q1-7-1-12M${x+6} ${y}q1-6 3-10"/></g><path d="M${x+0.6} ${y-14}v-4" stroke="${C.brown}" stroke-width="1.4" stroke-linecap="round"/><path d="M${x+2.2} ${y-12}v-3.6" stroke="${C.brown}" stroke-width="1.3" stroke-linecap="round"/>`});
 s+=`<g><path d="M226 400c10-20 44-20 54 0" fill="none" stroke="${C.wall}" stroke-width="7"/><path d="M222.4 401c10-24 51-24 61.2 0" fill="none" stroke="${C.terra}" stroke-width=".8"/><path d="M229.6 399.4c9-15.4 37.8-15.4 46.8 0" fill="none" stroke="${C.shade}" stroke-width=".8"/>
  <path d="M233 392.6l-3-2.6M240 387.6l-2-3.2M253 385.4v-3.6M266 387.6l2-3.2M273 392.6l3-2.6" stroke="${C.shade}" stroke-width=".6"/>
  <path d="M224 389.6c10-14 48-14 58 0" fill="none" stroke="${C.wall}" stroke-width="2"/><path d="M230 383.4v-3M238 379.6v-3M246 378v-3M254 377.6v-3M262 378v-3M270 379.6v-3M277 383v-3" stroke="${C.terra}" stroke-width=".8"/><path d="M226 384.6c10-12 46-12 54 0" fill="none" stroke="${C.terra}" stroke-width=".8"/></g>`;
 /* premier plan, filet ocre */
 s+=`<path d="M0 418C70 410 140 426 200 420S320 410 360 418V450H0z" fill="${C.paper2}"/><path d="M0 418C70 410 140 426 200 420S320 410 360 418" fill="none" stroke="${C.terra}" stroke-width=".9"/>`;
 for(let i=0;i<10;i++){const x=n1(r()*W),y=n1(428+r()*18);s+=`<path d="M${x} ${y}h${n1(6+r()*10)}" stroke="${C.shade}" stroke-width=".7"/>`}
 return s;
}
/* fouillis : pierres, buissons, fleurs, herbes (même palette que les objets, traits fins) */
function clutter(r,n){let s="";for(let i=0;i<n;i++){let x=+(r()*W).toFixed(1),y=+(238+r()*206).toFixed(1);const k=r();
 /* jamais sur le portal ni sur le pont */
 if(x>118&&x<242&&y>236&&y<344)x=+(x<180?x-124:x+124).toFixed(1);if(x>218&&x<288&&y>374&&y<404)y=+(y+30).toFixed(1);
 if(k<.26){const rx=n1(3+r()*5),ry=n1(2+r()*3),c=r()<.5?"#fbf8f2":"#d8cdb8";s+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><path d="M${n1(x-rx*.8)} ${n1(y+ry*.3)}q${rx*.8} ${n1(ry*.7)} ${n1(rx*1.6)} 0" stroke="#c9bca5" stroke-width=".5" fill="none"/>`}
 else if(k<.56){const c=r()<.5?"#6b7a4b":"#8a9a6a",a=n1(3.5+r()*3.5),b=n1(2.5+r()*3),d=n1(2.5+r()*3);
  s+=`<g fill="${c}"><circle cx="${x}" cy="${y}" r="${a}"/><circle cx="${n1(x+5)}" cy="${n1(y+1)}" r="${b}"/><circle cx="${n1(x-5)}" cy="${n1(y+1.5)}" r="${d}"/></g><path d="M${n1(x-2)} ${n1(y-1)}l1.4 1M${n1(x+1)} ${n1(y-2)}l1.2 1.4M${n1(x+4)} ${n1(y+1)}l1.2 1M${n1(x-5)} ${n1(y+1)}l1 1.2" stroke="${c==="#6b7a4b"?"#4b5634":"#6b7a4b"}" stroke-width=".5"/>`}
 else if(k<.8){const c=["#d08a3a","#c4553e","#fbf8f2","#b39663"][Math.floor(r()*4)];s+=`<path d="M${x} ${n1(y+1.6)}v4" stroke="#6b7a4b" stroke-width=".6"/><g fill="${c}"><circle cx="${n1(x-1.2)}" cy="${y}" r="1.1"/><circle cx="${n1(x+1.2)}" cy="${y}" r="1.1"/><circle cx="${x}" cy="${n1(y-1.2)}" r="1.1"/><circle cx="${x}" cy="${n1(y+1.2)}" r="1.1"/></g><circle cx="${x}" cy="${y}" r=".7" fill="#b39663"/>`}
 else s+=`<path d="M${x} ${y}l-2-7M${x} ${y}l1-8M${x} ${y}l3-6M${x} ${y}l-3.4-4" stroke="#6b7a4b" stroke-width=".8"/>`}
 return s}

/* ---------- partie ---------- */
let G=null,raf=0;
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const best=()=>store.get("mjBelenBest",null);
function newGame(){
 const r=rngNew(),pool=[...KEYS].sort(()=>r()-.5).slice(0,8);
 let free=[...SLOTS].sort(()=>r()-.5);
 const take=w=>{const i=free.findIndex(s=>w?s[2]==="w":true);return free.splice(i<0?0:i,1)[0]};
 const items=pool.map(k=>{const sl=k==="pez"?take(true):take(false);return{k,x:sl[0],y:sl[1],rot:Math.round((r()-.5)*36),sc:+(.78+r()*.22).toFixed(2),found:false}});
 const ps=take(false);
 G={items,pastor:{x:ps[0],y:ps[1],sc:.85,found:false},t0:0,pen:0,end:0,svg:scene(r),front:clutter(r,26),back:clutter(r,44)};
}
const itemSvg=it=>`<g transform="translate(${it.x} ${it.y}) rotate(${it.rot||0}) scale(${it.sc||1})">${it.k?OBJ[it.k].d:PASTOR}</g>`;
function drawBoard(){
 const b=box();if(!b||!G)return;const st=b.querySelector(".bstage");
 st.innerHTML=`<div class="bchips">${G.items.map(i=>`<span class="${i.found?"ok":""}" title="${esc(pick(OBJ[i.k].n))}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${OBJ[i.k].d}</svg></span>`).join("")}</div><svg viewBox="0 0 ${W} ${H}" class="bscene" role="img" aria-label="Belén">${G.svg}${G.back}${G.items.map(itemSvg).join("")}${itemSvg(G.pastor)}${G.front}
  <g class="bmarks">${G.items.filter(i=>i.found).map(i=>`<circle cx="${i.x}" cy="${i.y}" r="15" fill="none" stroke="#5e6b42" stroke-width="1.8"/>`).join("")}${G.pastor.found?`<circle cx="${G.pastor.x}" cy="${G.pastor.y}" r="12" fill="none" stroke="#b39663" stroke-width="1.8" stroke-dasharray="3 3"/>`:""}</g></svg>
  <div class="bhud"><span class="btime tabnum">0,0 s</span><span class="bmiss"></span></div>`;
 b.querySelector(".blist").innerHTML=`<div class="topline">${t("find")}</div><ul>${G.items.map(i=>`<li class="${i.found?"ok":""}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${OBJ[i.k].d}</svg><span>${esc(pick(OBJ[i.k].n))}</span></li>`).join("")}</ul>`;
}
function tick(){if(!G||G.end)return;const b=box();if(!b)return;const el=b.querySelector(".btime");if(el)el.textContent=g.fmt(now()-G.t0+G.pen);raf=requestAnimationFrame(tick)}
function start(){newGame();const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";drawBoard();G.t0=now();cancelAnimationFrame(raf);tick();
 b.querySelector(".bstage").scrollIntoView({block:"start",behavior:"smooth"})}
function flash(x,y,txt,ok){const svg=box().querySelector(".bscene");if(!svg)return;
 const n=document.createElementNS("http://www.w3.org/2000/svg","text");n.setAttribute("x",Math.min(W-40,Math.max(40,x)));n.setAttribute("y",y-16);n.setAttribute("class","bfl"+(ok?" ok":""));n.textContent=txt;svg.appendChild(n);setTimeout(()=>n.remove(),900)}
function tap(e){
 if(!G||G.end||!G.t0)return;const svg=e.currentTarget;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 const p=pt.matrixTransform(svg.getScreenCTM().inverse());
 const near=(o,r)=>Math.hypot(o.x-p.x,o.y-p.y)<=r;
 if(!G.pastor.found&&near(G.pastor,13)){G.pastor.found=true;drawBoard();flash(G.pastor.x,G.pastor.y,t("lost"),true);
  if(window.Badges&&!sim2())Badges.earn("pastorcillo");try{navigator.vibrate&&navigator.vibrate(30)}catch(err){}tick();return}
 const it=G.items.filter(i=>!i.found).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
 if(it&&near(it,17)){it.found=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(err){}drawBoard();
  if(G.items.every(i=>i.found))finish();else tick();return}
 if(G.items.some(i=>i.found&&near(i,15)))return;   /* toucher un objet déjà trouvé ne coûte rien */
 G.pen+=PEN;flash(p.x,p.y,t("miss"));const b=box();const m=b.querySelector(".bmiss");if(m)m.textContent="+"+(G.pen/1000)+" s";
}
const sim2=()=>simOffset!=null;
function finish(){
 G.end=now();cancelAnimationFrame(raf);const ms=G.end-G.t0+G.pen,pens=G.pen/PEN;
 const old=best(),rec=old==null||ms<old;if(rec&&!sim2())store.set("mjBelenBest",ms);
 g.lastScore=rec?ms:old;
 const b=box();b.classList.remove("playing");
 b.querySelector(".btime").textContent=g.fmt(ms);
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(ms)}</p><p class="muted">${t("pens")(pens)}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim2()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-bplay>${t("again")}</button></div>`;
 if(rec)MJ.submit(g,ms);
}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="bstage"></div><div class="blist"></div><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-bplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 newGame();drawBoard();
};

g.refresh=()=>{const b=box();if(!b||(G&&G.t0&&!G.end))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{if(e.target.closest(`.sub[data-subp="${g.sub}"] [data-bplay]`)){e.preventDefault();start()}});
document.addEventListener("pointerdown",e=>{const s=e.target.closest(`.sub[data-subp="${g.sub}"] .bscene`);if(s){e.preventDefault();tap({currentTarget:s,clientX:e.clientX,clientY:e.clientY})}});

const css=document.createElement("style");css.textContent=`
.bstage{position:relative;margin:0 -4px}
.bscene{display:block;width:100%;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;outline:1px solid var(--line)}
.bhud{display:flex;justify-content:space-between;align-items:baseline;padding:8px 4px 0}
.btime{font:400 30px/1 var(--display)}.bmiss{color:#a0523a;font:italic 400 17px var(--display)}
.bfl{font:italic 600 15px var(--display);fill:#a0523a;text-anchor:middle;paint-order:stroke;stroke:#fbf8f2;stroke-width:4px;animation:bfl .9s ease-out forwards}
.bfl.ok{fill:#5e6b42}
@keyframes bfl{to{transform:translateY(-14px);opacity:0}}
.blist ul{list-style:none;padding:0;margin:8px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}
.blist li{display:flex;align-items:center;gap:8px;font-size:14px;padding:4px 0;border-bottom:1px solid var(--line)}
.blist li svg{width:28px;height:28px;flex:none}
.blist li.ok span{text-decoration:line-through;color:var(--ink-soft)}
.blist li.ok svg{opacity:.35}
.sub.mj:not(.playing) .blist{opacity:.55}
.bgo{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:16px 0 4px}
.sub.mj.playing .bgo,.sub.mj.played .bgo .btn{display:none}
.bchips{display:flex;justify-content:space-between;gap:2px;padding:6px 2px 8px;position:sticky;top:0;z-index:2;background:var(--cal)}
.bchips span{flex:1;display:flex;justify-content:center;padding:3px 0;border-bottom:2px solid transparent}
.bchips svg{width:30px;height:30px}
.bchips span.ok{opacity:.3;border-color:var(--albero)}
.sub.mj:not(.playing) .bchips{display:none}
.bdone{margin-top:14px;text-align:center}.bdone .btn{margin-top:12px}
.bbig{font:400 44px/1.1 var(--display);margin:6px 0 2px}
.bweek{margin:-4px 0 12px;font-size:13.5px}
`;document.head.appendChild(css);
})();


/* =====================================================================
   LLUVIA DE CARAMELOS · 1-7 janvier 2027
   La cabalgata des Rois passe : on rattrape les caramels avec un parapluie retourné.
   45 secondes ; caramel 1 point, caramel doré 5, charbon −5. Le classement garde le meilleur score.
   (Dans certaines parties, le char de Melchor lance un unique caramel à couronne.)
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="caramelos");if(!g)return;
const W=360,H=480,DUR=45,UY=432,UW=66;
const T={
 fr:{intro:"La cabalgata des Rois mages passe : rattrapez un maximum de caramels avec votre parapluie retourné, comme les Sévillans. 45 secondes ; les caramels dorés valent 5 points, le charbon en coûte 5.",
  play:"Jouer",again:"Rejouer",drag:"Glissez le doigt pour bouger le parapluie",done:"Fin de la cabalgata !",pts:n=>`${n} point${n>1?"s":""}`,rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,
  detail:(c,o,k)=>`${c} caramel${c>1?"s":""}, ${o} doré${o>1?"s":""}, ${k} charbon${k>1?"s":""}`,crown:"¡La corona de Melchor!",score:"Score",time:"Temps"},
 es:{intro:"Pasa la cabalgata de los Reyes Magos: coge todos los caramelos que puedas con tu paraguas al revés, como buen sevillano. 45 segundos; los caramelos dorados valen 5 puntos y el carbón quita 5.",
  play:"Jugar",again:"Otra vez",drag:"Desliza el dedo para mover el paraguas",done:"¡Fin de la cabalgata!",pts:n=>`${n} punto${n!==1?"s":""}`,rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,
  detail:(c,o,k)=>`${c} caramelo${c!==1?"s":""}, ${o} dorado${o!==1?"s":""}, ${k} carbón${k!==1?"es":""}`,crown:"¡La corona de Melchor!",score:"Puntos",time:"Tiempo"},
 en:{intro:"The Three Kings parade is passing: catch as many sweets as you can in your upturned umbrella, Seville-style. 45 seconds; golden sweets are worth 5 points, coal costs you 5.",
  play:"Play",again:"Play again",drag:"Slide your finger to move the umbrella",done:"The parade is over!",pts:n=>`${n} point${n!==1?"s":""}`,rec:"New record!",notRec:t=>`Your record is still ${t}.`,
  detail:(c,o,k)=>`${c} sweet${c!==1?"s":""}, ${o} golden, ${k} coal`,crown:"¡La corona de Melchor!",score:"Score",time:"Time"}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.fmt=n=>(T[lang]||T.fr).pts(n);
const sim=()=>simOffset!=null;
const best=()=>store.get("mjCaraBest",null);
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const CANDY=["#5e6b42","#c29a6b","#c4553e","#a3ad86","#b9877a","#8a6a45"];

/* ---------- dessin : le style des illustrations du site, en plus détaillé ----------
   Aplats de la palette (crème, blanc, olive, sauge, or, ocre, encre), traits fins de 0,4 à 1,2.
   Le décor et les chars sont des SVG rendus une fois dans des canvas (mis en cache) ;
   seuls les roues, le bras du roi, les caramels et le parapluie sont dessinés à chaque image. */
const K={paper:"#f3ece0",wall:"#fbf8f2",shade:"#e6dccb",olive:"#5e6b42",olive2:"#6b7a4b",olive3:"#4b5634",sage:"#dfe3cc",sage2:"#a3ad86",gold:"#b39663",terra:"#c29a6b",terra2:"#a8825a",brown:"#8a6a45",ink:"#2b2a28",albero:"#efe6d6",rust:"#a0523a",red:"#c4553e",skin:"#d8c3a5",lamp:"#f3d27a"};
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"Georgia,serif";
const DPR=()=>Math.min(3,window.devicePixelRatio||1);
/* un SVG → un canvas à la bonne résolution ; cb quand il est prêt */
function svgCanvas(svg,vb,w,h,cb){const d=DPR(),cv=document.createElement("canvas");cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.ready=false;
 const im=new Image();im.onload=()=>{cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);cv.ready=true;cb&&cb()};
 im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${cv.width}" height="${cv.height}">${svg}</svg>`);return cv}
const f1=n=>+n.toFixed(1);

/* motifs communs : azulejos, tuiles, fenêtre à balcon, reja, pot de géraniums, lanterne */
const DEFS=`<defs>
<pattern id="azu" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${K.wall}"/><path d="M4 .8L7.2 4 4 7.2 .8 4z" fill="${K.olive2}"/><circle cx="4" cy="4" r="1.1" fill="${K.gold}"/><path d="M0 0h8v8" fill="none" stroke="${K.gold}" stroke-width=".4"/></pattern>
<pattern id="azu2" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${K.wall}"/><circle cx="0" cy="0" r="3.4" fill="${K.terra}"/><circle cx="8" cy="0" r="3.4" fill="${K.terra}"/><circle cx="0" cy="8" r="3.4" fill="${K.terra}"/><circle cx="8" cy="8" r="3.4" fill="${K.terra}"/><circle cx="4" cy="4" r="1.3" fill="${K.olive}"/><path d="M0 0h8v8" fill="none" stroke="${K.gold}" stroke-width=".4"/></pattern>
<pattern id="tuile" width="5" height="6" patternUnits="userSpaceOnUse"><rect width="5" height="6" fill="${K.terra}"/><path d="M0 6V1.5a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="${K.terra2}" stroke-width=".6"/></pattern>
<g id="pot"><path d="M-2.6 0h5.2l-.8 4.4h-3.6z" fill="${K.terra}"/><path d="M-2.9 0h5.8" stroke="${K.terra2}" stroke-width=".7"/><path d="M-3.6-1.2c.8-2.6 2.4-3.4 3.6-1.6 1.2-1.8 2.8-1 3.6 1.6z" fill="${K.olive2}"/><circle cx="-1.6" cy="-3.2" r="1.1" fill="${K.red}"/><circle cx="1.4" cy="-3.6" r="1.1" fill="${K.red}"/><circle cx="0" cy="-4.8" r=".9" fill="${K.red}"/></g>
<g id="balcon" fill="none" stroke="${K.ink}" stroke-width=".7"><path d="M-15 0h30M-15 11h30M-16 12.5h32"/><path d="M-15 0v11M15 0v11M-10 0v11M-5 0v11M0 0v11M5 0v11M10 0v11" stroke-width=".55"/><path d="M-12.5 11c-1.5-2 0-4 1.6-3.2M-2.5 11c-1.5-2 0-4 1.6-3.2M7.5 11c-1.5-2 0-4 1.6-3.2M-7.5 11c1.5-2 0-4-1.6-3.2M2.5 11c1.5-2 0-4-1.6-3.2M12.5 11c1.5-2 0-4-1.6-3.2" stroke-width=".5"/><path d="M-5 13.5c0 2.5 2 3.5 5 3.5s5-1 5-3.5" stroke-width=".55"/><circle cx="-15" cy="-1" r=".9" fill="${K.ink}"/><circle cx="15" cy="-1" r=".9" fill="${K.ink}"/></g>
<g id="lant"><path d="M-6 0h6v6" fill="none" stroke="${K.ink}" stroke-width=".7"/><path d="M-6 0c-3 0-3 3-1 3" fill="none" stroke="${K.ink}" stroke-width=".6"/><path d="M-3 6h6l-1.2-2h-3.6z" fill="${K.ink}"/><path d="M-2.6 6.4h5.2l-.8 8h-3.6z" fill="${K.lamp}" stroke="${K.ink}" stroke-width=".6"/><path d="M0 6.4v8" stroke="${K.ink}" stroke-width=".4"/><path d="M-2 14.4h4l-2 2z" fill="${K.ink}"/></g>
</defs>`;
/* fenêtre en arc + encadrement (fr = couleur de l'encadrement), avec ou sans balcon */
function win(x,y,fr,bal){let s=`<g transform="translate(${x} ${y})"><path d="M-10 32V2a10 10 0 0 1 20 0v30z" fill="${fr}"/><path d="M-7.5 30V2a7.5 7.5 0 0 1 15 0v28z" fill="${K.olive}"/>
 <path d="M0-5.5v35.5M-7.5 11h15M-7.5 20h15" stroke="${K.olive2}" stroke-width=".8"/><path d="M-7.5 30V2a7.5 7.5 0 0 1 15 0v28" fill="none" stroke="${K.ink}" stroke-width=".5" opacity=".45"/>`;
 if(bal)s+=`<use href="#pot" x="-9" y="27.6"/><use href="#pot" x="9" y="27.6"/><use href="#balcon" y="21"/>`;
 else s+=`<path d="M-12 32.5h24" stroke="${K.gold}" stroke-width="1.4"/><g fill="none" stroke="${K.ink}" stroke-width=".5"><path d="M-9 32V3a9 9 0 0 1 18 0v29"/><path d="M-4.5 32V-2M0 32V-6M4.5 32V-2M-9 14h18M-9 23h18"/></g>`;
 return s+`</g>`}
/* une maison : x, largeur, haut, mur, encadrements, couronnement (tuiles | balustrade) */
function house(x,w,top,o){const G0=262,wall=o.wall||K.wall,fr=o.fr||K.terra;let s="";
 s+=`<rect x="${x}" y="${top}" width="${w}" height="${G0-top}" fill="${wall}"/><rect x="${x+w-5}" y="${top}" width="5" height="${G0-top}" fill="${K.shade}" opacity=".9"/>`;
 if(o.quoin)s+=`<rect x="${x}" y="${top}" width="5" height="${G0-12-top}" fill="${fr}"/><rect x="${x+w-10}" y="${top}" width="5" height="${G0-12-top}" fill="${fr}"/>`;
 /* étages de 50 px au-dessus du rez-de-chaussée (210-262) */
 const cols=o.cols||Math.max(2,Math.floor((w-14)/32)),gap=(w-10)/cols;
 for(let fy=160;fy>=top+30;fy-=50){s+=`<rect x="${x}" y="${fy+45}" width="${w}" height="3" fill="${fr}"/><path d="M${x} ${fy+48.4}h${w}" stroke="${K.terra2}" stroke-width=".5"/>`;
  for(let k=0;k<cols;k++)s+=win(f1(x+gap*k+gap/2),fy+10,fr,true)}
 /* couronnement */
 if(o.top==="tiles"){s+=`<rect x="${x-3}" y="${top-2}" width="${w+6}" height="3" fill="${fr}"/><path d="M${x-3} ${top+1.5}h${w+6}" stroke="${K.terra2}" stroke-width=".6"/>`;
  for(let i=x+6;i<x+w-4;i+=9)s+=`<rect x="${i}" y="${top+2}" width="2" height="2.6" fill="${fr}"/>`;
  s+=`<path d="M${x-4} ${top-2}l5-7h${w-2}l5 7z" fill="url(#tuile)"/><path d="M${x-4} ${top-1.7}h${w+8}" stroke="${K.brown}" stroke-width=".7"/>`}
 else{s+=`<rect x="${x-2}" y="${top-2}" width="${w+4}" height="3" fill="${fr}"/><rect x="${x}" y="${top-14}" width="${w}" height="12" fill="${wall}"/><rect x="${x-2}" y="${top-16}" width="${w+4}" height="2.4" fill="${fr}"/>`;
  for(let i=x+5;i<x+w-4;i+=5)s+=`<path d="M${i} ${top-13.4}c-1.4 2 -1.4 6 0 8 1.4-2 1.4-6 0-8z" fill="${fr}"/>`;
  s+=`<path d="M${x} ${top-5.4}h${w}" stroke="${fr}" stroke-width="1"/>`;
  if(o.pots)o.pots.forEach(px=>s+=`<use href="#pot" x="${x+px}" y="${top-18}"/>`)}
 /* rez-de-chaussée : porte, rejas, azulejos */
 const door=o.door!=null?x+o.door:x+w/2;
 s+=`<path d="M${door-13} 250v-26a13 13 0 0 1 26 0v26z" fill="${fr}"/><path d="M${door-10} 250v-26a10 10 0 0 1 20 0v26z" fill="${K.olive}"/><path d="M${door} 226v24" stroke="${K.ink}" stroke-width=".5" opacity=".5"/>
  <path d="M${door-10} 226h20" stroke="${fr}" stroke-width="1"/><path d="M${door} 226v-8M${door} 226l-5-6M${door} 226l5-6" stroke="${K.gold}" stroke-width=".5"/>`;
 for(let k=0;k<cols;k++){const wx=f1(x+gap*k+gap/2);if(Math.abs(wx-door)>22)s+=win(wx,218,fr,false)}
 s+=`<rect x="${x}" y="250" width="${w-5}" height="12" fill="url(#${o.azu||"azu"})"/><path d="M${x} 249.6h${w-5}" stroke="${K.gold}" stroke-width=".8"/><rect x="${door-10}" y="250" width="20" height="12" fill="${K.olive}"/>`;
 if(o.lamp!=null)s+=`<use href="#lant" x="${x+o.lamp}" y="214"/>`;
 return s}
function streetSvg(){const W=360,H=480;let s=DEFS+`<rect width="${W}" height="${H}" fill="${K.paper}"/><circle cx="300" cy="64" r="30" fill="#ebe1cd"/>`;
 /* la Giralda, au loin, en sauge (comme sur l'accueil du site) */
 s+=`<g fill="${K.sage2}"><rect x="120" y="44" width="22" height="80"/><rect x="123" y="30" width="16" height="14"/><rect x="125.5" y="20" width="11" height="10"/><path d="M127 20l4-9 4 9z"/><path d="M131 11V4" stroke="${K.sage2}" stroke-width=".8"/></g>
  <g fill="${K.paper}" opacity=".85"><path d="M126 34a2 2 0 0 1 4 0v6h-4zM132 34a2 2 0 0 1 4 0v6h-4z"/><path d="M127 60a1.5 1.5 0 0 1 3 0v6h-3zM132 60a1.5 1.5 0 0 1 3 0v6h-3zM127 82a1.5 1.5 0 0 1 3 0v6h-3zM132 82a1.5 1.5 0 0 1 3 0v6h-3zM127 104a1.5 1.5 0 0 1 3 0v6h-3zM132 104a1.5 1.5 0 0 1 3 0v6h-3z"/></g>
  <path d="M120 44.5h22M123 30.5h16M120 50h22" stroke="${K.paper}" stroke-width=".6" opacity=".8"/><path d="M129 3.6l4-1.6" stroke="${K.sage2}" stroke-width="1"/>`;
 /* palmier derrière les toits */
 s+=`<path d="M222 120c2-20-2-36 1-52" stroke="${K.brown}" stroke-width="1.6" fill="none"/><path d="M220 118c1-8 0-14 1-20M224 104c0-8-1-14 0-22" stroke="${K.terra2}" stroke-width=".4"/>`+
  [-160,-130,-100,-60,-30,-5,20].map(a=>{const r=a*Math.PI/180,ex=223+Math.cos(r)*22,ey=68+Math.sin(r)*8+6;return`<path d="M223 68Q${f1((223+ex)/2)} ${f1(58+Math.sin(r)*2)} ${f1(ex)} ${f1(ey)}" stroke="${K.olive2}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}).join("");
 /* les maisons */
 s+=house(-6,100,72,{top:"tiles",quoin:true,lamp:76,door:40});
 s+=house(94,82,110,{top:"bal",wall:K.sage,fr:K.wall,pots:[14,40,66],cols:2,azu:"azu2"});
 s+=house(176,92,62,{top:"tiles",quoin:true,fr:K.gold,cols:3,lamp:18,door:58});
 s+=house(268,98,94,{top:"bal",fr:K.terra,pots:[12,86],cols:3,azu:"azu2",door:32});
 /* oranger au pied du mur */
 s+=`<path d="M86 262v-26" stroke="${K.brown}" stroke-width="1.6"/><circle cx="86" cy="228" r="13" fill="${K.olive2}"/><circle cx="80" cy="224" r="6" fill="${K.olive}" opacity=".55"/>`+
  [[80,222],[90,220],[92,231],[82,233],[86,226],[78,230]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="1.5" fill="#d08a3a"/>`).join("")+`<path d="M80 262h12l-1-3h-10z" fill="${K.terra}"/><path d="M80 262h12" stroke="${K.gold}" stroke-width=".8"/>`;
 /* guirlande de fanions */
 const sag=x=>22+30*(1-Math.pow((x-180)/180,2));let gp="";for(let x=0;x<=W;x+=6)gp+=(x?"L":"M")+x+" "+f1(sag(x));
 s+=`<path d="${gp}" fill="none" stroke="${K.ink}" stroke-width=".6"/>`;
 const fc=[K.olive2,K.gold,K.wall,K.red];for(let i=0;i<18;i++){const x=6+i*20.4,y=sag(x),y2=sag(x+7);s+=`<path d="M${f1(x)} ${f1(y)}L${f1(x+7)} ${f1(y2)}L${f1(x+3.2)} ${f1((y+y2)/2+7.5)}z" fill="${fc[i%4]}" stroke="${K.terra2}" stroke-width=".45"/>`}
 /* trottoir, bordure, chaussée d'albero, confettis */
 s+=`<rect y="262" width="${W}" height="10" fill="${K.albero}"/><path d="M0 262.4h${W}" stroke="${K.terra}" stroke-width=".8"/><rect y="271" width="${W}" height="2.4" fill="${K.shade}"/><path d="M0 273.6h${W}" stroke="${K.terra2}" stroke-width=".6"/>
  <rect y="274" width="${W}" height="${H-274}" fill="#efe5d2"/>`;
 [[30,300,26],[200,322,36],[110,372,22],[290,352,30],[60,446,34],[250,436,26],[150,410,20]].forEach(([x,y,w])=>s+=`<path d="M${x} ${y}h${w}" stroke="${K.shade}" stroke-width=".8"/>`);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=f1(rnd()*W),y=f1(280+rnd()*196),c=[K.red,K.gold,K.olive2,K.terra,K.wall][i%5];s+=`<rect x="${x}" y="${y}" width="2.2" height="1.4" fill="${c}" transform="rotate(${Math.round(rnd()*180)} ${x} ${y})"/>`}
 for(let i=0;i<5;i++){const x=f1(20+rnd()*320),y=f1(300+rnd()*160);s+=`<path d="M${x} ${y}c4-3 8 3 12 0s8 3 12 0" fill="none" stroke="${[K.red,K.olive2,K.gold][i%3]}" stroke-width=".7"/>`}
 return s}

/* ---------- les chars : coordonnées locales, sol à y=252, roues à y=241 ---------- */
const FL={
 king: {robe:K.wall,coat:K.olive2,coatD:K.olive3,tunic:K.terra,beard:K.brown,skin:K.skin,box:K.wall,drape:K.olive,fringe:K.gold},
 king2:{robe:K.wall,coat:K.rust,coatD:"#86432f",tunic:K.olive2,beard:K.ink,skin:K.brown,box:K.wall,drape:K.terra2,fringe:K.gold,turban:true},
 melchor:{robe:K.wall,coat:K.olive,coatD:K.olive3,tunic:K.red,beard:K.wall,skin:K.skin,box:"#f4e8c8",drape:K.gold,fringe:K.lamp,golden:true},
 star:{box:K.wall,drape:K.olive2,fringe:K.gold}};
function floatSvg(kind){const P=FL[kind];let s=DEFS;
 const star=(x,y,r)=>`<path d="M${x} ${y-r}l${f1(r*.26)} ${f1(r*.62)} ${f1(r*.7)} ${f1(r*.06)}-${f1(r*.55)} ${f1(r*.45)} ${f1(r*.2)} ${f1(r*.66)}-${f1(r*.61)}-${f1(r*.38)}-${f1(r*.61)} ${f1(r*.38)} ${f1(r*.2)}-${f1(r*.66)}-${f1(r*.55)}-${f1(r*.45)} ${f1(r*.7)}-${f1(r*.06)}z" fill="${K.gold}"/>`;
 s+=`<ellipse cy="252" rx="56" ry="2.4" fill="${K.shade}"/>`;
 /* caisse */
 s+=`<rect x="-54" y="200" width="108" height="30" rx="2" fill="${P.box}"/><rect x="-54" y="200" width="108" height="30" rx="2" fill="none" stroke="${K.gold}" stroke-width="1"/><rect x="-50.5" y="203.5" width="101" height="23" fill="none" stroke="${K.gold}" stroke-width=".5"/>`;
 const arc=P.golden?K.gold:K.olive;
 [-38,-16,16,38].forEach(x=>s+=`<path d="M${x-6} 225v-12a6 6 0 0 1 12 0v12z" fill="${arc}"/>`+(P.golden?`<path d="M${x-4.5} 225v-11.4a4.5 4.5 0 0 1 9 0V225" fill="none" stroke="${K.wall}" stroke-width=".5"/>`:star(x,217.6,3.2)));
 /* médaillon couronné */
 s+=`<circle cy="214" r="7" fill="${K.gold}"/><circle cy="214" r="5.6" fill="${K.wall}"/><path d="M-3.4 216.2l.4-4.2 1.6 1.8 1.4-2.8 1.4 2.8 1.6-1.8.4 4.2z" fill="${K.gold}"/>`;
 /* bordure haute festonnée */
 s+=`<path d="M-56 198h112v3c-7 0-7 6-14 6s-7-6-14-6-7 6-14 6-7-6-14-6-7 6-14 6-7-6-14-6-7 6-14 6-7-6-14-6z" fill="${P.drape}"/>
  <path d="M-56 201c7 0 7 6 14 6s7-6 14-6 7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6" fill="none" stroke="${P.fringe}" stroke-width=".8"/>`;
 s+=`<g stroke="${P.fringe}" stroke-width=".45">`;for(let x=-54;x<=54;x+=3){const ph=((x+56)%28+28)%28,yy=201+3*(1-Math.cos(ph/28*2*Math.PI));s+=`<path d="M${x} ${f1(yy+1)}v2"/>`}s+=`</g>`;
 [-42,-14,14,42].forEach(x=>s+=`<path d="M${x} 207v3" stroke="${P.fringe}" stroke-width=".5"/><circle cx="${x}" cy="211.4" r="1.5" fill="${P.fringe}"/>`);
 /* jupe basse */
 s+=`<rect x="-54" y="230" width="108" height="4" fill="${P.drape}"/><path d="M-54 234h108" stroke="${P.fringe}" stroke-width=".7"/><g stroke="${P.fringe}" stroke-width=".45">`;
 for(let x=-52;x<=52;x+=4)if(Math.abs(Math.abs(x)-34)>11)s+=`<path d="M${x} 234v2.4"/>`;s+=`</g><rect x="-56" y="195" width="112" height="3.4" fill="${K.gold}"/>`;
 /* lanternes d'angle */
 [-50,50].forEach(x=>s+=`<g transform="translate(${x} 195)"><path d="M0 0v-24" stroke="${K.ink}" stroke-width=".8"/><path d="M-3-24h6l-1.2-2h-3.6z" fill="${K.ink}"/><path d="M-2.6-23.6h5.2l-.8 7h-3.6z" fill="${K.lamp}" stroke="${K.ink}" stroke-width=".55"/><path d="M-1.6-16.6h3.2l-1.6 1.6z" fill="${K.ink}"/><circle cy="-27" r=".9" fill="${K.gold}"/></g>`);
 if(kind==="star"){
  /* l'Estrella de la Ilusión : grande étoile sur un mât, nuages et rayons */
  s+=`<path d="M0 195V150" stroke="${K.gold}" stroke-width="1.4"/><path d="M-3 195h6l-1-6h-4z" fill="${K.terra2}"/>`;
  s+=`<g stroke="${K.gold}" stroke-width=".5">`;for(let i=0;i<16;i++){const a=i*Math.PI/8;s+=`<path d="M${f1(Math.cos(a)*17)} ${f1(146+Math.sin(a)*17)}L${f1(Math.cos(a)*(i%2?21:25))} ${f1(146+Math.sin(a)*(i%2?21:25))}"/>`}s+=`</g>`;
  s+=`<path d="M0 128l3.2 13.4 13.4-4.6-9.6 9.2 9.6 9.2-13.4-4.6L0 164l-3.2-13.4-13.4 4.6 9.6-9.2-9.6-9.2 13.4 4.6z" fill="${K.gold}"/><path d="M0 134l2 10 8-3-6 5 6 5-8-3-2 10-2-10-8 3 6-5-6-5 8 3z" fill="${K.lamp}"/><circle cy="146" r="2" fill="${K.wall}"/>`;
  const cloud=(x,y,sc)=>`<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-14 0a5 5 0 0 1 4-7 7 7 0 0 1 12-3 6 6 0 0 1 10 4 4.5 4.5 0 0 1 2 6z" fill="${K.wall}" stroke="${K.gold}" stroke-width=".6"/></g>`;
  s+=cloud(-26,194,1.1)+cloud(24,194,1)+cloud(-4,190,.8);
  /* un paje qui lance */
  s+=`<g transform="translate(-32 0)"><path d="M-4 194l1-14h6l1 14z" fill="${K.olive2}"/><path d="M-3 180h6l-1-6h-4z" fill="${K.wall}"/><circle cy="171" r="3.2" fill="${K.skin}"/><path d="M-3.4 169.6a3.4 3.4 0 0 1 6.8 0l1 1h-8.8z" fill="${K.red}"/><path d="M-3 194v1.4M2 194v1.4" stroke="${K.ink}" stroke-width="1"/></g>`;
  return s}
 /* trône à volutes */
 s+=`<path d="M-16 195v-40c0-10 7-16 16-16s16 6 16 16v40z" fill="${K.gold}"/><path d="M-13 195v-39c0-8 6-13 13-13s13 5 13 13v39z" fill="${P.golden?K.terra2:K.olive}"/><path d="M-13 156c0-8 6-13 13-13s13 5 13 13" fill="none" stroke="${K.lamp}" stroke-width=".6"/><circle cy="138" r="2.2" fill="${K.gold}"/><path d="M-16 160c-4 0-5-4-2.5-5M16 160c4 0 5-4 2.5-5" fill="none" stroke="${K.gold}" stroke-width="1"/>`;
 /* coffre et sac de caramels */
 s+=`<g transform="translate(-36 195)"><rect x="-8" y="-12" width="16" height="12" fill="${K.terra}"/><path d="M-8-12a8 4 0 0 1 16 0z" fill="${K.terra2}"/><path d="M-8-6h16M0-16v16" stroke="${K.gold}" stroke-width="1"/><rect x="-1.4" y="-7.6" width="2.8" height="3" fill="${K.lamp}" stroke="${K.brown}" stroke-width=".4"/></g>
  <g transform="translate(34 195)"><path d="M-6 0c-2-6 0-10 3-11l-1-2h8l-1 2c3 1 5 5 3 11z" fill="${K.wall}" stroke="${K.gold}" stroke-width=".6"/><path d="M-3.6-11.6c1.2 1 6 1 7.2 0" stroke="${K.red}" stroke-width=".8" fill="none"/><circle cx="-1.5" cy="-5" r="1.2" fill="${K.red}"/><circle cx="1.8" cy="-3" r="1.2" fill="${K.gold}"/><circle cx="-2" cy="-2" r="1" fill="${K.olive2}"/></g>`;
 /* le roi : robe, manteau à plis, tunique, bras gauche (le droit est animé) */
 s+=`<path d="M-11 195l2-18h18l2 18z" fill="${P.robe}"/><path d="M-6 195l1-17M0 195v-17M6 195l-1-17" stroke="${K.shade}" stroke-width=".6"/><path d="M-8 195h4l-.5-2h-3zM4 195h4l-.5-2h-3z" fill="${K.ink}"/>
  <path d="M-12 180c-1-12 1-22 5-26l7-2 7 2c4 4 6 14 5 26-3 1-5 0-7-1l-1-18h-8l-1 18c-2 1-4 2-7 1z" fill="${P.coat}"/>
  <path d="M-9 178c0-8 1-15 3-20M9 178c0-8-1-15-3-20M-5 160v18M5 160v18" stroke="${P.coatD}" stroke-width=".6" fill="none"/>
  <path d="M-4 155h8l1 24h-10z" fill="${P.tunic}"/><path d="M-4 155l-1 24M4 155l1 24" stroke="${K.gold}" stroke-width="1.1"/><path d="M-4.4 166h8.8" stroke="${K.gold}" stroke-width="1.1"/>
  <path d="M-8 156c-4 6-5 12-3 17l3-.5c-1-5 0-9 3-13z" fill="${P.coat}"/><circle cx="-9.4" cy="174" r="1.6" fill="${P.skin}"/>
  <rect x="-1.6" y="149" width="3.2" height="4" fill="${P.skin}"/><circle cy="145" r="5.2" fill="${P.skin}"/>`;
 const bd=P.beard;
 s+=`<path d="M-5 145c0 7 2 11 5 12 3-1 5-5 5-12-1 2-2 3-5 3s-4-1-5-3z" fill="${bd}" ${bd===K.wall?`stroke="#d6cbbe" stroke-width=".5"`:""}/><path d="M-2 148.6c1 .6 3 .6 4 0" stroke="${bd===K.wall?"#d6cbbe":P.skin}" stroke-width=".5" fill="none"/>
  <path d="M-1.6 151v4M1.6 151v4M0 152v5" stroke="${bd===K.wall?"#ece5db":(bd===K.ink?"#4a4744":"#a8825a")}" stroke-width=".4"/>
  <circle cx="-1.8" cy="144.2" r=".55" fill="${K.ink}"/><circle cx="1.8" cy="144.2" r=".55" fill="${K.ink}"/>`;
 if(P.turban)s+=`<path d="M-5.8 142.6c-.6-4 2-6.6 5.8-6.6s6.4 2.6 5.8 6.6z" fill="${K.wall}"/><path d="M-5.6 140.4c3-1.4 8.2-1.4 11.2 0M-5 138.4c3-1 7-1 10 0" stroke="#d6cbbe" stroke-width=".5" fill="none"/><circle cy="138.6" r="1.3" fill="${K.red}"/><path d="M0 137.2l1 -4" stroke="${K.gold}" stroke-width=".8"/><path d="M-3.8 136.4l1-3.2 1.4 2 1.4-3.4 1.4 3.4 1.4-2 1 3.2z" fill="${K.gold}"/>`;
 else s+=`<path d="M-5.4 141.4l.6-5.4 2.2 2.6 2.6-4.2 2.6 4.2 2.2-2.6.6 5.4z" fill="${K.gold}"/><path d="M-5.4 141.4h10.8" stroke="${K.brown}" stroke-width=".6"/><circle cy="139.4" r=".8" fill="${K.red}"/><circle cx="-3.6" cy="140.2" r=".5" fill="${K.olive2}"/><circle cx="3.6" cy="140.2" r=".5" fill="${K.olive2}"/><circle cx="-4.8" cy="135.8" r=".6" fill="${K.lamp}"/><circle cy="134" r=".6" fill="${K.lamp}"/><circle cx="4.8" cy="135.8" r=".6" fill="${K.lamp}"/>`;
 if(P.golden)s+=`<g stroke="${K.gold}" stroke-width=".5">`+[-160,-130,-50,-20].map(a=>{const r=a*Math.PI/180;return`<path d="M${f1(Math.cos(r)*9)} ${f1(140+Math.sin(r)*9)}L${f1(Math.cos(r)*12.5)} ${f1(140+Math.sin(r)*12.5)}"/>`}).join("")+`</g>`;
 return s}
const FS=1.1,FVB=[-64,118,128,138],FY=272-252*FS;
const fcache={};let bg=null;
function floatImg(kind){return fcache[kind]||(fcache[kind]=svgCanvas(floatSvg(kind),FVB.join(" "),FVB[2]*FS,FVB[3]*FS,()=>{if(G&&!G.on)draw()}))}
function street(c){if(!bg)bg=svgCanvas(streetSvg(),"0 0 360 480",W,H,()=>{if(G&&!G.on)draw()});
 if(bg.ready)c.drawImage(bg,0,0,W,H);else{c.fillStyle=K.paper;c.fillRect(0,0,W,H)}}
function float(c,x,kind,tm){const im=floatImg(kind);
 c.save();c.translate(x,FY);c.scale(FS,FS);
 if(im.ready)c.drawImage(im,FVB[0],FVB[1],FVB[2],FVB[3]);
 /* roues fines à rayons qui tournent */
 [-34,34].forEach(wx=>{c.strokeStyle=K.ink;c.lineWidth=1.1;c.beginPath();c.arc(wx,241,9,0,7);c.stroke();c.lineWidth=.5;
  for(let i=0;i<8;i++){const a=i*Math.PI/4+tm*2.2;c.beginPath();c.moveTo(wx,241);c.lineTo(wx+Math.cos(a)*9,241+Math.sin(a)*9);c.stroke()}
  c.fillStyle=K.gold;c.beginPath();c.arc(wx,241,1.6,0,7);c.fill()});
 /* le bras droit du roi, qui lance */
 if(kind!=="star"){const P=FL[kind],a=-1.15+Math.sin(tm*5)*.45,ex=13,ey=150;
  c.lineCap="round";c.strokeStyle=P.coat;c.lineWidth=3.2;c.beginPath();c.moveTo(7,156);c.lineTo(ex,ey);c.lineTo(ex+Math.cos(a)*8,ey+Math.sin(a)*8);c.stroke();
  c.strokeStyle=K.gold;c.lineWidth=.9;const hx=ex+Math.cos(a)*7,hy=ey+Math.sin(a)*7;c.beginPath();c.moveTo(hx-Math.sin(a)*1.6,hy+Math.cos(a)*1.6);c.lineTo(hx+Math.sin(a)*1.6,hy-Math.cos(a)*1.6);c.stroke();
  c.fillStyle=P.skin;c.beginPath();c.arc(ex+Math.cos(a)*9.6,ey+Math.sin(a)*9.6,1.8,0,7);c.fill()}
 c.restore()}
/* caramel : papillote torsadée, rayures, plis fins */
function sweet(c,o){c.save();c.translate(o.x,o.y);c.rotate(o.r);
 if(o.k==="coal"){c.fillStyle=K.ink;c.beginPath();c.moveTo(-8,-3);c.lineTo(-4,-7.5);c.lineTo(2,-8);c.lineTo(7,-5);c.lineTo(9,1.5);c.lineTo(4,7.5);c.lineTo(-3,7);c.lineTo(-8,3);c.closePath();c.fill();
  c.fillStyle="#4a4744";c.beginPath();c.moveTo(-4,-7.5);c.lineTo(2,-8);c.lineTo(0,-1);c.lineTo(-5,-1);c.closePath();c.fill();c.fillStyle="#3a3835";c.beginPath();c.moveTo(0,-1);c.lineTo(7,-5);c.lineTo(9,1.5);c.closePath();c.fill();
  c.strokeStyle="#6f675e";c.lineWidth=.5;c.beginPath();c.moveTo(-5,-1);c.lineTo(0,-1);c.lineTo(4,7.5);c.moveTo(0,-1);c.lineTo(2,-8);c.stroke()}
 else{const gold=o.k==="gold"||o.k==="crown",col=gold?"#c9a85a":o.c;
  if(gold){c.strokeStyle=K.gold;c.lineWidth=.8;for(let i=0;i<8;i++){const a=i*Math.PI/4+.4,r1=i%2?14:15,r2=i%2?17:21;c.beginPath();c.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);c.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);c.stroke()}}
  if(o.k==="crown"){c.fillStyle="rgba(201,168,90,.16)";c.beginPath();c.arc(0,0,22,0,7);c.fill()}
  /* papillotes */
  [-1,1].forEach(s=>{c.fillStyle=col;c.beginPath();c.moveTo(s*5.6,-1.2);c.lineTo(s*12.5,-6);c.quadraticCurveTo(s*11,0,s*12.5,6);c.lineTo(s*5.6,1.2);c.closePath();c.fill();
   c.strokeStyle="rgba(43,42,40,.35)";c.lineWidth=.5;c.beginPath();c.moveTo(s*6.2,0);c.lineTo(s*12,-3.4);c.moveTo(s*6.2,0);c.lineTo(s*12,3.4);c.stroke();
   c.fillStyle=gold?K.gold:"rgba(43,42,40,.3)";c.fillRect(s>0?5.2:-6.6,-1.6,1.4,3.2)});
  c.fillStyle=col;c.beginPath();c.ellipse(0,0,6.6,5.2,0,0,7);c.fill();
  c.save();c.beginPath();c.ellipse(0,0,6.6,5.2,0,0,7);c.clip();c.strokeStyle=gold?"rgba(255,246,214,.85)":"rgba(251,248,242,.75)";c.lineWidth=1;
  for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*3-3,-6);c.lineTo(i*3+3,6);c.stroke()}c.restore();
  c.strokeStyle="rgba(43,42,40,.4)";c.lineWidth=.5;c.beginPath();c.ellipse(0,0,6.6,5.2,0,0,7);c.stroke();
  c.fillStyle="rgba(255,255,255,.55)";c.beginPath();c.ellipse(-2.4,-2.4,1.6,.8,-.5,0,7);c.fill();
  if(o.k==="crown"){c.rotate(-o.r);c.fillStyle=K.gold;c.strokeStyle=K.brown;c.lineWidth=.6;c.beginPath();c.moveTo(-6,-8);c.lineTo(-7,-15);c.lineTo(-3,-11.5);c.lineTo(0,-17);c.lineTo(3,-11.5);c.lineTo(7,-15);c.lineTo(6,-8);c.closePath();c.fill();c.stroke();
   c.fillStyle=K.red;c.beginPath();c.arc(0,-10.4,1,0,7);c.fill();c.fillStyle=K.lamp;[-7,0,7].forEach((x,i)=>{c.beginPath();c.arc(x,i===1?-17:-15,.9,0,7);c.fill()})}}
 c.restore()}
/* parapluie retourné : coupe à panneaux alternés, baleines fines, festons, manche en bois */
function umbrella(c,x,shake){c.save();c.translate(x+(shake>0?Math.sin(shake*60)*4:0),UY);
 c.fillStyle="rgba(94,80,50,.10)";c.beginPath();c.ellipse(0,40,22,3,0,0,7);c.fill();
 c.lineCap="round";c.strokeStyle=K.ink;c.lineWidth=1.3;c.beginPath();c.moveTo(0,8);c.lineTo(0,27);c.stroke();
 c.strokeStyle=K.brown;c.lineWidth=2.8;c.beginPath();c.moveTo(0,26);c.lineTo(0,32);c.arc(-4.5,32,4.5,0,Math.PI);c.stroke();
 const N=8,top=-15,R=UW/2,rib=u=>[u*R,top,u*R*.62,8,0,9];
 for(let i=0;i<N;i++){const u0=i/N*2-1,u1=(i+1)/N*2-1,a0=rib(u0),a1=rib(u1);c.fillStyle=i%2?K.olive:K.olive2;c.beginPath();
  c.moveTo(a0[0],a0[1]);c.quadraticCurveTo((u0+u1)/2*R,top+3.4,a1[0],a1[1]);c.quadraticCurveTo(a1[2],a1[3],0,9);c.quadraticCurveTo(a0[2],a0[3],a0[0],a0[1]);c.fill()}
 c.strokeStyle="rgba(251,248,242,.8)";c.lineWidth=.6;for(let i=1;i<N;i++){const r=rib(i/N*2-1);c.beginPath();c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2],r[3],0,9);c.stroke()}
 c.strokeStyle=K.olive3;c.lineWidth=.6;c.beginPath();c.moveTo(-R,top);c.quadraticCurveTo(-R*.62,8,0,9);c.quadraticCurveTo(R*.62,8,R,top);c.stroke();
 c.strokeStyle=K.gold;c.lineWidth=1;c.beginPath();c.moveTo(-R,top);for(let i=0;i<N;i++){const u0=i/N*2-1,u1=(i+1)/N*2-1;c.quadraticCurveTo((u0+u1)/2*R,top+3.4,u1*R,top)}c.stroke();
 for(let i=0;i<=N;i++){const u=i/N*2-1;c.fillStyle=K.wall;c.beginPath();c.arc(u*R,top,1.4,0,7);c.fill();c.strokeStyle=K.gold;c.lineWidth=.5;c.stroke()}
 c.fillStyle=K.gold;c.beginPath();c.arc(0,9,1.8,0,7);c.fill();
 c.restore()}
/* ---------- partie ---------- */
let G=null,cv=null,cx=null,raf=0,last=0;
function reset(){G={t:0,on:false,end:false,score:0,c:0,o:0,k:0,items:[],pops:[],ux:W/2,tx:W/2,shake:0,
 fl:[{x:-80,kind:"king",sp:30}],next:0,melchor:Math.random()<.34?14+Math.random()*16:null,mDone:false,crownOut:false,crownGot:false}}
function spawnFrom(f){
 const prog=G.t/DUR,r=Math.random();
 let k="candy";if(r<.10+.08*prog)k="coal";else if(r<.18+.08*prog)k="gold";
 G.items.push({k,c:CANDY[Math.floor(Math.random()*CANDY.length)],x:f.x+(Math.random()-.5)*60,y:150,vx:(Math.random()-.5)*(120+90*prog),vy:-140-Math.random()*120,r:Math.random()*6,vr:(Math.random()-.5)*8})}
function step(dt){
 G.t+=dt;const prog=Math.min(1,G.t/DUR);
 /* les chars défilent */
 G.fl.forEach(f=>{f.x+=f.sp*dt});G.fl=G.fl.filter(f=>f.x<W+90);
 if(!G.fl.length||G.fl[G.fl.length-1].x>W*.55&&G.fl.length<2){
  const m=G.melchor!=null&&!G.mDone&&G.t>=G.melchor;if(m)G.mDone=true;
  G.fl.push({x:-80,kind:m?"melchor":["star","king","king2"][Math.floor(Math.random()*3)],sp:m?44:28+Math.random()*16,thrown:false})}
 /* lancers : de plus en plus serrés */
 G.next-=dt;if(G.next<=0){const vis=G.fl.filter(f=>f.x>-10&&f.x<W+10);if(vis.length)spawnFrom(vis[Math.floor(Math.random()*vis.length)]);G.next=1/(1.6+3.2*prog)}
 G.fl.forEach(f=>{if(f.kind==="melchor"&&!f.thrown&&f.x>W*.3){f.thrown=true;G.crownOut=true;
  G.items.push({k:"crown",x:f.x,y:140,vx:(Math.random()-.5)*80,vy:-200,r:0,vr:1.5})}});
 /* chute, rebond sur les bords */
 G.items.forEach(o=>{const grav=o.k==="crown"?240:320;o.vy+=grav*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=o.vr*dt;if(o.x<10){o.x=10;o.vx=Math.abs(o.vx)}if(o.x>W-10){o.x=W-10;o.vx=-Math.abs(o.vx)}});
 /* le parapluie suit le doigt */
 G.ux+=(G.tx-G.ux)*Math.min(1,dt*16);G.shake=Math.max(0,G.shake-dt);
 G.items=G.items.filter(o=>{
  if(o.vy>0&&o.y>=UY-16&&o.y<=UY+6&&Math.abs(o.x-G.ux)<UW/2){
   if(o.k==="coal"){G.score=Math.max(0,G.score-5);G.k++;G.shake=.35;pop(o.x,"−5",K.rust);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
   else if(o.k==="gold"){G.score+=5;G.o++;pop(o.x,"+5",K.gold)}
   else if(o.k==="crown"){G.crownGot=true;pop(o.x,t("crown"),K.ink,1.6);if(window.Badges&&!sim())Badges.earn("melchor");try{navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}}
   else{G.score+=1;G.c++;pop(o.x,"+1",K.olive)}
   return false}
  return o.y<H+20});
 G.pops.forEach(p=>p.t+=dt);G.pops=G.pops.filter(p=>p.t<(p.long?1.6:.7));
 if(G.t>=DUR)finish();
}
function pop(x,s,col,long){G.pops.push({x:Math.min(W-50,Math.max(50,x)),s,col,t:0,long:!!long})}
function draw(){if(!cx||!G)return;const c=cx,disp=cssv("--display");
 street(c);G.fl.forEach(f=>float(c,f.x,f.kind,G.t));G.items.forEach(o=>sweet(c,o));umbrella(c,G.ux,G.shake);
 G.pops.forEach(p=>{c.globalAlpha=1-p.t/(p.long?1.6:.7);c.font=`italic 600 ${p.long?19:21}px ${disp}`;c.textAlign="center";c.lineWidth=4;c.strokeStyle=K.wall;c.strokeText(p.s,p.x,UY-34-p.t*40);c.fillStyle=p.col;c.fillText(p.s,p.x,UY-34-p.t*40)});c.globalAlpha=1;
 const hs=box()&&box().querySelector(".chud");if(hs){const v=hs.querySelectorAll("b");v[0].textContent=G.score;v[1].textContent=Math.max(0,Math.ceil(DUR-G.t))+" s"}
 if(!G.on&&!G.end&&G.t===0){c.fillStyle="rgba(251,248,242,.92)";c.fillRect(0,H-40,W,40);c.strokeStyle=K.terra;c.lineWidth=1;c.beginPath();c.moveTo(0,H-40);c.lineTo(W,H-40);c.stroke();
  c.fillStyle=K.ink;c.textAlign="center";c.font=`italic 400 16px ${disp}`;c.fillText(t("drag"),W/2,H-15)}
}
function loop(ts){raf=0;if(!G||!G.on)return;
 const b=box(),shown=b&&b.classList.contains("on")&&!document.hidden;
 const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
 if(shown&&dt>0)step(dt);draw();if(G.on)raf=requestAnimationFrame(loop)}
function start(){reset();G.on=true;last=0;const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";
 cv.scrollIntoView({block:"center",behavior:"smooth"});cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function finish(){G.on=false;G.end=true;draw();
 const sc=G.score,old=best(),rec=old==null||sc>old;if(rec&&!sim())store.set("mjCaraBest",sc);g.lastScore=rec?sc:old;
 const b=box();b.classList.remove("playing");
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(sc)}</p><p class="muted">${esc(t("detail")(G.c,G.o,G.k))}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-cplay>${t("again")}</button></div>`;
 if(rec)MJ.submit(g,sc);
}
function toX(e){const r=cv.getBoundingClientRect();return Math.max(UW/2,Math.min(W-UW/2,(e.clientX-r.left)*W/r.width))}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="bhud chud"><span><small>${t("score")}</small><b class="btime tabnum">0</b></span><span><small>${t("time")}</small><b class="btime tabnum">${DUR} s</b></span></div><canvas class="ccv" width="${W}" height="${H}" aria-label="Cabalgata"></canvas><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-cplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 cv=el.querySelector(".ccv");const d=Math.min(3,window.devicePixelRatio||1);cv.width=W*d;cv.height=H*d;cx=cv.getContext("2d");cx.setTransform(d,0,0,d,0,0);
 cv.addEventListener("pointerdown",e=>{if(G&&G.on){G.tx=toX(e);try{cv.setPointerCapture(e.pointerId)}catch(err){}}});
 cv.addEventListener("pointermove",e=>{if(G&&G.on)G.tx=toX(e)});
 reset();G.fl=[{x:110,kind:"king",sp:0},{x:290,kind:"star",sp:0}];G.items=[{k:"candy",c:CANDY[0],x:150,y:300,r:.4},{k:"gold",x:222,y:340,r:-.3},{k:"coal",x:92,y:372,r:.2},{k:"candy",c:CANDY[2],x:262,y:262,r:1},{k:"candy",c:CANDY[4],x:60,y:310,r:-.8}];draw();
};
g.refresh=()=>{const b=box();if(!b||(G&&G.on))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{if(e.target.closest(`.sub[data-subp="${g.sub}"] [data-cplay]`)){e.preventDefault();start()}});
document.addEventListener("keydown",e=>{if(!G||!G.on)return;if(e.key==="ArrowLeft"){G.tx=Math.max(UW/2,G.tx-40);e.preventDefault()}if(e.key==="ArrowRight"){G.tx=Math.min(W-UW/2,G.tx+40);e.preventDefault()}});

const css=document.createElement("style");css.textContent=`
.chud{padding:0 2px 8px}.chud span{display:flex;flex-direction:column;gap:4px}.chud span+span{align-items:flex-end}
.chud small{font:500 10.5px/1 var(--caps,var(--body));letter-spacing:.3em;text-transform:uppercase;color:var(--buganvilla)}
.ccv{display:block;width:100%;height:auto;aspect-ratio:3/4;outline:1px solid var(--line);user-select:none;-webkit-user-select:none}
.sub.mj.playing .ccv{touch-action:none}
`;document.head.appendChild(css);
})();
