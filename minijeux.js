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

/* ---------- objets (dessinés autour de 0,0, ~24 unités) ---------- */
const OBJ={
 oveja:{n:L3("Mouton","Oveja","Sheep"),d:'<g><circle cx="-6" cy="0" r="5.5" fill="#fbf8f2"/><circle cx="0" cy="-3" r="6" fill="#fbf8f2"/><circle cx="5" cy="0" r="5.5" fill="#fbf8f2"/><circle cx="0" cy="2.5" r="5.5" fill="#fbf8f2"/><ellipse cx="10" cy="-3" rx="3.2" ry="2.6" fill="#2b2a28"/><path d="M-5 7v4M4 7v4" stroke="#2b2a28" stroke-width="1.4"/></g>'},
 mula:{n:L3("Mule","Mula","Mule"),d:'<g fill="#8c7a5e"><rect x="-9" y="-4" width="15" height="8" rx="3.5"/><path d="M5-3l6-6 3 1-2 7z"/><path d="M10-9l-1-4 2 .5zM12.5-8.5l.5-4 1.5 1z"/><path d="M-7 3v7M-3 3v7M2 3v7M5 3v7" stroke="#6d5e45" stroke-width="1.6"/></g>'},
 gallo:{n:L3("Coq","Gallo","Rooster"),d:'<g><path d="M-6 6c-4-6 0-13 7-12 5 1 6 6 4 10z" fill="#c29a6b"/><path d="M-6 4c-6-2-7-8-4-12 0 4 2 6 4 7z" fill="#5e6b42"/><circle cx="3" cy="-7" r="3.5" fill="#c29a6b"/><path d="M1-10.5l1-3 1.5 2 1.2-2 .8 3z" fill="#a0523a"/><path d="M6.3-7l3 1-3 1z" fill="#b39663"/><path d="M0 6v5M3 6v5" stroke="#2b2a28" stroke-width="1.2"/></g>'},
 cantaro:{n:L3("Cruche","Cántaro","Jug"),d:'<g><path d="M-4-10h8l-1 3c5 2 7 6 6 11-1 5-5 7-9 7s-8-2-9-7c-1-5 1-9 6-11z" fill="#c29a6b"/><path d="M5-6c4 0 5 4 2 7" fill="none" stroke="#9c7650" stroke-width="1.5"/><path d="M-7 2h14" stroke="#fbf8f2" stroke-width="1.2"/></g>'},
 farol:{n:L3("Lampion de la Feria","Farolillo","Feria lantern"),d:'<g><path d="M0-14v3" stroke="#2b2a28" stroke-width="1"/><circle cx="0" cy="0" r="10" fill="#fbf8f2"/><circle cx="0" cy="0" r="10" fill="none" stroke="#2b2a28" stroke-width=".6"/><g fill="#a0523a"><circle cx="-4" cy="-4" r="1.7"/><circle cx="4" cy="-5" r="1.7"/><circle cx="0" cy="1" r="1.7"/><circle cx="-5" cy="4" r="1.7"/><circle cx="5" cy="4" r="1.7"/><circle cx="0" cy="-8" r="1.3"/></g></g>'},
 naranja:{n:L3("Orange","Naranja","Orange"),d:'<g><circle cx="0" cy="2" r="8" fill="#d08a3a"/><circle cx="-2.5" cy="-.5" r="2" fill="#e8b878" opacity=".8"/><path d="M0-6c2-4 6-5 8-4-1 3-4 5-8 4z" fill="#5e6b42"/></g>'},
 pez:{n:L3("Poisson","Pez","Fish"),d:'<g><path d="M-10 0c5-7 13-7 17 0-4 7-12 7-17 0z" fill="#8f9e98"/><path d="M-10 0l-6-5v10z" fill="#76867f"/><circle cx="3.5" cy="-1.5" r="1.2" fill="#2b2a28"/></g>'},
 campana:{n:L3("Cloche","Campana","Bell"),d:'<g><path d="M-9 7c2-2 2-6 2-9a7 7 0 0 1 14 0c0 3 0 7 2 9z" fill="#b39663"/><circle cx="0" cy="9.5" r="2.2" fill="#8c7a5e"/><path d="M0-9v-3" stroke="#8c7a5e" stroke-width="2"/></g>'},
 abanico:{n:L3("Éventail","Abanico","Fan"),d:'<g><path d="M0 8L-12-4a17 17 0 0 1 24 0z" fill="#a0523a"/><path d="M0 8L-6-9M0 8V-11M0 8L6-9" stroke="#fbf8f2" stroke-width=".9"/><circle cx="0" cy="8" r="1.6" fill="#2b2a28"/></g>'},
 cesta:{n:L3("Panier","Cesta","Basket"),d:'<g><path d="M-10-2h20l-3 11h-14z" fill="#b39663"/><path d="M-8-2c0-9 16-9 16 0" fill="none" stroke="#8c7a5e" stroke-width="1.6"/><path d="M-9 2h18M-8 5.5h16" stroke="#8c7a5e" stroke-width=".9"/><circle cx="-3" cy="-3.5" r="2.3" fill="#d08a3a"/><circle cx="2" cy="-4" r="2.3" fill="#fbf8f2"/></g>'}
};
const KEYS=Object.keys(OBJ);
/* le petit berger : plus petit, hors liste */
const PASTOR='<g><circle cx="0" cy="-7" r="2.6" fill="#d8c3a5"/><path d="M-2.8-8.2a3 3 0 0 1 5.6 0z" fill="#2b2a28"/><path d="M-4 5l1.5-10h5L4 5z" fill="#6b7a4b"/><path d="M-1 5v3M1.5 5v3" stroke="#2b2a28" stroke-width="1.1"/><path d="M5.5 8V-7a2.4 2.4 0 0 0-4.6 0" fill="none" stroke="#2b2a28" stroke-width="1.1"/></g>';

/* emplacements possibles (dans le décor, jamais dans le portal) ; w = au bord de l'eau */
const SLOTS=[[34,252],[92,236],[268,236],[330,250],[26,298],[78,318],[122,292],[248,300],[300,312],[342,330],[58,358],[128,352],[232,356],[312,362],[178,352],
 [44,402,"w"],[148,398,"w"],[214,404,"w"],[288,400,"w"],[334,396,"w"],[96,432],[258,434],[20,436],[176,436],[340,436],[140,252],[220,250]];

/* ---------- la scène ---------- */
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}
function scene(r){
 const C={paper:"#f3ece0",paper2:"#ece3d3",wall:"#fbf8f2",shade:"#e6dccb",olive:"#5e6b42",olive2:"#6b7a4b",sage:"#dfe3cc",sage2:"#cdd5b6",gold:"#b39663",terra:"#c29a6b",ink:"#2b2a28",water:"#d3dcd6"};
 let s=`<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e8"/><stop offset="1" stop-color="${C.paper}"/></linearGradient>
  <radialGradient id="bglow"><stop offset="0" stop-color="#f3e3bd"/><stop offset="1" stop-color="#f3e3bd" stop-opacity="0"/></radialGradient></defs>
 <rect width="${W}" height="${H}" fill="url(#bsky)"/>
 <circle cx="282" cy="86" r="42" fill="#ebdfc8"/>`;
 /* l'étoile, en or, et sa traîne en pointillé */
 s+=`<path d="M108 44c-20 16-40 40-52 74" fill="none" stroke="${C.gold}" stroke-width="1.3" stroke-dasharray="3 5" opacity=".8"/>
  <g transform="translate(110 42)" fill="${C.gold}"><path d="M0-15L2.6-2.6 15 0 2.6 2.6 0 15-2.6 2.6-15 0-2.6-2.6z"/></g>`;
 for(let i=0;i<10;i++)s+=`<circle cx="${(20+r()*320).toFixed(1)}" cy="${(16+r()*120).toFixed(1)}" r="${(.8+r()*.8).toFixed(1)}" fill="${C.gold}" opacity="${(.35+r()*.4).toFixed(2)}"/>`;
 /* collines douces */
 s+=`<path d="M0 214C60 196 120 204 180 210S300 190 360 202V300H0z" fill="${C.sage}"/>`;
 /* le village blanc et la Giralda */
 s+=`<g><rect x="34" y="150" width="14" height="70" fill="${C.wall}"/><rect x="34" y="150" width="3" height="70" fill="${C.shade}"/><rect x="36" y="136" width="10" height="14" fill="${C.wall}"/><path d="M38 136v-8h6v8z" fill="${C.wall}"/><path d="M41 120v8" stroke="${C.gold}" stroke-width="1.5"/>
  <path d="M39 160a2 2 0 0 1 4 0v6h-4zM39 180a2 2 0 0 1 4 0v6h-4z" fill="${C.olive}"/></g>`;
 [[56,184,34,30],[92,192,26,22],[268,178,40,32],[310,188,30,24]].forEach(([x,y,w,h])=>{
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.wall}"/><rect x="${x}" y="${y}" width="${w}" height="2" fill="${C.gold}" opacity=".7"/><rect x="${x+w-3}" y="${y}" width="3" height="${h}" fill="${C.shade}"/>
   <path d="M${x+w/2-4} ${y+h}v-9a4 4 0 0 1 8 0v9z" fill="${C.olive}"/><rect x="${x+5}" y="${y+7}" width="4" height="5" fill="${C.olive}"/>`});
 /* colline du milieu */
 s+=`<path d="M0 252C70 236 130 244 180 250S290 232 360 244V390H0z" fill="${C.sage2}"/>`;
 /* palmiers au trait fin */
 const palm=(x,y,h)=>`<path d="M${x} ${y}c-2-${h*.5} 3-${h*.7} 1-${h}" stroke="#8c7a5e" stroke-width="2.4" fill="none"/>`+
  [-70,-40,-12,15,45,75,110,150].map(a=>{const rad=a*Math.PI/180,ex=x+1+Math.cos(rad)*24,ey=y-h+Math.sin(rad)*9+4;return`<path d="M${x+1} ${y-h}Q${((x+ex)/2).toFixed(1)} ${(y-h-12).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${C.olive}" stroke-width="2" fill="none" stroke-linecap="round"/>`}).join("");
 s+=palm(26,330,74)+palm(338,300,66);
 /* oranger en pot, comme sur le site */
 s+=`<path d="M298 352v-22" stroke="#8c7a5e" stroke-width="2.5"/><circle cx="298" cy="318" r="17" fill="${C.olive2}"/><path d="M290 352h16l-2 9h-12z" fill="${C.terra}"/>`;
 for(let i=0;i<10;i++){const a=r()*6.28,d=3+r()*11;s+=`<circle cx="${(298+Math.cos(a)*d).toFixed(1)}" cy="${(318+Math.sin(a)*d).toFixed(1)}" r="1.9" fill="#d08a3a"/>`}
 /* le portal : arche blanche, voûte olive, toit de chaume clair */
 s+=`<g><circle cx="180" cy="300" r="74" fill="url(#bglow)" opacity=".7"/>
  <rect x="134" y="274" width="92" height="64" fill="${C.wall}"/><rect x="222" y="274" width="4" height="64" fill="${C.shade}"/>
  <path d="M146 338v-38a34 30 0 0 1 68 0v38z" fill="${C.olive}"/>
  <path d="M126 276l54-30 54 30z" fill="#e3d2b2"/><path d="M126 276l54-30 54 30" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
  <path d="M180 246v-10" stroke="${C.gold}" stroke-width="1.5"/><path d="M176 240h8" stroke="${C.gold}" stroke-width="1.5"/>
  <path d="M156 338c0-17 2-30 9-30s9 13 9 30z" fill="#fbf8f2"/><path d="M158 309a7 7 0 0 1 14 0v6h-14z" fill="#dfe3cc"/><circle cx="165" cy="306" r="4.3" fill="#d8c3a5"/>
  <path d="M188 338c0-19 2-33 9-33s9 14 9 33z" fill="#8c7a5e"/><circle cx="197" cy="300" r="4.6" fill="#d8c3a5"/><path d="M192 297c2-3 8-3 10 0" stroke="${C.ink}" stroke-width="1.4" fill="none"/>
  <path d="M169 332h22l-3 6h-16z" fill="${C.gold}"/><ellipse cx="180" cy="330" rx="7" ry="3.2" fill="#fbf8f2"/><circle cx="175.5" cy="329" r="2.4" fill="#d8c3a5"/></g>`;
 /* le fleuve, un petit pont blanc */
 s+=`<path d="M0 378C80 368 140 392 200 384S310 372 360 380V420C300 414 240 426 180 420S60 414 0 422z" fill="${C.water}"/>`;
 for(let i=0;i<9;i++){const x=r()*340,y=388+r()*24;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${(8+r()*12).toFixed(1)}" stroke="#fbf8f2" stroke-width="1.2"/>`}
 s+=`<path d="M230 396c10-16 36-16 46 0" fill="none" stroke="${C.wall}" stroke-width="6"/><path d="M230 396c10-16 36-16 46 0" fill="none" stroke="${C.shade}" stroke-width="1"/>`;
 /* premier plan, filet ocre comme les illustrations du site */
 s+=`<path d="M0 418C70 410 140 426 200 420S320 410 360 418V450H0z" fill="${C.paper2}"/><path d="M0 418C70 410 140 426 200 420S320 410 360 418" fill="none" stroke="${C.terra}" stroke-width="1"/>`;
 return s;
}
/* fouillis : pierres, buissons, fleurs, herbes (dans la même palette que les objets) */
function clutter(r,n){let s="";for(let i=0;i<n;i++){const x=(r()*W).toFixed(1),y=(238+r()*206).toFixed(1),k=r();
 if(k<.28)s+=`<ellipse cx="${x}" cy="${y}" rx="${(3+r()*5).toFixed(1)}" ry="${(2+r()*3).toFixed(1)}" fill="${r()<.5?"#fbf8f2":"#d8cdb8"}"/>`;
 else if(k<.58){const c=r()<.5?"#6b7a4b":"#8a9a6a";s+=`<g fill="${c}"><circle cx="${x}" cy="${y}" r="${(3.5+r()*3.5).toFixed(1)}"/><circle cx="${(+x+5).toFixed(1)}" cy="${(+y+1).toFixed(1)}" r="${(2.5+r()*3).toFixed(1)}"/><circle cx="${(+x-5).toFixed(1)}" cy="${(+y+1.5).toFixed(1)}" r="${(2.5+r()*3).toFixed(1)}"/></g>`}
 else if(k<.82){const c=["#d08a3a","#a0523a","#fbf8f2","#b39663"][Math.floor(r()*4)];s+=`<circle cx="${x}" cy="${y}" r="${(1.5+r()*1.5).toFixed(1)}" fill="${c}"/>`}
 else s+=`<path d="M${x} ${y}l-2-7M${x} ${y}l1-8M${x} ${y}l3-6" stroke="#6b7a4b" stroke-width="1.1"/>`}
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
const CANDY=["#5e6b42","#c29a6b","#a0523a","#6f7f86","#b9877a","#8c7a5e"];

/* ---------- dessin (palette du site : crème, blanc, olive, ocre, encre) ---------- */
const K={paper:"#f3ece0",wall:"#fbf8f2",shade:"#e6dccb",olive:"#5e6b42",olive2:"#6b7a4b",gold:"#b39663",terra:"#c29a6b",ink:"#2b2a28",albero:"#ebe1cd",rust:"#a0523a"};
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"Georgia,serif";
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function arch(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fill()}
let bg=null;
function street(c){
 if(bg){c.drawImage(bg,0,0,W,H);return}
 const d=Math.min(3,window.devicePixelRatio||1);bg=document.createElement("canvas");bg.width=W*d;bg.height=H*d;const b=bg.getContext("2d");b.setTransform(d,0,0,d,0,0);
 const sk=b.createLinearGradient(0,0,0,260);sk.addColorStop(0,"#f6f1e8");sk.addColorStop(1,K.paper);b.fillStyle=sk;b.fillRect(0,0,W,H);
 b.fillStyle="#ebdfc8";b.beginPath();b.arc(300,62,34,0,7);b.fill();
 /* façades blanches : portes et fenêtres en arc olive, balcons au trait */
 [[-4,92,100],[96,70,80],[176,100,74],[250,78,116]].forEach(([x,y,w],i)=>{
  b.fillStyle=K.wall;b.fillRect(x,y,w,262-y);b.fillStyle=K.shade;b.fillRect(x+w-4,y,4,262-y);
  b.fillStyle=K.gold;b.globalAlpha=.75;b.fillRect(x,y,w,2.5);b.globalAlpha=1;
  const cols=w>90?3:2,gap=w/cols;
  for(let k=0;k<cols;k++){const wx=x+gap*k+gap/2-7;
   b.fillStyle=K.olive;arch(b,wx,y+22,14,24);
   b.strokeStyle=K.ink;b.lineWidth=1;b.beginPath();b.moveTo(wx-4,y+46);b.lineTo(wx+18,y+46);b.stroke();
   for(let q=0;q<5;q++){b.beginPath();b.moveTo(wx-3+q*5,y+46);b.lineTo(wx-3+q*5,y+54);b.stroke()}
   b.beginPath();b.moveTo(wx-4,y+54);b.lineTo(wx+18,y+54);b.stroke();
   b.fillStyle="#d08a3a";b.beginPath();b.arc(wx+3,y+44,1.8,0,7);b.arc(wx+11,y+44,1.8,0,7);b.fill();
   if(y+80<230){b.fillStyle=K.olive;arch(b,wx,y+80,14,22)}}
  });
 /* guirlande de fanions */
 const sag=x=>30+36*(1-Math.pow((x-180)/180,2));
 b.strokeStyle=K.ink;b.lineWidth=.8;b.beginPath();for(let x=0;x<=W;x+=6)b.lineTo(x,sag(x));b.stroke();
 for(let i=0;i<16;i++){const x=8+i*23,y=sag(x);b.fillStyle=[K.olive,K.gold,K.wall,K.terra][i%4];b.beginPath();b.moveTo(x-6,y);b.lineTo(x+6,y+1);b.lineTo(x,y+12);b.closePath();b.fill();
  if(i%4===2){b.strokeStyle=K.shade;b.stroke()}}
 /* palmier au trait fin, à gauche */
 b.strokeStyle="#8c7a5e";b.lineWidth=2.4;b.beginPath();b.moveTo(18,262);b.bezierCurveTo(14,220,24,190,20,150);b.stroke();
 b.strokeStyle=K.olive;b.lineWidth=2;b.lineCap="round";[-70,-40,-12,15,45,75,110,150].forEach(a=>{const r=a*Math.PI/180,ex=20+Math.cos(r)*26,ey=150+Math.sin(r)*10+4;b.beginPath();b.moveTo(20,150);b.quadraticCurveTo((20+ex)/2,138,ex,ey);b.stroke()});
 /* chaussée d'albero, filet ocre */
 b.fillStyle=K.albero;b.fillRect(0,262,W,H-262);b.strokeStyle=K.terra;b.lineWidth=1;b.beginPath();b.moveTo(0,262.5);b.lineTo(W,262.5);b.stroke();
 b.strokeStyle="#ddd0b8";b.lineWidth=1;[[40,300,30],[200,330,40],[110,380,26],[290,360,34],[60,450,40],[250,440,30]].forEach(([x,y,w])=>{b.beginPath();b.moveTo(x,y);b.lineTo(x+w,y);b.stroke()});
 c.drawImage(bg,0,0,W,H);
}
function float(c,x,kind,tm){const y=176;
 c.save();c.translate(x,y);
 /* roues fines à rayons */
 [-40,40].forEach(wx=>{c.strokeStyle=K.ink;c.lineWidth=1.6;c.beginPath();c.arc(wx,62,11,0,7);c.stroke();c.lineWidth=.8;for(let i=0;i<6;i++){const a=i*Math.PI/3+tm*2;c.beginPath();c.moveTo(wx,62);c.lineTo(wx+Math.cos(a)*11,62+Math.sin(a)*11);c.stroke()}});
 const mel=kind==="melchor";
 c.fillStyle=mel?"#f1e6cc":K.wall;rr(c,-62,8,124,48,3);c.fill();c.strokeStyle=K.gold;c.lineWidth=1.2;c.stroke();
 c.fillStyle=mel?K.gold:K.olive;for(let i=0;i<4;i++)arch(c,-50+i*27,18,18,30);
 c.fillStyle=K.gold;for(let i=0;i<9;i++){c.beginPath();c.arc(-56+i*14,57,4,0,Math.PI);c.fill()}
 if(kind==="star"){c.save();c.translate(0,-14);c.rotate(Math.sin(tm)*.15);c.fillStyle=K.gold;c.beginPath();for(let i=0;i<8;i++){const r=i%2?5:22,a=i*Math.PI/4-Math.PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore();
  c.strokeStyle=K.gold;c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();c.moveTo(0,8);c.lineTo(0,-14);c.stroke();c.setLineDash([])}
 else{/* un roi, silhouette sobre */
  c.fillStyle=mel?"#8c7a5e":(kind==="king2"?K.terra:K.olive2);c.beginPath();c.moveTo(-16,8);c.lineTo(-10,-24);c.lineTo(10,-24);c.lineTo(16,8);c.fill();
  c.fillStyle=K.wall;c.fillRect(-2,-22,4,30);
  c.fillStyle="#d8c3a5";c.beginPath();c.arc(0,-32,8,0,7);c.fill();
  if(mel){c.fillStyle=K.wall;c.beginPath();c.moveTo(-7,-30);c.quadraticCurveTo(0,-10,7,-30);c.fill()}
  c.fillStyle=K.gold;c.beginPath();c.moveTo(-9,-39);c.lineTo(-9,-49);c.lineTo(-4.5,-44);c.lineTo(0,-52);c.lineTo(4.5,-44);c.lineTo(9,-49);c.lineTo(9,-39);c.fill();
  c.strokeStyle="#d8c3a5";c.lineWidth=3.5;c.lineCap="round";const a=Math.sin(tm*6)*.6;c.beginPath();c.moveTo(10,-18);c.lineTo(10+Math.cos(-.9+a)*16,-18+Math.sin(-.9+a)*16);c.stroke()}
 c.restore();
}
function sweet(c,o){c.save();c.translate(o.x,o.y);c.rotate(o.r);
 if(o.k==="coal"){c.fillStyle=K.ink;c.beginPath();c.moveTo(-8,-3);c.lineTo(-3,-8);c.lineTo(6,-6);c.lineTo(9,2);c.lineTo(3,8);c.lineTo(-6,6);c.closePath();c.fill();c.fillStyle="#6f675e";c.fillRect(-2,-4,3,1.6);c.fillRect(3,1,2,1.6)}
 else{const gold=o.k==="gold"||o.k==="crown",col=gold?"#c9a85a":o.c;
  if(gold){c.strokeStyle=K.gold;c.lineWidth=1;for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;c.beginPath();c.moveTo(Math.cos(a)*15,Math.sin(a)*15);c.lineTo(Math.cos(a)*20,Math.sin(a)*20);c.stroke()}}
  if(o.k==="crown"){c.fillStyle="rgba(201,168,90,.18)";c.beginPath();c.arc(0,0,22,0,7);c.fill()}
  c.fillStyle=col;c.beginPath();c.moveTo(-6,0);c.lineTo(-13,-5.5);c.lineTo(-13,5.5);c.closePath();c.fill();c.beginPath();c.moveTo(6,0);c.lineTo(13,-5.5);c.lineTo(13,5.5);c.closePath();c.fill();
  c.beginPath();c.ellipse(0,0,7.5,5.8,0,0,7);c.fill();
  c.strokeStyle="rgba(251,248,242,.7)";c.lineWidth=1.2;c.beginPath();c.moveTo(-2.5,-5.4);c.lineTo(-2.5,5.4);c.moveTo(2.5,-5.4);c.lineTo(2.5,5.4);c.stroke();
  if(o.k==="crown"){c.rotate(-o.r);c.fillStyle=K.ink;c.beginPath();c.moveTo(-6,-8);c.lineTo(-6,-15);c.lineTo(-3,-11.5);c.lineTo(0,-17);c.lineTo(3,-11.5);c.lineTo(6,-15);c.lineTo(6,-8);c.fill()}}
 c.restore()}
function umbrella(c,x,shake){c.save();c.translate(x+(shake>0?Math.sin(shake*60)*4:0),UY);
 c.fillStyle="rgba(94,80,50,.10)";c.beginPath();c.ellipse(0,40,22,3,0,0,7);c.fill();
 c.strokeStyle=K.ink;c.lineWidth=2;c.lineCap="round";c.beginPath();c.moveTo(0,4);c.lineTo(0,32);c.arc(-4.5,32,4.5,0,Math.PI);c.stroke();
 c.fillStyle=K.olive;c.beginPath();c.moveTo(-UW/2,-14);c.quadraticCurveTo(0,24,UW/2,-14);c.closePath();c.fill();
 c.fillStyle=K.wall;for(let i=0;i<7;i++){c.beginPath();c.arc(-UW/2+5+i*(UW-10)/6,-14,3.4,0,Math.PI);c.fill()}
 c.strokeStyle="rgba(251,248,242,.75)";c.lineWidth=1;[-.55,-.2,.2,.55].forEach(k=>{c.beginPath();c.moveTo(0,5);c.lineTo(k*UW,-13);c.stroke()});
 c.strokeStyle=K.gold;c.lineWidth=1.2;c.beginPath();c.moveTo(-UW/2,-14);c.lineTo(UW/2,-14);c.stroke();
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
