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
 {id:"caramelos",sub:"mj-caramelos",from:"2027-01-01T00:00:00+01:00",to:"2027-01-08T00:00:00+01:00",label:L3("Caramelos","Caramelos","Caramelos"),ready:false},
 {id:"andalucia",sub:"mj-28f",from:"2027-02-22T00:00:00+01:00",to:"2027-03-01T00:00:00+01:00",label:L3("28-F","28-F","28-F"),ready:false},
 {id:"santacruz",sub:"mj-santacruz",from:"2027-03-22T00:00:00+01:00",to:"2027-03-29T00:00:00+02:00",label:L3("Santa Cruz","Santa Cruz","Santa Cruz"),ready:false},
 {id:"sevillanas",sub:"mj-sevillanas",from:"2027-04-12T00:00:00+02:00",to:"2027-04-19T00:00:00+02:00",label:L3("Sevillanas","Sevillanas","Sevillanas"),ready:false}
];
const live=g=>g.ready&&!!g.mount&&(testMode()||(at(g.from)&&!at(g.to)));
window.MINIGAMES_ACTIVE=()=>GAMES.filter(live).map(g=>({id:g.id,sub:g.sub}));

/* ---------- badges (icônes 24×24, même trait que badges.js) ---------- */
window.MG_ICONS={
 pastorcillo:'<path d="M8 21V9.5a3.5 3.5 0 0 1 7 0v.8"/><path d="M15 10.3v1.2"/><path d="M5 21h10"/><path d="M18 3.2l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z"/>'
};
const BADGES=[
 {id:"pastorcillo",game:"belen",ico:"pastorcillo",name:L3("El Pastorcillo","El Pastorcillo","El Pastorcillo"),
  how:L3("Trouver le petit berger caché dans le Belén.","Encontrar al pastorcillo escondido en el Belén.","Find the little shepherd hidden in the Belén.")}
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
.sub.mj .gban{--img:url(img/drape/jeu-belen.svg)}
.mjnote{margin:10px 0 0;font-size:13.5px}
.mjname{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin:12px 0 0}
.mjname label{flex:1;min-width:160px;font-size:13px;color:var(--ink-soft)}
.mjname input{display:block;width:100%;margin-top:4px}
.lb li.me .nm{font-weight:600}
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

/* ---------- objets (dessinés autour de 0,0, ~24 unités) ---------- */
const OBJ={
 oveja:{n:L3("Mouton","Oveja","Sheep"),d:'<g><circle cx="-6" cy="0" r="5.5" fill="#f4efe4"/><circle cx="0" cy="-3" r="6" fill="#f4efe4"/><circle cx="5" cy="0" r="5.5" fill="#f4efe4"/><circle cx="0" cy="2.5" r="5.5" fill="#f4efe4"/><ellipse cx="10" cy="-3" rx="3.2" ry="2.6" fill="#3a332c"/><path d="M-5 7v4M4 7v4" stroke="#3a332c" stroke-width="1.6"/></g>'},
 mula:{n:L3("Mule","Mula","Mule"),d:'<g fill="#8a6a4a"><rect x="-9" y="-4" width="15" height="8" rx="3.5"/><path d="M5-3l6-6 3 1-2 7z"/><path d="M10-9l-1-4 2 .5zM12.5-8.5l.5-4 1.5 1z"/><path d="M-7 3v7M-3 3v7M2 3v7M5 3v7" stroke="#6d523a" stroke-width="1.8"/></g>'},
 gallo:{n:L3("Coq","Gallo","Rooster"),d:'<g><path d="M-6 6c-4-6 0-13 7-12 5 1 6 6 4 10z" fill="#c9893f"/><path d="M-6 4c-6-2-7-8-4-12 0 4 2 6 4 7z" fill="#5e6b42"/><circle cx="3" cy="-7" r="3.5" fill="#c9893f"/><path d="M1-10.5l1-3 1.5 2 1.2-2 .8 3z" fill="#b2392c"/><path d="M6.3-7l3 1-3 1z" fill="#e2a13c"/><path d="M0 6v5M3 6v5" stroke="#8a6a4a" stroke-width="1.4"/></g>'},
 cantaro:{n:L3("Cruche","Cántaro","Jug"),d:'<g><path d="M-4-10h8l-1 3c5 2 7 6 6 11-1 5-5 7-9 7s-8-2-9-7c-1-5 1-9 6-11z" fill="#b8673d"/><path d="M5-6c4 0 5 4 2 7" fill="none" stroke="#8f4c2c" stroke-width="1.6"/><path d="M-7 2h14" stroke="#e7c49a" stroke-width="1.4"/></g>'},
 farol:{n:L3("Lampion de la Feria","Farolillo","Feria lantern"),d:'<g><path d="M0-14v3" stroke="#3a332c" stroke-width="1.2"/><circle cx="0" cy="0" r="10" fill="#f4efe4"/><path d="M-10 0a10 10 0 0 0 20 0" fill="#c23b2e"/><circle cx="-4" cy="-4" r="1.6" fill="#c23b2e"/><circle cx="4" cy="-5" r="1.6" fill="#c23b2e"/><circle cx="0" cy="-8" r="1.3" fill="#c23b2e"/><path d="M-10 0h20" stroke="#3a332c" stroke-width=".6"/></g>'},
 naranja:{n:L3("Orange","Naranja","Orange"),d:'<g><circle cx="0" cy="2" r="8" fill="#e8862c"/><circle cx="-2.5" cy="-.5" r="2" fill="#f4b56a" opacity=".7"/><path d="M0-6c2-4 6-5 8-4-1 3-4 5-8 4z" fill="#5e6b42"/></g>'},
 pez:{n:L3("Poisson","Pez","Fish"),d:'<g><path d="M-10 0c5-7 13-7 17 0-4 7-12 7-17 0z" fill="#9fb3bd"/><path d="M-10 0l-6-5v10z" fill="#7f97a3"/><circle cx="3.5" cy="-1.5" r="1.3" fill="#2b2a28"/></g>'},
 campana:{n:L3("Cloche","Campana","Bell"),d:'<g><path d="M-9 7c2-2 2-6 2-9a7 7 0 0 1 14 0c0 3 0 7 2 9z" fill="#c8a24e"/><circle cx="0" cy="9.5" r="2.4" fill="#8f7232"/><path d="M0-9v-3" stroke="#8f7232" stroke-width="2"/></g>'},
 abanico:{n:L3("Éventail","Abanico","Fan"),d:'<g><path d="M0 8L-12-4a17 17 0 0 1 24 0z" fill="#a23a3a"/><path d="M0 8L-6-9M0 8V-11M0 8L6-9" stroke="#f0d9b5" stroke-width="1"/><circle cx="0" cy="8" r="1.8" fill="#3a332c"/></g>'},
 cesta:{n:L3("Panier","Cesta","Basket"),d:'<g><path d="M-10-2h20l-3 11h-14z" fill="#b28a55"/><path d="M-8-2c0-9 16-9 16 0" fill="none" stroke="#8a6a3f" stroke-width="1.8"/><path d="M-9 2h18M-8 5.5h16" stroke="#8a6a3f" stroke-width="1"/><circle cx="-3" cy="-3.5" r="2.4" fill="#e8862c"/><circle cx="2" cy="-4" r="2.4" fill="#f0e6d0"/></g>'}
};
const KEYS=Object.keys(OBJ);
/* le petit berger : plus petit, hors liste */
const PASTOR='<g><circle cx="0" cy="-7" r="2.6" fill="#e0b48c"/><path d="M-2.8-8.2a3 3 0 0 1 5.6 0z" fill="#6d523a"/><path d="M-4 5l1.5-10h5L4 5z" fill="#8c6b45"/><path d="M-1 5v3M1.5 5v3" stroke="#5a4330" stroke-width="1.2"/><path d="M5.5 8V-7a2.4 2.4 0 0 0-4.6 0" fill="none" stroke="#5a4330" stroke-width="1.2"/></g>';

/* emplacements possibles (dans le décor, jamais dans le portal) ; w = au bord de l'eau */
const SLOTS=[[34,252],[92,236],[268,236],[330,250],[26,298],[78,318],[122,292],[248,300],[300,312],[342,330],[58,358],[128,352],[232,356],[312,362],[178,352],
 [44,402,"w"],[148,398,"w"],[214,404,"w"],[288,400,"w"],[334,396,"w"],[96,432],[258,434],[20,436],[176,436],[340,436],[140,252],[220,250]];

/* ---------- la scène ---------- */
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}
function scene(r){
 let s=`<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e374c"/><stop offset="1" stop-color="#6e6f86"/></linearGradient>
  <radialGradient id="bglow"><stop offset="0" stop-color="#f7dfa4"/><stop offset="1" stop-color="#f7dfa4" stop-opacity="0"/></radialGradient></defs>
 <rect width="${W}" height="${H}" fill="url(#bsky)"/>`;
 for(let i=0;i<34;i++)s+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(r()*200).toFixed(1)}" r="${(.5+r()*1.1).toFixed(2)}" fill="#f6efd9" opacity="${(.4+r()*.6).toFixed(2)}"/>`;
 /* l'étoile */
 s+=`<g transform="translate(262 52)"><path d="M0-14L3-3 14 0 3 3 0 14-3 3-14 0-3-3z" fill="#f3dc9a"/><circle r="22" fill="url(#bglow)" opacity=".5"/><path d="M-4 4L-60 60" stroke="#f3dc9a" stroke-width="1.4" opacity=".45"/></g>`;
 /* collines lointaines, Séville et sa Giralda */
 s+=`<path d="M0 222C60 196 120 206 180 214S300 190 360 206V290H0z" fill="#4a5538"/>`;
 s+=`<g fill="#ece4d4"><rect x="40" y="186" width="6" height="34"/><rect x="38.5" y="178" width="9" height="9"/><rect x="41.5" y="170" width="3" height="8"/><path d="M43 164l2 6h-4z"/></g>`;
 [[56,206,20,12],[80,210,16,10],[100,212,22,11],[286,198,18,12],[308,202,22,10],[332,200,16,12]].forEach(([x,y,w,h])=>{
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ece4d4"/><path d="M${x-1} ${y}h${w+2}l-3-4h-${w-4}z" fill="#b8673d"/><rect x="${x+w/2-1.5}" y="${y+4}" width="3" height="3" fill="#f3d38a"/>`});
 /* colline du milieu */
 s+=`<path d="M0 262C70 240 130 250 180 258S290 236 360 252V390H0z" fill="#6b7a4b"/>`;
 /* palmiers et oranger */
 const palm=(x,y,h)=>`<path d="M${x} ${y}c-3-${h/2} 3-${h/2} 0-${h}" stroke="#7a5f42" stroke-width="4" fill="none"/>`+
  [-60,-25,10,40,75,130].map(a=>{const rad=a*Math.PI/180,ex=x+Math.cos(rad)*26,ey=y-h+Math.sin(rad)*10-6;return`<path d="M${x} ${y-h}Q${(x+ex)/2} ${y-h-16} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#55663c" stroke-width="5" fill="none" stroke-linecap="round"/>`}).join("");
 s+=palm(30,330,70)+palm(334,300,64);
 s+=`<path d="M300 352v-26" stroke="#6d523a" stroke-width="4"/><circle cx="300" cy="318" r="18" fill="#4f6136"/><circle cx="288" cy="324" r="11" fill="#4f6136"/><circle cx="312" cy="324" r="11" fill="#4f6136"/>`;
 for(let i=0;i<9;i++){const a=r()*6.28,d=4+r()*14;s+=`<circle cx="${(300+Math.cos(a)*d).toFixed(1)}" cy="${(318+Math.sin(a)*d*.8).toFixed(1)}" r="2.6" fill="#e8862c"/>`}
 /* le portal */
 s+=`<g><circle cx="180" cy="300" r="70" fill="url(#bglow)" opacity=".55"/>
  <path d="M138 336V276h84v60z" fill="#3d3127"/><path d="M142 336V284h76v52z" fill="#5a4636"/>
  <path d="M128 280l52-30 52 30z" fill="#b39663"/><path d="M128 280l52-30 52 30" fill="none" stroke="#8c7a5e" stroke-width="3"/>
  <path d="M140 278v60M220 278v60" stroke="#7a5f42" stroke-width="5"/>
  <ellipse cx="180" cy="318" rx="36" ry="18" fill="#f3d9a0" opacity=".35"/>
  <path d="M154 336c0-16 2-30 9-30s9 14 9 30z" fill="#5a6f8f"/><circle cx="163" cy="300" r="5" fill="#e0b48c"/><path d="M157 300a6 6 0 0 1 12 0c0 4-2 8-6 8s-6-4-6-8z" fill="#7d93b0"/>
  <path d="M190 336c0-18 2-32 9-32s9 14 9 32z" fill="#7a5a3a"/><circle cx="199" cy="298" r="5" fill="#e0b48c"/><path d="M194 296c2-3 8-3 10 0" stroke="#d8d0c2" stroke-width="2" fill="none"/>
  <path d="M168 330h24l-3 6h-18z" fill="#b28a55"/><ellipse cx="180" cy="328" rx="7" ry="3.4" fill="#f4efe4"/><circle cx="175" cy="327" r="2.6" fill="#e0b48c"/></g>`;
 /* le fleuve */
 s+=`<path d="M0 378C80 368 140 392 200 384S310 372 360 380V420C300 414 240 426 180 420S60 414 0 422z" fill="#7f9bb0"/>`;
 for(let i=0;i<10;i++){const x=r()*340,y=386+r()*28;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${(8+r()*12).toFixed(1)}" stroke="#c9d6dc" stroke-width="1.2" opacity=".7"/>`}
 /* premier plan */
 s+=`<path d="M0 418C70 410 140 426 200 420S320 410 360 418V450H0z" fill="#8a9a5e"/>`;
 /* petit pont */
 s+=`<path d="M232 392c10-14 34-14 44 0" fill="none" stroke="#d9cbb0" stroke-width="5"/>`;
 return s;
}
/* fouillis : cailloux, buissons, fleurs (dessinés au-dessus de certains objets) */
function clutter(r,n){let s="";for(let i=0;i<n;i++){const x=(r()*W).toFixed(1),y=(238+r()*206).toFixed(1),k=r();
 if(k<.3)s+=`<ellipse cx="${x}" cy="${y}" rx="${(3+r()*5).toFixed(1)}" ry="${(2+r()*3).toFixed(1)}" fill="${r()<.5?"#d8d0c2":"#a69c8c"}"/>`;
 else if(k<.62){const c=r()<.5?"#4f6136":"#5e6f3f";s+=`<g fill="${c}"><circle cx="${x}" cy="${y}" r="${(4+r()*4).toFixed(1)}"/><circle cx="${(+x+5).toFixed(1)}" cy="${(+y+1).toFixed(1)}" r="${(3+r()*3).toFixed(1)}"/><circle cx="${(+x-5).toFixed(1)}" cy="${(+y+1.5).toFixed(1)}" r="${(3+r()*3).toFixed(1)}"/></g>`}
 else if(k<.85){const c=["#e8862c","#c23b2e","#f4efe4","#c8a24e"][Math.floor(r()*4)];s+=`<circle cx="${x}" cy="${y}" r="${(1.6+r()*1.6).toFixed(1)}" fill="${c}"/>`}
 else s+=`<path d="M${x} ${y}l-2-7M${x} ${y}l1-8M${x} ${y}l3-6" stroke="#5e6f3f" stroke-width="1.3"/>`}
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
  <g class="bmarks">${G.items.filter(i=>i.found).map(i=>`<circle cx="${i.x}" cy="${i.y}" r="15" fill="none" stroke="#f3dc9a" stroke-width="2.5"/>`).join("")}${G.pastor.found?`<circle cx="${G.pastor.x}" cy="${G.pastor.y}" r="12" fill="none" stroke="#f3dc9a" stroke-width="2" stroke-dasharray="3 3"/>`:""}</g></svg>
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
 el.innerHTML=`<div class="gban"><p>${esc(t("intro"))}</p></div>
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
.sub.mj:not(.playing) .bscene{filter:saturate(.8)}
.bhud{display:flex;justify-content:space-between;align-items:baseline;padding:8px 4px 0}
.btime{font:400 26px/1 var(--display)}.bmiss{color:#a23a3a;font-size:14px}
.bfl{font:600 13px var(--body);fill:#fff;text-anchor:middle;paint-order:stroke;stroke:#a23a3a;stroke-width:3px;animation:bfl .9s ease-out forwards}
.bfl.ok{stroke:#5e6b42}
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
