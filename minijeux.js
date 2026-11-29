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
  offline:"Classement indisponible hors connexion.",guest:"Un invité",test:"Mode test : classement séparé de celui des invités.",simNote:"Aperçu : rien n'est enregistré.",reg:"Ce score et vos badges ne sont retenus que sur ce téléphone. Créez votre profil (e-mail + code) pour les garder sur tous vos appareils.",regBtn:"Créer mon profil"},
 es:{week:(a,b)=>`Del ${a} al ${b}`,top:"Clasificación de la semana",none:"Nadie ha jugado todavía. ¡Te toca!",you:"tú",
  name:"Tu nombre para la clasificación",namePh:"Nombre",save:"Guardar",best:"Tu récord",ends:d=>`Hasta el ${d} a medianoche`,
  offline:"Clasificación no disponible sin conexión.",guest:"Un invitado",test:"Modo prueba: clasificación separada de la de los invitados.",simNote:"Vista previa: no se guarda nada.",reg:"Esta puntuación y tus insignias solo se guardan en este teléfono. Crea tu perfil (e-mail + código) para conservarlas en todos tus dispositivos.",regBtn:"Crear mi perfil"},
 en:{week:(a,b)=>`From ${a} to ${b}`,top:"This week's leaderboard",none:"Nobody has played yet. Your turn!",you:"you",
  name:"Your first name for the leaderboard",namePh:"First name",save:"Save",best:"Your best",ends:d=>`Until midnight on ${d}`,
  offline:"Leaderboard unavailable offline.",guest:"A guest",test:"Test mode: separate from the guests' leaderboard.",simNote:"Preview: nothing is saved.",reg:"This score and your badges are only kept on this phone. Create your profile (email + code) to keep them on all your devices.",regBtn:"Create my profile"}};
const mt=k=>(MT[lang]||MT.fr)[k]??MT.fr[k];
const dFmt=s=>new Intl.DateTimeFormat({fr:"fr-FR",es:"es-ES",en:"en-GB"}[lang]||"fr-FR",{timeZone:"Europe/Madrid",day:"numeric",month:"long"}).format(new Date(s));

/* ---------- calendrier validé ---------- */
/* to = minuit qui suit le dernier jour (heure de Séville) ; ready:false = pas encore codé, jamais affiché */
const GAMES=[
 {id:"belen",sub:"mj-belen",from:"2026-12-20T00:00:00+01:00",to:"2026-12-27T00:00:00+01:00",label:L3("Belén","Belén","Belén"),img:"img/drape/jeu-belen.svg",ready:true},
 {id:"caramelos",sub:"mj-caramelos",from:"2027-01-01T00:00:00+01:00",to:"2027-01-08T00:00:00+01:00",label:L3("Reyes","Reyes","Reyes"),img:"img/drape/jeu-caramelos.svg",ready:true},
 {id:"andalucia",sub:"mj-28f",from:"2027-02-22T00:00:00+01:00",to:"2027-03-01T00:00:00+01:00",label:L3("28-F","28-F","28-F"),img:"img/drape/jeu-28f.svg",ready:true},
 {id:"santacruz",sub:"mj-santacruz",from:"2027-03-22T00:00:00+01:00",to:"2027-03-29T00:00:00+02:00",label:L3("Santa Cruz","Santa Cruz","Santa Cruz"),img:"img/drape/jeu-santacruz.svg",ready:true},
 {id:"sevillanas",sub:"mj-sevillanas",from:"2027-04-12T00:00:00+02:00",to:"2027-04-19T00:00:00+02:00",label:L3("Sevillanas","Sevillanas","Sevillanas"),img:"img/drape/jeu-sevillanas.svg",ready:true},
 {id:"cruz",sub:"mj-cruz",from:"2027-04-28T00:00:00+02:00",to:"2027-05-06T00:00:00+02:00",label:L3("Cruces","Cruces","Cruces"),img:"img/drape/jeu-cruzdemayo.svg",ready:true}
];
const live=g=>g.ready&&!!g.mount&&(testMode()||(at(g.from)&&!at(g.to)));
window.MINIGAMES_ACTIVE=()=>GAMES.filter(live).map(g=>({id:g.id,sub:g.sub}));

/* ---------- badges (icônes 24×24, même trait que badges.js) ---------- */
window.MG_ICONS={
 melchor:'<path d="M4 17.5L3 8l5 4 4-7 4 7 5-4-1 9.5z"/><path d="M4 21h16"/><circle cx="12" cy="13.5" r="1.3"/>',
 blancoyverde:'<path d="M5 21V3.5"/><path d="M5 4.5h14v11H5"/><path d="M5 8.2h14M5 11.8h14"/><circle cx="12" cy="10" r="1.3"/>',
 hilo:'<circle cx="7.5" cy="16.5" r="4.5"/><path d="M3.6 14.6c2.2 1.4 5.6 1.4 7.8 0M3.2 17.6c2.6 1.4 6.4 1.4 8.6 0M6.2 12.2c-1 2.8-1 6.4.6 8.8"/><path d="M11.4 14.2c2.6-1 2-4.4 4.6-4.6s2.6 2.6 4.2 1.4-1-4.6.6-6.4"/>',
 ole:'<path d="M12 19.5L4.2 9.6a11 11 0 0 1 15.6 0z"/><path d="M12 19.5L8.4 6.4M12 19.5V5.4M12 19.5l3.6-13.1"/><circle cx="12" cy="19.5" r="1.2"/><path d="M17.5 21.5h3M19 20v3"/>',
 lupa:'<circle cx="10" cy="10" r="6"/><path d="M14.4 14.4L21 21"/><path d="M7.4 8.2a3 3 0 0 1 2.6-1.6"/>',
 pastorcillo:'<path d="M8 21V9.5a3.5 3.5 0 0 1 7 0v.8"/><path d="M15 10.3v1.2"/><path d="M5 21h10"/><path d="M18 3.2l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z"/>'
};
const BADGES=[
 {id:"pastorcillo",game:"belen",ico:"pastorcillo",name:L3("El Pastorcillo","El Pastorcillo","El Pastorcillo"),
  how:L3("Trouver le petit berger caché dans le Belén.","Encontrar al pastorcillo escondido en el Belén.","Find the little shepherd hidden in the Belén.")},
 {id:"melchor",game:"caramelos",ico:"melchor",name:L3("Melchor","Melchor","Melchor"),
  how:L3("Attraper le caramel à couronne lancé par le char de Melchor.","Coger el caramelo de la corona que lanza la carroza de Melchor.","Catch the crowned sweet thrown from Melchor's float.")},
 {id:"blancoyverde",game:"andalucia",ico:"blancoyverde",name:L3("Blanco y verde","Blanco y verde","Blanco y verde"),
  how:L3("Faire passer au vert les 8 provinces andalouses dans une même partie du 28-F.","Poner en verde las 8 provincias andaluzas en una misma partida del 28-F.","Turn all 8 Andalusian provinces green in a single 28-F game.")},
 {id:"hilo",game:"santacruz",ico:"hilo",name:L3("Le Fil d'Ariane","El hilo de Ariadna","Ariadne's Thread"),
  how:L3("Sortir du labyrinthe de Santa Cruz sans jamais revenir sur ses pas.","Salir del laberinto de Santa Cruz sin volver nunca sobre tus pasos.","Get out of the Santa Cruz maze without ever retracing your steps.")},
 {id:"ole",game:"sevillanas",ico:"ole",name:L3("Olé tu arte","Olé tu arte","Olé tu arte"),
  how:L3("Réussir le remate des 4 coplas : le dernier temps pile, puis plus un geste pendant le silence.","Clavar el remate de las 4 coplas: el último tiempo justo, y ni un gesto durante el silencio.","Nail the remate of all 4 coplas: the last beat spot on, then not a single move during the silence.")},
 {id:"sherlock",game:"cruz",ico:"lupa",name:L3("Sherlock de Triana","Sherlock de Triana","Sherlock de Triana"),
  how:L3("Résoudre une affaire du mantón en n'écoutant que 3 témoins au plus, sans fausse accusation.","Resolver un caso del mantón escuchando como mucho a 3 testigos, sin ninguna acusación falsa.","Solve a mantón case hearing 3 witnesses at most, with no wrong accusation.")}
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
function regHint(){if(!(window.Profile&&window.Live)||Profile.id)return"";return `<p class="mjreg">${mt("reg")} <button type="button" class="btn btn-gold" data-mjreg>${mt("regBtn")}</button></p>`}
document.addEventListener("click",e=>{if(e.target.closest("[data-mjreg]")){e.preventDefault();if(window.Profile)Profile.open()}});
function nameForm(after){
 if(myName())return regHint();
 return `<form class="mjname"><label>${mt("name")}<input maxlength="20" autocomplete="given-name" placeholder="${mt("namePh")}"></label><button class="btn btn-gold">${mt("save")}</button></form>`+regHint();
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
if(window.Live&&Live.setTest){const t0=Live.setTest;Live.setTest=function(){const r=t0.apply(this,arguments);try{ensure()}catch(e){}return r}}
if(typeof showSub==="function"){const s0=window.showSub;window.showSub=function(k){const r=s0.apply(this,arguments);const g=GAMES.find(x=>x.sub===k);if(g&&live(g))loadBoard(g);return r}}

/* ---------- style commun ---------- */
const css=document.createElement("style");css.textContent=`
.mjnote{margin:10px 0 0;font-size:13.5px}
.mjreg{margin:12px 0 0;font-size:13.5px;color:var(--ink-soft)}.mjreg .btn{display:block;margin:8px auto 0}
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
/* =====================================================================
   28-F · DÍA DE ANDALUCÍA · 22-28 février 2027
   La vuelta a Andalucía en 10 questions : Lille (la rencontre), Saint-Malo (chez nous),
   puis 7 provinces andalouses au hasard, Séville toujours en dernier (questions sur le mariage).
   QCM à 4 réponses, 12 s par question ; 100 points + bonus de vitesse jusqu'à 50 (max 1500).
   Le classement garde le meilleur score.
   Carte : provinces d'après es-atlas (licence MIT), simplifiées.
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="andalucia");if(!g)return;
const L3=(fr,es,en)=>({fr,es,en});
const S3=s=>L3(s,s,s);
const W=360,H=336,QT=12,PAUSE=1800;
const T={
 fr:{intro:"Le 28 février, c'est le Día de Andalucía : faites le tour de l'Andalousie en 10 questions, de Lille jusqu'à Séville. 12 secondes par question ; 100 points par bonne réponse, plus un bonus si vous répondez vite.",
  play:"Jouer",again:"Rejouer",q:(i,n)=>`Question ${i} / ${n}`,which:"Quelle est cette province ?",last:"Dernière étape : Séville",score:"Score",time:"Temps",
  done:"Fin du voyage !",right:n=>`${n} bonne${n>1?"s":""} réponse${n>1?"s":""} sur 10`,rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,
  late:"Temps écoulé",pts:n=>`${n} point${n>1?"s":""}`,day:"Día de Andalucía"},
 es:{intro:"El 28 de febrero es el Día de Andalucía: da la vuelta a Andalucía en 10 preguntas, de Lille a Sevilla. 12 segundos por pregunta; 100 puntos por acierto y un extra si respondes rápido.",
  play:"Jugar",again:"Otra vez",q:(i,n)=>`Pregunta ${i} / ${n}`,which:"¿Qué provincia es?",last:"Última parada: Sevilla",score:"Puntos",time:"Tiempo",
  done:"¡Fin del viaje!",right:n=>`${n} acierto${n!==1?"s":""} de 10`,rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,
  late:"Se acabó el tiempo",pts:n=>`${n} punto${n!==1?"s":""}`,day:"Día de Andalucía"},
 en:{intro:"28 February is Día de Andalucía: tour Andalusia in 10 questions, from Lille all the way to Seville. 12 seconds per question; 100 points per right answer, plus a bonus for answering fast.",
  play:"Play",again:"Play again",q:(i,n)=>`Question ${i} / ${n}`,which:"Which province is this?",last:"Last stop: Seville",score:"Score",time:"Time",
  done:"Journey's end!",right:n=>`${n} right answer${n!==1?"s":""} out of 10`,rec:"New record!",notRec:t=>`Your record is still ${t}.`,
  late:"Time's up",pts:n=>`${n} point${n!==1?"s":""}`,day:"Día de Andalucía"}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.fmt=n=>(T[lang]||T.fr).pts(n);
const sim=()=>simOffset!=null;
const best=()=>store.get("mjAndaBest",null);
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const C={paper:"#f3ece0",paper2:"#ece3d3",wall:"#fbf8f2",shade:"#e6dccb",olive:"#5e6b42",olive2:"#6b7a4b",olive3:"#4b5634",sage:"#dfe3cc",sage2:"#cdd5b6",sage3:"#a3ad86",
 gold:"#b39663",terra:"#c29a6b",terra2:"#a8825a",brown:"#8c7a5e",ink:"#2b2a28",water:"#d9e1dc",water2:"#b7c4c4",lamp:"#f3d27a",rust:"#a0523a",ko:"#ecd8c4",granite:"#d8cdb8",slate:"#76867f"};

/* ---------- les étapes ---------- */
const NAME={almeria:S3("Almería"),cadiz:L3("Cadix","Cádiz","Cádiz"),cordoba:L3("Cordoue","Córdoba","Córdoba"),granada:L3("Grenade","Granada","Granada"),
 huelva:S3("Huelva"),jaen:S3("Jaén"),malaga:L3("Malaga","Málaga","Málaga"),sevilla:L3("Séville","Sevilla","Seville"),lille:S3("Lille"),malo:S3("Saint-Malo")};
/* indices : la province est surlignée sur la carte, on choisit son nom */
const CLUE={
 almeria:[L3("Son désert de Tabernas a servi de décor aux westerns de Sergio Leone.","Su desierto de Tabernas fue el plató de los wésterns de Sergio Leone.","Its Tabernas desert was the set for Sergio Leone's westerns."),
  L3("Son symbole, l'Indalo, est un petit personnage qui tient un arc au-dessus de sa tête.","Su símbolo, el Indalo, es una figurilla que sostiene un arco sobre la cabeza.","Its symbol, the Indalo, is a little figure holding an arc above its head.")],
 cadiz:[L3("Fondée par les Phéniciens, sa capitale passe pour la plus ancienne ville d'Occident.","Fundada por los fenicios, su capital presume de ser la ciudad más antigua de Occidente.","Founded by the Phoenicians, its capital claims to be the oldest city in the West."),
  L3("C'est la patrie du xérès, à Jerez de la Frontera.","Es la tierra del jerez, en Jerez de la Frontera.","It's the home of sherry, in Jerez de la Frontera.")],
 cordoba:[L3("Sa Mezquita aligne des centaines de colonnes sous des arcs rayés de rouge et de blanc.","Su Mezquita alinea cientos de columnas bajo arcos de franjas rojas y blancas.","Its Mezquita lines up hundreds of columns under red-and-white striped arches."),
  L3("En mai, on y visite les patios fleuris, une fête inscrite au patrimoine de l'UNESCO.","En mayo se visitan sus patios en flor, una fiesta Patrimonio de la UNESCO.","In May, visitors tour its flower-filled patios, a festival on UNESCO's heritage list.")],
 granada:[L3("L'Alhambra, palais des rois nasrides, domine sa capitale.","La Alhambra, palacio de los reyes nazaríes, domina su capital.","The Alhambra, palace of the Nasrid kings, towers over its capital."),
  L3("Le Mulhacén, plus haut sommet de la péninsule Ibérique, se dresse dans sa Sierra Nevada.","El Mulhacén, techo de la península ibérica, se alza en su Sierra Nevada.","Mulhacén, the highest peak in the Iberian Peninsula, rises in its Sierra Nevada.")],
 huelva:[L3("Christophe Colomb a pris la mer à Palos de la Frontera en 1492.","Colón zarpó de Palos de la Frontera en 1492.","Columbus set sail from Palos de la Frontera in 1492."),
  L3("Le village de Jabugo y affine l'un des jambons ibériques les plus réputés.","En el pueblo de Jabugo se cura uno de los jamones ibéricos más famosos.","The village of Jabugo cures one of the most famous Iberian hams.")],
 jaen:[L3("Avec sa mer d'oliviers, c'est la capitale mondiale de l'huile d'olive.","Con su mar de olivos, es la capital mundial del aceite de oliva.","With its sea of olive trees, it's the world capital of olive oil."),
  L3("Úbeda et Baeza, joyaux de la Renaissance inscrits à l'UNESCO, s'y trouvent.","Allí están Úbeda y Baeza, joyas renacentistas Patrimonio de la UNESCO.","Úbeda and Baeza, Renaissance gems on UNESCO's list, are here.")],
 malaga:[L3("Picasso est né dans sa capitale en 1881.","Picasso nació en su capital en 1881.","Picasso was born in its capital in 1881."),
  L3("Ronda et son Puente Nuevo, suspendu au-dessus d'une gorge, en font partie.","Ronda y su Puente Nuevo, colgado sobre el tajo, están en ella.","Ronda and its Puente Nuevo, spanning a deep gorge, are here.")]};
/* questions à réponses fixes : la première réponse est la bonne ; hide = on cache le nom de la carte postale */
const FIX={
 lille:[{hide:true,q:L3("Agathe et Valentin se sont rencontrés dans cette ville. Laquelle ?","Agathe y Valentin se conocieron en esta ciudad. ¿Cuál es?","Agathe and Valentin met in this city. Which one?"),
   a:[S3("Lille"),S3("Lyon"),L3("Strasbourg","Estrasburgo","Strasbourg"),L3("Bordeaux","Burdeos","Bordeaux")]},
  {q:L3("Lille, où les mariés se sont rencontrés, vit chaque premier week-end de septembre au rythme de…","Lille, donde se conocieron los novios, vive cada primer fin de semana de septiembre al ritmo de…","Lille, where the couple met, spends the first weekend of every September enjoying…"),
   a:[L3("la Braderie, immense marché aux puces","la Braderie, un mercadillo gigante","the Braderie, a giant flea market"),L3("la Fête des lumières","la Fiesta de las Luces","the Festival of Lights"),L3("son carnaval","su carnaval","its carnival"),L3("sa feria taurine","su feria taurina","its bullfighting feria")]}],
 malo:[{hide:true,q:L3("Agathe et Valentin vivent ici, dans la cité corsaire. Quelle ville ?","Agathe y Valentin viven aquí, en la ciudad corsaria. ¿Qué ciudad es?","Agathe and Valentin live here, in the corsair city. Which town?"),
   a:[S3("Saint-Malo"),S3("La Rochelle"),S3("Brest"),S3("Honfleur")]},
  {q:L3("Saint-Malo, où vivent les mariés, a vu naître un célèbre corsaire. Lequel ?","En Saint-Malo, donde viven los novios, nació un famoso corsario. ¿Cuál?","Saint-Malo, the couple's home town, was the birthplace of a famous corsair. Who?"),
   a:[S3("Robert Surcouf"),S3("Jean Bart"),L3("Barbe-Noire","Barbanegra","Blackbeard"),S3("Francis Drake")]},
  {q:L3("À Saint-Malo, chez les mariés, quel écrivain repose sur l'îlot du Grand Bé ?","En Saint-Malo, la ciudad de los novios, ¿qué escritor descansa en el islote del Grand Bé?","In Saint-Malo, the couple's home town, which writer is buried on the islet of Grand Bé?"),
   a:[S3("Chateaubriand"),S3("Victor Hugo"),S3("Jules Verne"),S3("Gustave Flaubert")]}],
 sevilla:[{q:L3("Où Agathe et Valentin se marient-ils, le 7 mai ?","¿Dónde se casan Agathe y Valentin el 7 de mayo?","Where are Agathe and Valentin getting married on 7 May?"),
   a:[S3("Hacienda de la Soledad"),S3("Hacienda Los Naranjos"),S3("Cortijo El Olivar"),S3("Palacio de San Telmo")]},
  {q:L3("À quelle heure commence la cérémonie, le 7 mai ?","¿A qué hora empieza la ceremonia el 7 de mayo?","What time does the ceremony start on 7 May?"),
   a:[L3("18 h","18:00","6 pm"),L3("16 h","16:00","4 pm"),L3("17 h 30","17:30","5:30 pm"),L3("19 h","19:00","7 pm")]},
  {q:L3("Où se retrouve-t-on pour le cocktail de bienvenue, le 6 mai ?","¿Dónde es el cóctel de bienvenida del 6 de mayo?","Where are the welcome drinks on 6 May?"),
   a:[L3("Sur un rooftop du centre historique","En una azotea del casco antiguo","On a rooftop in the old town"),L3("Au bord du Guadalquivir","A orillas del Guadalquivir","By the Guadalquivir"),L3("Dans les jardins de l'Alcázar","En los jardines del Alcázar","In the Alcázar gardens"),L3("Sur la place d'Espagne","En la Plaza de España","On the Plaza de España")]},
  {q:L3("Près de quelle ville se trouve l'Hacienda de la Soledad ?","¿Cerca de qué localidad está la Hacienda de la Soledad?","Which town is the Hacienda de la Soledad near?"),
   a:[S3("Alcalá de Guadaíra"),S3("Carmona"),S3("Utrera"),S3("Dos Hermanas")]},
  {q:L3("Jusqu'à quelle heure dure la fête du 7 mai ?","¿Hasta qué hora dura la fiesta del 7 de mayo?","How late does the party go on 7 May?"),
   a:[L3("4 h du matin","Hasta las 4 de la mañana","4 am"),L3("1 h du matin","Hasta la 1","1 am"),L3("2 h du matin","Hasta las 2","2 am"),L3("6 h du matin","Hasta las 6","6 am")]},
  {q:L3("Où trinque-t-on une dernière fois, le 8 mai ?","¿Dónde brindamos por última vez el 8 de mayo?","Where do we raise a last glass on 8 May?"),
   a:[L3("Au bord du Guadalquivir","A orillas del Guadalquivir","By the Guadalquivir"),L3("Au sommet de la Giralda","En lo alto de la Giralda","At the top of the Giralda"),L3("Dans le parc María Luisa","En el parque de María Luisa","In María Luisa Park"),L3("À l'aéroport","En el aeropuerto","At the airport")]}]};
const ANDA=["almeria","cadiz","cordoba","granada","huelva","jaen","malaga","sevilla"];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const any=a=>a[Math.floor(Math.random()*a.length)];
function makeQ(k){
 if(FIX[k]){const f=any(FIX[k]);return{k,q:f.q,hide:!!f.hide,opts:shuf(f.a.map((x,i)=>({t:x,ok:!i})))}}
 const others=shuf(ANDA.filter(x=>x!==k)).slice(0,3);
 return{k,q:any(CLUE[k]),which:true,hide:true,opts:shuf([k,...others].map(x=>({t:NAME[x],ok:x===k})))}
}
const PROV={
 almeria:{c:[308.8,240.7],d:"M263.6,272.6L262.9,270L269.3,265.8L266.9,261.7L272.3,256.5L269.3,246.5L274,247.6L279.9,234.4L290.6,239.3L291.6,226.5L302.4,217.7L308,216.8L306.1,208.8L310.4,209.5L310,204.2L312.6,198.3L312,190.3L316.6,188L318.7,190.1L330.1,191.6L328.2,198.4L327.9,205.9L337.5,221.7L343.8,222.6L350,227.5L340.4,238L334.7,258.4L328.6,263L328.7,266.2L321.5,274L317.6,274.8L310.3,266.6L304.1,268.3L301.2,266.4L296.3,267.9L291.1,276.3L284.9,277.7L279.1,276.4L274.5,272.6Z"},
 cadiz:{c:[111.7,287],d:"M76.8,269.8L78.8,262L81.8,261.2L91.8,264.9L104,265.4L106.8,260.8L114.2,260.5L117.2,256.4L121.9,260.8L128.5,255.2L126.1,252.2L130.6,250.9L130.3,259.3L138.1,253.2L142,258.9L147.3,254.4L150.5,261.5L145.7,267.3L140,263L135.9,267.7L138.7,270.8L136.9,278.2L129.3,282.1L124.6,288.7L121,287L120.4,289.8L125.4,290.8L130.7,288.1L136.3,298.2L137,303.2L140.9,304.1L137.3,310.1L136,315.5L135.2,315.6L130.9,313.8L130.7,321.3L120.6,325.7L118.1,322.7L109.7,320.9L102.8,313.3L95.9,313.5L91.4,305.5L89.7,305.3L85.3,298.3L85,285.7L80.5,282.1L77.4,282.3L72.4,274.8Z"},
 cordoba:{c:[166.6,182.5],d:"M154.2,211.6L154.2,211.6L154.2,211.6ZM121.9,172.3L124.6,169.6L125.2,162.6L122.4,157.8L122.8,150.1L131.9,143.7L134.1,139L145.9,132.1L145,129L152.9,128.3L155.5,130.8L162.6,131.5L163.5,136.5L172.3,139.9L178.1,145.5L183.6,147.8L187.1,152.5L197.8,156.4L201.2,159.8L200.8,163.9L204,171.2L198.9,176.8L196.9,181.7L198.2,184.6L196.7,196.8L201.3,198.1L199.5,202.4L203.7,205.2L200.1,208.2L206.6,214.9L208.2,219.4L213.2,225.5L208.3,225.4L204.1,229.8L199.5,230.9L198.6,238L194.3,241.3L191.4,235.1L187.5,234.5L182.1,239.3L178.6,239.6L175.6,236.2L172,228.7L168.2,230.9L165.9,228.7L159.4,216.9L159.5,210L155.6,203.4L149.4,203.9L149.4,206.6L145.4,205.3L135,212.2L131.9,208.1L138,202.3L136,194.1L132.2,191.9L131.6,186.2L127.1,182L126.9,178.8Z"},
 granada:{c:[255.4,232],d:"M226.1,273.5L226.6,269L223.2,265.1L213.4,262.6L203.6,257.8L197.5,253.6L196.7,246L194.3,241.3L198.6,238L199.5,230.9L204.1,229.8L208.3,225.4L213.2,225.5L216.1,227.2L222.4,226.7L225.3,220.9L234.8,216.3L241.8,209.9L247.9,213.7L253.8,212L255.9,208.7L261,208L265.8,211.4L271.9,211L276.5,206.3L277.8,199.5L283.3,188L288.6,183.8L294.2,181.5L294.1,177.6L296.8,175.7L304.2,179.5L309,180L316.6,188L312,190.3L312.6,198.3L310,204.2L310.4,209.5L306.1,208.8L308,216.8L302.4,217.7L291.6,226.5L290.6,239.3L279.9,234.4L274,247.6L269.3,246.5L272.3,256.5L266.9,261.7L269.3,265.8L262.9,270L263.6,272.6L251.4,273.5L246.8,276.6L239,275.3L236.3,273.2Z"},
 huelva:{c:[50,212.8],d:"M44.1,166.6L52,168.9L51.1,173.7L61.9,174.8L64,180L71,181.2L74,177.6L76.7,178.3L80.3,183.6L87.5,186.3L90.6,188.9L88.6,191.2L90.7,196.2L85.4,197.1L85.4,200.6L79.9,199.1L70.5,202L66.8,209.2L75,210.3L74.6,212.6L80.2,223L77.4,224.8L75.7,230.2L78.6,233L77.1,237.6L78.5,242.4L75.8,248.1L77.5,255.7L76.1,259.4L78.8,262L76.8,269.8L68.7,257.1L56.6,248.6L39.3,240.3L24.5,240L16.6,241.4L14.7,232.4L13.4,219.4L10,214.6L13.9,207.7L15.7,199.8L21.7,195.1L25.4,187.6L25.1,183.6L33.2,181.5L34.5,178.7L40.1,180.2L41.9,170.2Z"},
 jaen:{c:[245.4,180.9],d:"M197.8,156.4L198.6,152.5L213,155L221.4,154.5L224.4,150.9L235.2,153L237.4,148.8L243.7,152.7L249.2,149.6L249.3,147L263.4,149.7L267.2,146.8L270.7,151.4L273.2,147.4L277.3,148.4L284.6,142.8L289.8,145.5L296,145.9L295.6,151.5L300.7,152.7L300.7,159.8L303.2,161L302.9,168.4L296.8,175.7L294.1,177.6L294.2,181.5L288.6,183.8L283.3,188L277.8,199.5L276.5,206.3L271.9,211L265.8,211.4L261,208L255.9,208.7L253.8,212L247.9,213.7L241.8,209.9L234.8,216.3L225.3,220.9L222.4,226.7L216.1,227.2L213.2,225.5L208.2,219.4L206.6,214.9L200.1,208.2L203.7,205.2L199.5,202.4L201.3,198.1L196.7,196.8L198.2,184.6L196.9,181.7L198.9,176.8L204,171.2L200.8,163.9L201.2,159.8Z"},
 malaga:{c:[171.1,268.3],d:"M140.9,304.1L137,303.2L136.3,298.2L130.7,288.1L125.4,290.8L120.4,289.8L121,287L124.6,288.7L129.3,282.1L136.9,278.2L138.7,270.8L135.9,267.7L140,263L145.7,267.3L150.5,261.5L147.3,254.4L156.8,249.7L160.8,246.3L164,240.3L167.9,243.4L172.3,240.4L170.8,237L175.6,236.2L178.6,239.6L182.1,239.3L187.5,234.5L191.4,235.1L194.3,241.3L196.7,246L197.5,253.6L203.6,257.8L213.4,262.6L223.2,265.1L226.6,269L226.1,273.5L222.8,272.3L215.7,274.4L209.5,272.8L198.9,275.5L190.4,274.7L183.6,283.9L178.2,286.4L176.4,290.1L170.5,291.7L163.9,290.1L159.4,290.7L155.1,293.6L145.4,296.7Z"},
 sevilla:{c:[116.2,223.1],d:"M78.8,262L76.1,259.4L77.5,255.7L75.8,248.1L78.5,242.4L77.1,237.6L78.6,233L75.7,230.2L77.4,224.8L80.2,223L74.6,212.6L75,210.3L66.8,209.2L70.5,202L79.9,199.1L85.4,200.6L85.4,197.1L90.7,196.2L88.6,191.2L90.6,188.9L87.5,186.3L91,183.3L100.6,182.3L103.2,176.9L102.9,172.9L107.2,169.1L113.6,167.4L115.9,168.6L112.8,172.7L115.5,175.7L119,171.8L121.9,172.3L126.9,178.8L127.1,182L131.6,186.2L132.2,191.9L136,194.1L138,202.3L131.9,208.1L135,212.2L145.4,205.3L149.4,206.6L149.4,203.9L155.6,203.4L159.5,210L159.4,216.9L165.9,228.7L168.2,230.9L172,228.7L175.6,236.2L170.8,237L172.3,240.4L167.9,243.4L164,240.3L160.8,246.3L156.8,249.7L147.3,254.4L142,258.9L138.1,253.2L130.3,259.3L130.6,250.9L126.1,252.2L128.5,255.2L121.9,260.8L117.2,256.4L114.2,260.5L106.8,260.8L104,265.4L91.8,264.9L81.8,261.2ZM154.2,211.6L154.2,211.6L154.2,211.6Z"},
};
const NEI="M284.6,142.8L285.4,136.6L290,134.1L291.9,127.9L285.4,122.5L284.7,117L278.1,113.7L282.1,102.3L280.1,98.2L286.9,88.3L285.8,84.5L299.1,82.7L307,90.9L310.2,87.1L312,91.3L319,87.2L325.7,88.3L323.1,81.5L327.4,81.9L329.2,86.3L335.2,85.6L342,87.4L343.6,84.2L357.3,77.1L367,83.4L377,85.4L375.2,94.8L371.5,100.4L371.2,104.8L377.9,113.4L388.7,112.4L390.7,116.2L390.5,124.2L388.5,124.9L391.3,130.7L384.9,133.7L375.7,126.4L366.6,132.1L365.2,130.1L360.5,134.1L360.3,139.1L357.5,142.8L358.7,154.3L352.3,159.1L347.9,159.1L345.7,154.4L329.6,161.3L325.9,159.5L322.1,164.5L316.4,167.1L309,180L304.2,179.5L296.8,175.7L302.9,168.4L303.2,161L300.7,159.8L300.7,152.7L295.6,151.5L296,145.9L289.8,145.5ZM44.1,166.6L35.2,169.5L28.6,157.8L21.9,149.6L22.7,141.9L26.1,136L25.2,128.6L28.6,126.7L38.3,117.3L37.1,115.1L43,106.5L41.3,101.7L37.1,99.4L31.8,100.1L32.6,95.9L26.2,92.7L26.9,87.5L28.4,88.5L33,79.8L36,79.8L35.7,85.1L39.6,79.3L37.4,75.7L47.5,79.8L51.5,79.2L54.6,84L51.7,90.4L53.6,94.2L59.8,93.4L76.1,96.2L79.4,94.5L79.8,100L84.5,101.6L89.7,105.9L96.9,98.6L97.5,104L101.2,100.1L102.3,102L111.2,98.1L115.8,102L120.7,100.7L122.3,97L120.2,94.2L125.9,92.5L128.7,96.3L133.4,95.3L135.5,90.4L136,83.4L141.3,85.7L146.9,84.4L149,79.3L152.4,81.1L158.3,78.8L159,78.8L163,80.7L169.6,77.2L173.6,74.7L172.2,82.4L169.4,84.4L172.3,92.5L175.8,95.9L166.5,93.4L162.9,101.1L165.6,103.5L163.6,105.9L157.7,103.8L159.4,110L164.9,113.3L164.3,117L160.5,116.6L157.2,125.9L152.9,128.3L145,129L145.9,132.1L134.1,139L131.9,143.7L122.8,150.1L122.4,157.8L125.2,162.6L124.6,169.6L121.9,172.3L119,171.8L115.5,175.7L112.8,172.7L115.9,168.6L113.6,167.4L107.2,169.1L102.9,172.9L103.2,176.9L100.6,182.3L91,183.3L87.5,186.3L80.3,183.6L76.7,178.3L74,177.6L71,181.2L64,180L61.9,174.8L51.1,173.7L52,168.9ZM197.8,156.4L187.1,152.5L183.6,147.8L178.1,145.5L172.3,139.9L163.5,136.5L162.6,131.5L155.5,130.8L152.9,128.3L157.2,125.9L160.5,116.6L164.3,117L164.9,113.3L159.4,110L157.7,103.8L163.6,105.9L165.6,103.5L162.9,101.1L166.5,93.4L175.8,95.9L172.3,92.5L169.4,84.4L172.2,82.4L173.6,74.7L177.5,74.3L182.6,66.7L186.6,72.5L187.1,69.6L194.8,72.2L202.2,71.1L204.1,65.2L210.9,65.3L209.8,73L206.5,74.2L204.7,81.2L214.9,81.9L215.2,85.9L222.4,88.9L226.7,86.4L238.9,85.9L247.4,78.1L253.2,78.6L254,73.1L262.7,71.3L266.9,74.7L272.3,75.1L274.9,73L279.8,82.3L282.9,78.6L285.8,84.5L286.9,88.3L280.1,98.2L282.1,102.3L278.1,113.7L284.7,117L285.4,122.5L291.9,127.9L290,134.1L285.4,136.6L284.6,142.8L277.3,148.4L273.2,147.4L270.7,151.4L267.2,146.8L263.4,149.7L249.3,147L249.2,149.6L243.7,152.7L237.4,148.8L235.2,153L224.4,150.9L221.4,154.5L213,155L198.6,152.5ZM169.6,77.2L163,80.7L159,78.8L163.5,66.7L169.2,69.9ZM350,227.5L343.8,222.6L337.5,221.7L327.9,205.9L328.2,198.4L330.1,191.6L318.7,190.1L316.6,188L309,180L316.4,167.1L322.1,164.5L325.9,159.5L329.6,161.3L345.7,154.4L347.9,159.1L352.3,159.1L358.7,154.3L357.5,142.8L360.3,139.1L360.5,134.1L365.2,130.1L366.6,132.1L375.7,126.4L384.9,133.7L386.2,139.9L385.6,145.5L381.7,149.5L381.5,156.5L387,158.4L388.2,163.2L384.3,171.8L385,176.3L390.9,186L396.2,191.8L400.1,193.1L394.5,202.6L397.2,206.6L403.7,208.7L401.8,211L391,214.4L387,211.3L376.9,215.4L374.8,213L367.6,213.7L359.9,219.4L356.4,223.4Z";
const OUTLINE="M140.9,304.1L137.3,310.1L136,315.5L135.2,315.6L130.9,313.8L130.7,321.3L120.6,325.7L118.1,322.7L109.7,320.9L102.8,313.3L95.9,313.5L91.4,305.5L89.7,305.3L85.3,298.3L85,285.7L80.5,282.1L77.4,282.3L72.4,274.8L76.8,269.8L68.7,257.1L56.6,248.6L39.3,240.3L24.5,240L16.6,241.4L14.7,232.4L13.4,219.4L10,214.6L13.9,207.7L15.7,199.8L21.7,195.1L25.4,187.6L25.1,183.6L33.2,181.5L34.5,178.7L40.1,180.2L41.9,170.2L44.1,166.6L52,168.9L51.1,173.7L61.9,174.8L64,180L71,181.2L74,177.6L76.7,178.3L80.3,183.6L87.5,186.3L91,183.3L100.6,182.3L103.2,176.9L102.9,172.9L107.2,169.1L113.6,167.4L115.9,168.6L112.8,172.7L115.5,175.7L119,171.8L121.9,172.3L124.6,169.6L125.2,162.6L122.4,157.8L122.8,150.1L131.9,143.7L134.1,139L145.9,132.1L145,129L152.9,128.3L155.5,130.8L162.6,131.5L163.5,136.5L172.3,139.9L178.1,145.5L183.6,147.8L187.1,152.5L197.8,156.4L198.6,152.5L213,155L221.4,154.5L224.4,150.9L235.2,153L237.4,148.8L243.7,152.7L249.2,149.6L249.3,147L263.4,149.7L267.2,146.8L270.7,151.4L273.2,147.4L277.3,148.4L284.6,142.8L289.8,145.5L296,145.9L295.6,151.5L300.7,152.7L300.7,159.8L303.2,161L302.9,168.4L296.8,175.7L304.2,179.5L309,180L316.6,188L318.7,190.1L330.1,191.6L328.2,198.4L327.9,205.9L337.5,221.7L343.8,222.6L350,227.5L340.4,238L334.7,258.4L328.6,263L328.7,266.2L321.5,274L317.6,274.8L310.3,266.6L304.1,268.3L301.2,266.4L296.3,267.9L291.1,276.3L284.9,277.7L279.1,276.4L274.5,272.6L263.6,272.6L251.4,273.5L246.8,276.6L239,275.3L236.3,273.2L226.1,273.5L222.8,272.3L215.7,274.4L209.5,272.8L198.9,275.5L190.4,274.7L183.6,283.9L178.2,286.4L176.4,290.1L170.5,291.7L163.9,290.1L159.4,290.7L155.1,293.6L145.4,296.7Z";

/* ---------- la carte : aplats de la palette du site, traits fins ---------- */
const EMB={
 almeria:'<path d="M-6-1a6 6 0 0 1 12 0M-6-1h12M0-2.2V3M0 3l-3 4M0 3l3 4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="0" cy="-3.6" r="1.3" fill="currentColor"/>',
 cadiz:'<path d="M-7-1q1.75-2.4 3.5 0t3.5 0 3.5 0 3.5 0M-7 3.4q1.75-2.4 3.5 0t3.5 0 3.5 0 3.5 0" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>',
 cordoba:'<path d="M-5 6V0a5 5 0 1 1 10 0v6M-2.6 6V.4a2.6 2.6 0 1 1 5.2 0V6M-4.4-2.6l2 1M0-5v2.2M4.4-2.6l-2 1" fill="none" stroke="currentColor" stroke-width="1"/>',
 granada:'<circle cx="0" cy="1.4" r="4.6" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M-2-3l-1.2-2.8 2 1 1.2-2 1.2 2 2-1L2-3" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/><circle cx="-1.4" cy="1" r=".7" fill="currentColor"/><circle cx="1.6" cy="2.2" r=".7" fill="currentColor"/>',
 huelva:'<path d="M-7 2.4h14l-2.4 3.8h-9.2zM0 2.4v-9.4M-4-5.6h8c.9 2 .9 4 0 6.2h-8c.9-2.2.9-4.2 0-6.2z" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>',
 jaen:'<path d="M-6 6C-2 2 2-2 6-6" fill="none" stroke="currentColor" stroke-width="1"/><g fill="none" stroke="currentColor" stroke-width=".9"><ellipse cx="-3" cy="1" rx="2.6" ry="1.1" transform="rotate(-80 -3 1)"/><ellipse cx="1" cy="1.6" rx="2.6" ry="1.1" transform="rotate(10 1 1.6)"/><ellipse cx="2.6" cy="-4" rx="2.6" ry="1.1" transform="rotate(-70 2.6 -4)"/></g><circle cx="-1.6" cy="-2.4" r="1.6" fill="currentColor"/>',
 malaga:'<g fill="none" stroke="currentColor" stroke-width="1">'+[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-3.4" rx="1.7" ry="3" transform="rotate(${a})"/>`).join("")+'</g><circle r="1.1" fill="currentColor"/>',
 sevilla:'<circle cx="-2.2" cy="1.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="2.2" cy="1.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M2.2-4.8l1.6-1.6h-3.2z" fill="currentColor"/>'};
/* cartes postales : Lille (la rencontre) et Saint-Malo (chez nous) */
function gable(x,w,h,fill){const s=w/6;return `<path d="M${x} 58V${58-h}h${s}v-3h${s}v-3h${s*2}v3h${s}v3h${s}V58z" fill="${fill}"/><path d="M${x+w/2-2} 58v-5a2 2 0 0 1 4 0v5" fill="${C.olive}"/><path d="M${x+s} ${62-h}h${w-2*s}" stroke="${C.shade}" stroke-width=".5"/><rect x="${x+s*.9}" y="${64-h}" width="3" height="4" fill="${C.olive}"/><rect x="${x+w-s*.9-3}" y="${64-h}" width="3" height="4" fill="${C.olive}"/>`}
const PIC={
 lille:`<rect x="6" y="6" width="104" height="52" fill="#ebe3d3"/><circle cx="26" cy="20" r="7" fill="#e2d6c2"/>
  ${gable(8,18,26,C.terra)}${gable(26,16,30,C.wall)}${gable(42,18,24,C.terra2)}${gable(60,16,28,C.wall)}
  <rect x="80" y="22" width="13" height="36" fill="${C.wall}"/><rect x="90.4" y="22" width="2.6" height="36" fill="${C.shade}"/><path d="M78.6 22h15.8l-2.4-4h-11z" fill="${C.terra}"/>
  <rect x="82" y="12" width="9" height="6" fill="${C.wall}"/><path d="M86.5 2l-4.5 10h9z" fill="${C.olive}"/><circle cx="86.5" cy="30" r="3" fill="${C.wall}" stroke="${C.ink}" stroke-width=".5"/><path d="M86.5 28v2l1.4 1" stroke="${C.ink}" stroke-width=".4" fill="none"/>
  <path d="M83.4 54v-8a3.1 3.1 0 0 1 6.2 0v8" fill="${C.olive}"/><path d="M94 58h16" stroke="${C.shade}"/><path d="M6 58h104" stroke="${C.terra2}" stroke-width=".8"/>`,
 malo:`<rect x="6" y="6" width="104" height="52" fill="#e8e6dc"/><path d="M66 14q4-3 8 0M74 12q3-2 6 0" stroke="${C.slate}" stroke-width=".6" fill="none"/>
  <path d="M10 40V26l5-5 5 5v14zM20 40V24l6-6 6 6v16zM40 40V26l5-5 5 5v14zM66 40V25l6-6 6 6v15zM78 40V27l5-5 5 5v13z" fill="${C.granite}"/>
  <path d="M10 26l5-5 5 5M20 24l6-6 6 6M40 26l5-5 5 5M66 25l6-6 6 6M78 27l5-5 5 5" fill="${C.slate}"/>
  <path d="M56 40V22h6v18z" fill="${C.granite}"/><path d="M59 4l-3 18h6z" fill="${C.slate}"/><path d="M59 4v-2" stroke="${C.ink}" stroke-width=".5"/>
  <path d="M8 50V38h3v-2h4v2h4v-2h4v2h4v-2h4v2h4v-2h4v2h4v-2h4v2h4v-2h4v2h4v-2h4v2h4v-2h4v2h3v-2h4v2h3v12z" fill="#cfc2a8"/><path d="M8 44h86M8 47h86" stroke="#bfb196" stroke-width=".4"/>
  <rect x="6" y="50" width="104" height="8" fill="${C.water}"/><path d="M14 53h8M40 55h10M70 53h6" stroke="${C.wall}" stroke-width=".8"/>
  <path d="M98 50l-6-.4c1 1.6 9 1.6 10 0z" fill="${C.brown}"/><path d="M97 49V36l7 12z" fill="${C.wall}" stroke="${C.ink}" stroke-width=".4"/><path d="M96 49V38l-5 10z" fill="${C.terra}"/>
  <path d="M6 58h104" stroke="${C.terra2}" stroke-width=".8"/>`};
const CARD={lille:{x:12,y:12,r:-3,line:"M70 96Q40 170 98 224"},malo:{x:232,y:14,r:3,line:"M286 98Q230 150 101 225"}};
function postcard(k,st){const c=CARD[k],q=st.q,hid=q&&q.k===k&&q.hide&&!q.done;
 const cap=st.res==null&&hid?"? ? ?":pick(NAME[k]);
 const mark=st.res==null?"":st.res?`<g transform="translate(98 70)"><circle r="6.4" fill="${C.olive2}"/><path d="M-3 0l2 2 4-4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`
  :`<g transform="translate(98 70)"><circle r="6.4" fill="${C.rust}"/><path d="M-2.4-2.4l4.8 4.8M2.4-2.4l-4.8 4.8" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g>`;
 return `<g transform="translate(${c.x} ${c.y}) rotate(${c.r} 58 40)">
  ${st.cur?`<rect x="-4" y="-4" width="124" height="88" rx="3" fill="none" stroke="${C.gold}" class="acur"/>`:""}
  <rect x="1.4" y="2" width="116" height="80" fill="#000" opacity=".06"/><rect width="116" height="80" fill="${C.wall}" stroke="${C.shade}" stroke-width=".8"/>${PIC[k]}
  <text x="10" y="72" class="acap">${esc(cap)}</text>${mark}</g>`}
function mapSvg(){
 const st=G||{steps:[],i:-1},cur=st.steps[st.i]||null,res={};st.steps.forEach(s=>{if(s.done)res[s.k]=s.ok});
 let s=`<defs><pattern id="aazu" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${C.wall}"/><path d="M4 .8L7.2 4 4 7.2 .8 4z" fill="${C.olive2}"/><circle cx="4" cy="4" r="1.1" fill="${C.gold}"/><path d="M0 0h8v8" fill="none" stroke="${C.gold}" stroke-width=".4"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/><path d="M0 244V${H}H${W}V226z" fill="${C.water}"/>`;
 /* la mer, ses rides, ses noms */
 [[30,262],[52,300],[20,318],[200,318],[250,302],[300,314],[332,290],[150,328]].forEach(([x,y])=>s+=`<path d="M${x} ${y}q3-2.6 6 0t6 0" fill="none" stroke="${C.water2}" stroke-width=".7"/>`);
 s+=`<text x="14" y="318" class="asea">Océano Atlántico</text><text x="236" y="324" class="asea">Mar Mediterráneo</text>`;
 s+=`<path d="${NEI}" fill="${C.sage}" stroke="${C.sage3}" stroke-width=".5"/>`;
 ANDA.forEach(k=>{const r=res[k],on=cur&&cur.k===k&&!cur.done;
  s+=`<path d="${PROV[k].d}" fill="${on?C.lamp:r===true?C.olive2:r===false?C.ko:C.wall}" stroke="${C.terra}" stroke-width=".7" stroke-linejoin="round"/>`});
 s+=`<path d="${OUTLINE}" fill="none" stroke="${C.olive}" stroke-width="1.2" stroke-linejoin="round"/>`;
 if(cur&&PROV[cur.k]&&!cur.done)s+=`<path d="${PROV[cur.k].d}" fill="none" stroke="${C.gold}" class="acur" stroke-linejoin="round"/>`;
 /* les fils du voyage, de Lille et de Saint-Malo jusqu'à Séville */
 s+=`<g fill="none" stroke="${C.gold}" stroke-width=".9" stroke-dasharray="2 3" opacity=".75"><path d="${CARD.lille.line}"/><path d="${CARD.malo.line}"/></g>`;
 /* emblèmes et noms des provinces déjà jouées */
 ANDA.forEach(k=>{if(res[k]==null)return;const[x,y]=PROV[k].c,ok=res[k];
  s+=`<g transform="translate(${x} ${y-6})" color="${ok?"#fff":C.terra2}">${EMB[k]}</g><text x="${x}" y="${y+12}" class="aname${ok?" ok":""}">${esc(pick(NAME[k]))}</text>`});
 /* Séville, l'étoile du voyage */
 s+=`<g transform="translate(98.8 226.5)"><circle r="3.2" fill="${C.wall}" stroke="${C.gold}" stroke-width="1"/><circle r="1.3" fill="${C.rust}"/></g>`;
 /* le drapeau vert et blanc du 28-F */
 s+=`<g transform="translate(157 20)"><path d="M0 0v40" stroke="${C.brown}" stroke-width="1.2"/><circle cx="0" cy="-1" r="1.4" fill="${C.gold}"/>
  <path d="M1 1c10-3 20 3 30 0 5-1.5 9-1.5 13 0v26c-4-1.5-8-1.5-13 0-10 3-20-3-30 0z" fill="${C.wall}" stroke="${C.olive}" stroke-width=".5"/>
  <path d="M1 1c10-3 20 3 30 0 5-1.5 9-1.5 13 0v8.6c-4-1.5-8-1.5-13 0-10 3-20-3-30 0zM1 18.4c10-3 20 3 30 0 5-1.5 9-1.5 13 0V27c-4-1.5-8-1.5-13 0-10 3-20-3-30 0z" fill="${C.olive}"/>
  <circle cx="22.4" cy="14" r="3.2" fill="${C.wall}" stroke="${C.gold}" stroke-width=".7"/></g>
  <text x="180" y="78" class="aday">28 · F</text><text x="180" y="91" class="asub">${esc(t("day"))}</text>`;
 ["lille","malo"].forEach(k=>s+=postcard(k,{q:cur,cur:cur&&cur.k===k&&!cur.done,res:res[k]}));
 /* cadre d'azulejos */
 s+=`<rect x="2" y="2" width="${W-4}" height="${H-4}" fill="none" stroke="url(#aazu)" stroke-width="4"/><rect x="4.5" y="4.5" width="${W-9}" height="${H-9}" fill="none" stroke="${C.gold}" stroke-width=".5"/>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="amap" role="img" aria-label="Andalucía">${s}</svg>`;
}

/* ---------- partie ---------- */
let G=null,raf=0,last=0,nextT=0;
function newGame(){
 const order=["lille","malo",...shuf(ANDA.filter(k=>k!=="sevilla")),"sevilla"];
 G={steps:order.map(makeQ),i:0,score:0,on:true,end:false,qt0:0,left:QT};
}
function paint(){
 const b=box();if(!b)return;
 b.querySelector(".amapw").innerHTML=mapSvg();
 const q=G&&G.on?G.steps[G.i]:null,el=b.querySelector(".aq");
 if(!q){el.innerHTML="";return}
 const eb=q.k==="sevilla"?t("last"):q.which?t("which"):"";
 el.innerHTML=`<p class="aeye"><span>${t("q")(G.i+1,G.steps.length)}</span>${eb?`<span>${esc(eb)}</span>`:""}</p><p class="aqt">${esc(pick(q.q))}</p>
  <div class="aopts">${q.opts.map((o,j)=>`<button type="button" class="aopt${q.done?(o.ok?" ok":q.pick===j?" ko":" off"):""}" data-aopt="${j}"${q.done?" disabled":""}>${esc(pick(o.t))}</button>`).join("")}</div>
  <p class="alate">${q.done&&q.pick==null?esc(t("late")):""}</p>`;
}
function hud(){const b=box();if(!b)return;const v=b.querySelectorAll(".ahud b");if(!v.length)return;
 v[0].textContent=G?G.score:0;v[1].textContent=G&&G.on?Math.ceil(Math.max(0,G.left))+" s":QT+" s";
 const bar=b.querySelector(".abar i");if(bar)bar.style.width=(G&&G.on?Math.max(0,G.left/QT)*100:100)+"%"}
function popPts(n){const b=box();if(!b)return;const h=b.querySelector(".ahud");const e=document.createElement("span");e.className="apop";e.textContent="+"+n;h.appendChild(e);setTimeout(()=>e.remove(),1100)}
function ask(){const q=G.steps[G.i];G.left=QT;G.qt0=0;paint();hud()}
function answer(j){
 const q=G.steps[G.i];if(!q||q.done)return;
 q.done=true;q.pick=j;q.ok=j!=null&&q.opts[j].ok;
 if(q.ok){q.pts=100+Math.max(0,Math.min(50,Math.round(50*G.left/QT)));G.score+=q.pts;popPts(q.pts);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
 else{q.pts=0;try{navigator.vibrate&&navigator.vibrate(50)}catch(e){}}
 paint();hud();nextT=PAUSE;
}
function step(dt){
 const q=G.steps[G.i];
 if(q.done){nextT-=dt*1000;if(nextT<=0){if(G.i+1>=G.steps.length)finish();else{G.i++;ask()}}return}
 G.left-=dt;if(G.left<=0){G.left=0;answer(null)}
}
function loop(ts){raf=0;if(!G||!G.on)return;
 const b=box(),shown=b&&b.classList.contains("on")&&!document.hidden;
 const dt=last?Math.min(.1,(ts-last)/1000):0;last=ts;
 if(shown&&dt>0){step(dt);hud()}
 if(G.on)raf=requestAnimationFrame(loop)}
function start(){newGame();const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";
 ask();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 b.querySelector(".ahud").scrollIntoView({block:"start",behavior:"smooth"})}
function finish(){
 G.on=false;G.end=true;cancelAnimationFrame(raf);
 const sc=G.score,ok=G.steps.filter(s=>s.ok).length,old=best(),rec=old==null||sc>old;
 if(rec&&!sim())store.set("mjAndaBest",sc);g.lastScore=rec?sc:old;
 /* les 8 provinces andalouses en vert dans la même partie */
 if(ANDA.every(k=>G.steps.some(s=>s.k===k&&s.ok))&&window.Badges&&!sim())Badges.earn("blancoyverde");
 const b=box();b.classList.remove("playing");paint();hud();
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(sc)}</p><p class="muted">${esc(t("right")(ok))}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-aplay>${t("again")}</button></div>`;
 if(rec)MJ.submit(g,sc);
}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="bhud ahud"><span><small>${t("score")}</small><b class="btime tabnum">0</b></span><span><small>${t("time")}</small><b class="btime tabnum">${QT} s</b></span></div>
  <div class="abar"><i></i></div><div class="amapw"></div><div class="aq"></div><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-aplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 if(!G||!G.end)G=null;paint();hud();
};
g.refresh=()=>{const b=box();if(!b||(G&&G.on))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{
 if(e.target.closest(`.sub[data-subp="${g.sub}"] [data-aplay]`)){e.preventDefault();start();return}
 const o=e.target.closest(`.sub[data-subp="${g.sub}"] [data-aopt]`);if(o&&G&&G.on){e.preventDefault();answer(+o.dataset.aopt)}});
document.addEventListener("keydown",e=>{if(!G||!G.on||!/^[1-4]$/.test(e.key))return;const b=box();if(!b||!b.classList.contains("on"))return;answer(+e.key-1)});

const css=document.createElement("style");css.textContent=`
.ahud{position:relative;padding:0 2px 6px}.ahud span{display:flex;flex-direction:column;gap:4px}.ahud span+span{align-items:flex-end}
.ahud small{font:500 10.5px/1 var(--caps,var(--body));letter-spacing:.3em;text-transform:uppercase;color:var(--buganvilla)}
.apop{position:absolute!important;left:50%;top:6px;transform:translateX(-50%);font:italic 600 22px/1 var(--display);color:#5e6b42;animation:apop 1.1s ease-out forwards;pointer-events:none}
@keyframes apop{to{transform:translate(-50%,-18px);opacity:0}}
.abar{height:3px;background:var(--line);margin:0 0 8px}.abar i{display:block;height:100%;width:100%;background:#b39663}
.amap{display:block;width:100%;height:auto;outline:1px solid var(--line);user-select:none;-webkit-user-select:none}
.amap .acur{stroke-width:2;animation:acur 1s ease-in-out infinite alternate}
@keyframes acur{from{stroke-width:1;stroke-opacity:.5}to{stroke-width:3;stroke-opacity:1}}
.amap .asea{font:italic 400 8.5px var(--display);fill:#8fa19a;letter-spacing:.06em}
.amap .aname{font:600 7.6px var(--body,sans-serif);fill:#a8825a;text-anchor:middle;paint-order:stroke;stroke:#fbf8f2;stroke-width:2.4px}
.amap .aname.ok{fill:#fff;stroke:#4b5634;stroke-width:2px}
.amap .acap{font:italic 400 13px var(--display);fill:#2b2a28}
.amap .aday{font:400 17px var(--display);fill:#2b2a28;text-anchor:middle;letter-spacing:.06em}
.amap .asub{font:italic 400 9.5px var(--display);fill:#6e6058;text-anchor:middle}
.aq{min-height:0}
.aeye{display:flex;justify-content:space-between;gap:8px;margin:12px 0 4px;font:500 10.5px/1.3 var(--caps,var(--body));letter-spacing:.2em;text-transform:uppercase;color:var(--buganvilla)}
.aqt{font:400 19px/1.3 var(--display);margin:0 0 12px}
.aopts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.aopt{font:inherit;font-size:14.5px;line-height:1.25;text-align:left;padding:11px 12px;min-height:52px;border:1px solid var(--line);background:#fbf8f2;color:var(--ink,#2b2a28);border-radius:4px;cursor:pointer;transition:background .2s,border-color .2s,opacity .2s}
.aopt:active{background:#efe6d6}
.aopt.ok{background:#6b7a4b;border-color:#5e6b42;color:#fff}
.aopt.ko{background:#a0523a;border-color:#a0523a;color:#fff}
.aopt.off{opacity:.45}
.aopt:disabled{cursor:default}
.alate{min-height:1.2em;margin:8px 0 0;color:#a0523a;font:italic 400 16px var(--display)}
.sub.mj:not(.playing) .abar i{width:100%}
`;document.head.appendChild(css);
})();

/* =====================================================================
   SANTA CRUZ · 22-28 mars 2027
   Perdu dans les ruelles du barrio : des Jardines de Murillo jusqu'à la Giralda.
   Un nouveau labyrinthe à chaque partie, une lumière autour de soi, un fil rouge
   qui se déroule derrière. Le classement garde le meilleur temps.
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="santacruz");if(!g)return;
const CW=7,CH=9,U=24,TOP=104,W=(2*CW+1)*U,H=TOP+(2*CH+1)*U,LIT=132,STEP=3;
const T={
 fr:{intro:"Le labyrinthe de la semaine : partez des Jardines de Murillo et retrouvez la Giralda à travers les ruelles de Santa Cruz, le plus vite possible. Faites glisser le doigt dans les ruelles (ou les flèches du clavier). Chaque partie dessine un autre barrio.",
  play:"Jouer",again:"Rejouer",done:"¡La Giralda!",time:"Votre temps",rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,steps:n=>`${n} ruelles parcourues`},
 es:{intro:"El laberinto de la semana: sal de los Jardines de Murillo y encuentra la Giralda por las callejuelas de Santa Cruz, lo más rápido posible. Desliza el dedo por las calles (o usa las flechas del teclado). Cada partida dibuja otro barrio.",
  play:"Jugar",again:"Otra vez",done:"¡La Giralda!",time:"Tu tiempo",rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,steps:n=>`${n} callejuelas recorridas`},
 en:{intro:"This week's maze: set off from the Jardines de Murillo and find your way to the Giralda through the alleys of Santa Cruz, as fast as you can. Slide your finger along the streets (or use the arrow keys). Every game draws a new barrio.",
  play:"Play",again:"Play again",done:"¡La Giralda!",time:"Your time",rec:"New record!",notRec:t=>`Your record is still ${t}.`,steps:n=>`${n} alleys walked`}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.lower=true;
g.fmt=ms=>{const s=ms/1000;return s<60?s.toFixed(1).replace(".",lang==="en"?".":",")+" s":Math.floor(s/60)+" min "+String(Math.floor(s%60)).padStart(2,"0")};
const C={paper:"#efe6d6",street:"#e7dcc8",cob:"#d9ccb4",wall:"#fbf8f2",shade:"#ddd1bb",olive:"#5e6b42",olive2:"#6b7a4b",sage:"#dfe3cc",sage3:"#a3ad86",gold:"#b39663",terra:"#c29a6b",terra2:"#a8825a",brick:"#d6b48a",ink:"#2b2a28",red:"#c4553e",orange:"#d08a3a"};
const n1=v=>+v.toFixed(1);
const NAMES=["Calle Vida","Callejón del Agua","Calle Pimienta","Calle Susona","Calle Mesón del Moro","Calle Gloria","Calle Mariscal","Calle Reinoso","Calle Lope de Rueda","Calle Santa Teresa","Calle Ximénez de Enciso","Calle Rodrigo Caro"];
const PLAZAS=["Plaza de Doña Elvira","Plaza de Santa Cruz","Plaza de los Venerables","Plaza de Alfaro"];
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}

/* ---------- le labyrinthe (« growing tree » : surtout des couloirs qui serpentent, quelques impasses) ---------- */
const DX=[0,1,0,-1],DY=[-1,0,1,0],BIT=[1,2,4,8],OPP=[4,8,1,2];
function grow(r){
 const o=[...Array(CH)].map(()=>Array(CW).fill(0)),inn=o.map(l=>l.map(()=>false)),act=[[CW-1,CH-1]];inn[CH-1][CW-1]=true;
 while(act.length){const i=r()<.75?act.length-1:Math.floor(r()*act.length),[x,y]=act[i];
  const ds=[0,1,2,3].filter(d=>{const a=x+DX[d],b=y+DY[d];return a>=0&&b>=0&&a<CW&&b<CH&&!inn[b][a]});
  if(!ds.length){act.splice(i,1);continue}
  const d=ds[Math.floor(r()*ds.length)],a=x+DX[d],b=y+DY[d];o[y][x]|=BIT[d];o[b][a]|=OPP[d];inn[b][a]=true;act.push([a,b])}
 return o;
}
function solLen(o){const dist=new Map([[(CW-1)+","+(CH-1),0]]),q=[[CW-1,CH-1]];
 while(q.length){const[x,y]=q.shift();for(let d=0;d<4;d++)if(o[y][x]&BIT[d]){const k=(x+DX[d])+","+(y+DY[d]);if(!dist.has(k)){dist.set(k,dist.get(x+","+y)+1);q.push([x+DX[d],y+DY[d]])}}}
 return dist.get("0,0")}
/* ni trop direct, ni interminable : un chemin de 22 à 40 ruelles */
function maze(r){let o;for(let i=0;i<60;i++){o=grow(r);const n=solLen(o);if(n>=22&&n<=40)break}return o}
const cx=x=>(2*x+1.5)*U,cy=y=>TOP+(2*y+1.5)*U;

/* ---------- la Giralda (base au sol en 0,0, ~100 de haut) ---------- */
function giralda(){
 let s=`<rect x="-10" y="-66" width="20" height="66" fill="${C.brick}"/><rect x="6.6" y="-66" width="3.4" height="66" fill="${C.terra}"/>`;
 /* sebka : losanges des faces hautes */
 for(let y=-60;y<-36;y+=6)s+=`<path d="M-6 ${y+3}l3-3 3 3 3-3 3 3M-6 ${y+3}l3 3 3-3 3 3 3-3" fill="none" stroke="${C.terra2}" stroke-width=".5"/>`;
 s+=`<path d="M-1.6 -24v-5a1.6 1.6 0 0 1 3.2 0v5zM-1.6 -12v-5a1.6 1.6 0 0 1 3.2 0v5z" fill="${C.olive}"/><path d="M-10 -66h20" stroke="${C.terra2}" stroke-width="1"/>
 <rect x="-7.6" y="-82" width="15.2" height="16" fill="${C.wall}"/><rect x="4.6" y="-82" width="3" height="16" fill="#e6dccb"/>
 <path d="M-5.6 -68v-8a2 2 0 0 1 4 0v8zM1.6 -68v-8a2 2 0 0 1 4 0v8z" fill="${C.olive}"/><circle cx="-3.6" cy="-73" r="1" fill="${C.gold}"/><circle cx="3.6" cy="-73" r="1" fill="${C.gold}"/>
 <path d="M-8.4 -82h16.8M-8.4 -66.6h16.8" stroke="${C.terra}" stroke-width="1"/>
 <rect x="-5.4" y="-91" width="10.8" height="9" fill="${C.wall}"/><path d="M-1.4 -83v-5a1.4 1.4 0 0 1 2.8 0v5z" fill="${C.olive}"/><path d="M-6 -91h12" stroke="${C.terra}" stroke-width=".9"/>
 <rect x="-3.6" y="-97" width="7.2" height="6" fill="${C.wall}"/><path d="M-4 -97h8" stroke="${C.terra}" stroke-width=".8"/>
 <path d="M-2.8 -97a2.8 3.4 0 0 1 5.6 0z" fill="${C.olive2}"/><path d="M0 -100.4v-8" stroke="${C.gold}" stroke-width=".8"/><circle cx="0" cy="-102" r="1" fill="${C.gold}"/><circle cx="0" cy="-104.4" r=".8" fill="${C.gold}"/>
 <path d="M0 -108.4l3.6 1.4-3.6 1.2" fill="${C.gold}"/>`;
 return s;
}
/* ---------- le décor (fixe pour une partie) ---------- */
function scene(o,r,marks){
 let s=`<defs><pattern id="sctuile" width="5" height="6" patternUnits="userSpaceOnUse"><rect width="5" height="6" fill="${C.terra}"/><path d="M0 6V1.6a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="${C.terra2}" stroke-width=".5"/></pattern>
  <pattern id="scazu" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${C.wall}"/><path d="M2 .4L3.6 2 2 3.6.4 2z" fill="#5f7d8c"/></pattern>
  <radialGradient id="sclit"><stop offset=".62" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
  <mask id="scfog" maskUnits="userSpaceOnUse" x="0" y="${TOP}" width="${W}" height="${H-TOP}"><rect x="0" y="${TOP}" width="${W}" height="${H-TOP}" fill="#fff"/><circle class="sclight" r="${LIT}" fill="url(#sclit)"/></mask></defs>
 <rect width="${W}" height="${H}" fill="${C.paper}"/><circle cx="${W-58}" cy="42" r="24" fill="#e6d9c0"/>`;
 /* la ligne des toits de la cathédrale, au loin */
 s+=`<path d="M70 ${TOP}V86h40v-8h8v8h34V74l10-8 10 8v12h30v-6h8v6h46V80h30v${TOP-80}z" fill="#e6dccb"/><path d="M200 66v-8M197 61h6" stroke="#d9ccb4" stroke-width="1.2"/>`;
 s+=`<g transform="translate(${cx(0)} ${TOP+4})">${giralda()}</g>`;
 /* rues pavées */
 s+=`<rect x="0" y="${TOP}" width="${W}" height="${H-TOP}" fill="${C.street}"/>`;
 for(let i=0;i<220;i++){const x=n1(r()*W),y=n1(TOP+r()*(H-TOP));s+=`<path d="M${x} ${y}h${n1(1.6+r()*2.4)}" stroke="${C.cob}" stroke-width=".9" stroke-linecap="round"/>`}
 /* murs : unités (i,j) de la grille fine ; une unité est un mur si elle n'est pas une rue */
 const NX=2*CW+1,NY=2*CH+1,street=(i,j)=>{
  if(i===1&&j===0)return true;                         /* la sortie vers la Giralda */
  if(i===NX-1&&j===NY-2)return true;                   /* l'entrée, côté Murillo */
  if(i<=0||j<=0||i>=NX-1||j>=NY-1)return false;
  if(i%2&&j%2)return true;if(!(i%2)&&!(j%2))return false;
  if(!(i%2)){const x=(i-2)/2,y=(j-1)/2;return !!(o[y][x]&2)}
  const x=(i-1)/2,y=(j-2)/2;return !!(o[y][x]&4)};
 let walls="",roofs="",shades="";
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*U-U/2,y=TOP+j*U-U/2;
  if(street(i,j)){
   if(j>0&&!street(i,j-1))shades+=`<rect x="${x}" y="${y}" width="${U}" height="5" fill="${C.shade}"/>`;
   if(i>0&&!street(i-1,j))shades+=`<rect x="${x}" y="${y}" width="4" height="${U}" fill="${C.shade}"/>`;
   continue}
  const xx=Math.max(0,x),yy=Math.max(TOP,y),ww=Math.min(W,x+U)-xx,hh=Math.min(H,y+U)-yy;
  walls+=`<rect x="${xx}" y="${yy}" width="${ww}" height="${hh}"/>`;
 }
 s+=shades+`<g fill="${C.wall}">${walls}</g>`;
 /* azoteas : quelques toits de tuiles, petits patios, cheminées */
 for(let j=0;j<NY;j+=2)for(let i=0;i<NX;i+=2){if(street(i,j))continue;const x=i*U-U/2,y=TOP+j*U-U/2,k=r();
  if(i===0||j===0||i===NX-1||j===NY-1)continue;
  if(k<.22)roofs+=`<rect x="${x+3}" y="${y+3}" width="${U-6}" height="${U-6}" fill="url(#sctuile)"/>`;
  else if(k<.34)roofs+=`<rect x="${x+6}" y="${y+6}" width="${U-12}" height="${U-12}" fill="${C.sage}" stroke="${C.sage3}" stroke-width=".5"/><circle cx="${x+U/2}" cy="${y+U/2}" r="2.6" fill="${C.olive2}"/>`;
  else if(k<.46)roofs+=`<rect x="${x+U/2-2}" y="${y+U/2-2}" width="4" height="4" fill="${C.shade}"/>`;
 }
 s+=roofs;
 /* bordure du barrio */
 s+=`<rect x=".5" y="${TOP+.5}" width="${W-1}" height="${H-TOP-1}" fill="none" stroke="${C.terra}" stroke-width="1"/>`;
 /* placettes : un oranger dans un coin de la rue */
 marks.plazas.forEach(([x,y])=>{const X=cx(x),Y=cy(y);s+=`<circle cx="${X-6}" cy="${Y-6}" r="6.4" fill="${C.olive2}"/><circle cx="${X-8}" cy="${Y-8}" r="2.6" fill="${C.olive}" opacity=".5"/>`+
  [[-3,-9],[-9,-3],[-4,-3]].map(([a,b])=>`<circle cx="${X+a}" cy="${Y+b}" r="1.1" fill="${C.orange}"/>`).join("")});
 /* plaques d'azulejo au coin des rues */
 marks.names.forEach(([x,y])=>{const X=cx(x),Y=cy(y);s+=`<rect x="${X-5}" y="${Y-U/2-.5}" width="10" height="4.6" fill="url(#scazu)" stroke="#5f7d8c" stroke-width=".4"/>`});
 /* l'entrée : bout de jardin de Murillo */
 s+=`<path d="M${W-3} ${cy(CH-1)-13}v26" stroke="${C.olive2}" stroke-width="4"/>`;
 return s;
}
/* ---------- partie ---------- */
let G=null,raf=0,drag=false;
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const best=()=>store.get("mjSantaBest",null);
const sim=()=>simOffset!=null;
function newGame(){
 const r=rngNew(),o=maze(r),cells=[];for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(!(x===0&&y===0)&&!(x===CW-1&&y===CH-1))cells.push([x,y]);
 cells.sort(()=>r()-.5);
 const names={},plazas=[];
 cells.slice(0,2).forEach((c,i)=>{plazas.push(c);names[c]=PLAZAS[(i+Math.floor(r()*4))%4]});
 [...NAMES].sort(()=>r()-.5).slice(0,8).forEach((n,i)=>{const c=cells[2+i];if(c&&o[c[1]][c[0]]&1)names[c]=n});
 const marks={plazas,names:Object.keys(names).map(k=>k.split(",").map(Number)).filter(c=>!plazas.some(p=>p[0]===c[0]&&p[1]===c[1]))};
 G={o,names,x:CW-1,y:CH-1,path:[[CW-1,CH-1]],seen:new Set([(CW-1)+","+(CH-1)]),back:false,moves:0,t0:0,end:0,svg:scene(o,r,marks)};
}
function thread(){return G.path.map(([x,y],i)=>(i?"L":"M")+cx(x)+" "+cy(y)).join("")+(G.end?`L${cx(0)} ${TOP+4}`:"")}
function drawBoard(){
 const b=box();if(!b||!G)return;
 b.querySelector(".scstage").innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="scscene" role="img" aria-label="Santa Cruz">${G.svg}
  <path d="M${W} ${cy(CH-1)}H${cx(CW-1)}" stroke="${C.red}" stroke-width="1.6" fill="none"/>
  <rect x="0" y="${TOP}" width="${W}" height="${H-TOP}" fill="${C.paper}" opacity=".86" mask="url(#scfog)" class="scfogr"/>
  <path class="scthread" d="${thread()}" stroke="${C.red}" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="scme"><circle r="7.4" fill="${C.wall}" stroke="${C.olive}" stroke-width="1.6"/><circle r="3.4" fill="${C.olive}"/></g>
  <circle cx="${W-8}" cy="${cy(CH-1)}" r="5" fill="${C.red}"/><path d="M${W-12} ${cy(CH-1)-2}q4 3 8 0M${W-12} ${cy(CH-1)+1.6}q4 3 8 0" stroke="#a0423a" stroke-width=".6" fill="none"/>
  <text class="scname" x="${W/2}" y="${TOP+16}"></text></svg>
  <div class="bhud"><span class="btime tabnum">0,0 s</span><span class="scst muted"></span></div>`;
 place(true);
}
function place(instant){
 const b=box();if(!b)return;const me=b.querySelector(".scme"),li=b.querySelector(".sclight"),th=b.querySelector(".scthread");
 const X=cx(G.x),Y=cy(G.y);
 if(me){me.style.transition=instant?"none":"";me.setAttribute("transform",`translate(${X} ${Y})`)}
 if(li){li.setAttribute("cx",X);li.setAttribute("cy",Y)}
 if(th)th.setAttribute("d",thread());
}
let nameT=0;
function showName(n){const el=box()&&box().querySelector(".scname");if(!el)return;el.textContent=n;el.classList.remove("on");void el.getBBox;requestAnimationFrame(()=>el.classList.add("on"));clearTimeout(nameT);nameT=setTimeout(()=>el.classList.remove("on"),1600)}
function can(x,y,d){return !!(G.o[y][x]&BIT[d])}
function step(d){
 if(!G||!G.t0||G.end||!can(G.x,G.y,d))return false;
 G.x+=DX[d];G.y+=DY[d];G.moves++;const k=G.x+","+G.y;
 if(G.seen.has(k))G.back=true;G.seen.add(k);G.path.push([G.x,G.y]);
 const n=G.names[k];if(n)showName(n);
 if(G.x===0&&G.y===0)finish();
 return true;
}
/* chemin le plus court (au plus STEP pas) vers la case visée : suit le doigt même s'il va vite */
function route(tx,ty){
 const prev=new Map([[G.x+","+G.y,null]]);let q=[[G.x,G.y,0]];
 while(q.length){const[x,y,n]=q.shift();if(x===tx&&y===ty){const out=[];let k=x+","+y;while(prev.get(k)){out.unshift(prev.get(k)[1]);k=prev.get(k)[0]}return out}
  if(n>=STEP)continue;
  for(let d=0;d<4;d++)if(can(x,y,d)){const a=x+DX[d],b=y+DY[d],k=a+","+b;if(!prev.has(k)){prev.set(k,[x+","+y,d]);q.push([a,b,n+1])}}}
 return null;
}
function toward(e){
 const svg=box()&&box().querySelector(".scscene");if(!svg||!G||!G.t0||G.end)return;
 const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());
 const tx=Math.floor((p.x-U/2)/(2*U)),ty=Math.floor((p.y-TOP-U/2)/(2*U));
 if(tx<0||ty<0||tx>=CW||ty>=CH||(tx===G.x&&ty===G.y))return;
 const rt=route(tx,ty);if(!rt)return;
 for(const d of rt){step(d);if(G.end)break}
 place();try{navigator.vibrate&&navigator.vibrate(6)}catch(err){}
}
function tick(){if(!G||G.end)return;const b=box();if(!b)return;const el=b.querySelector(".btime");if(el)el.textContent=g.fmt(now()-G.t0);raf=requestAnimationFrame(tick)}
function start(){newGame();const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";drawBoard();G.t0=now();cancelAnimationFrame(raf);tick();
 showName("Jardines de Murillo");b.querySelector(".scstage").scrollIntoView({block:"start",behavior:"smooth"})}
function finish(){
 G.end=now();cancelAnimationFrame(raf);const ms=G.end-G.t0;
 if(!G.back&&window.Badges&&!sim())Badges.earn("hilo");
 try{navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}
 const old=best(),rec=old==null||ms<old;if(rec&&!sim())store.set("mjSantaBest",ms);
 g.lastScore=rec?ms:old;
 const b=box();b.classList.remove("playing");place();
 b.querySelector(".btime").textContent=g.fmt(ms);
 const fr=b.querySelector(".scfogr");if(fr)fr.style.opacity="0";
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(ms)}</p><p class="muted">${esc(t("steps")(G.moves))}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-scplay>${t("again")}</button></div>`;
 if(rec)MJ.submit(g,ms);
}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="scstage"></div><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-scplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 newGame();drawBoard();
};
g.refresh=()=>{const b=box();if(!b||(G&&G.t0&&!G.end))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{if(e.target.closest(`.sub[data-subp="${g.sub}"] [data-scplay]`)){e.preventDefault();start()}});
document.addEventListener("pointerdown",e=>{const s=e.target.closest(`.sub[data-subp="${g.sub}"].playing .scscene`);if(!s)return;e.preventDefault();drag=true;try{s.setPointerCapture(e.pointerId)}catch(err){}toward(e)});
document.addEventListener("pointermove",e=>{if(drag)toward(e)});
["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,()=>{drag=false}));
document.addEventListener("keydown",e=>{const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(d==null||!G||!G.t0||G.end)return;
 const b=box();if(!b||!b.classList.contains("playing")||!b.offsetParent)return;e.preventDefault();if(step(d))place()});

const css=document.createElement("style");css.textContent=`
.scstage{position:relative;margin:0 -4px}
.scscene{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;outline:0;box-shadow:0 0 0 1px var(--line),0 8px 24px rgba(94,80,50,.08)}
.sub.mj.playing .scscene{touch-action:none;cursor:pointer}
.scme{transition:transform .12s ease-out}
.scfogr{transition:opacity .8s}
.scname{font:italic 600 15px var(--display);fill:#6d5e45;text-anchor:middle;paint-order:stroke;stroke:#efe6d6;stroke-width:5px;opacity:0;transition:opacity .3s}
.scname.on{opacity:1}
.scst{font-size:13px}
`;document.head.appendChild(css);
})();

/* =====================================================================
   SEVILLANAS · 12-18 avril 2027
   ¡A compás! Un couple danse une sevillana dans une caseta. Des éventails défilent
   vers le cercle : on touche l'écran quand ils l'atteignent, comme des palmas,
   sur un compás à 3 temps (grand éventail = temps fort). 4 coplas de plus en plus vives,
   chacune finie par un remate puis un silence. Palmas et guitare synthétisées (WebAudio),
   le jeu reste jouable sans le son. Le classement garde le meilleur score.
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="sevillanas");if(!g)return;
const W=360,H=480,LY=428,TX=58,PX=86,FLOOR=352,S=1.28;
const BPM=[100,112,124,138],PERF=.075,GOOD=.15,REM=.05,COUNT=6,BARS=8,AFTER=5,GTR=1.2;
const T={
 fr:{intro:"Esprit Feria : dansez une sevillana dans la caseta ! Touchez l'écran au moment où chaque éventail arrive dans le cercle, comme des palmas, au compás à 3 temps (le grand éventail marque le temps fort). Quatre coplas, de plus en plus vives. Mettez le son si vous pouvez.",
  play:"Bailar",again:"Rejouer",score:"Score",copla:"Copla",sound:"Son",hint:"Touchez l'écran au passage de chaque éventail",
  done:"¡Olé!",rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,pts:n=>`${n} pts`,
  detail:(p,b,m)=>`${p} parfait${p>1?"s":""} · ${b} bien · ${m} raté${m>1?"s":""}`},
 es:{intro:"Ambiente de Feria: ¡baila unas sevillanas en la caseta! Toca la pantalla justo cuando cada abanico llegue al círculo, como si dieras palmas, a compás de 3 tiempos (el abanico grande marca el tiempo fuerte). Cuatro coplas, cada vez más vivas. Si puedes, pon el sonido.",
  play:"Bailar",again:"Otra vez",score:"Puntos",copla:"Copla",sound:"Sonido",hint:"Toca la pantalla cuando pase cada abanico",
  done:"¡Olé!",rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,pts:n=>`${n} ptos`,
  detail:(p,b,m)=>`${p} perfecto${p!==1?"s":""} · ${b} bien · ${m} fallo${m!==1?"s":""}`},
 en:{intro:"Feria spirit: dance a sevillana in the caseta! Tap the screen just as each fan reaches the circle, like clapping palmas, in a 3-beat compás (the big fan marks the strong beat). Four coplas, each livelier than the last. Turn the sound on if you can.",
  play:"Bailar",again:"Play again",score:"Score",copla:"Copla",sound:"Sound",hint:"Tap the screen as each fan goes by",
  done:"¡Olé!",rec:"New record!",notRec:t=>`Your record is still ${t}.`,pts:n=>`${n} pts`,
  detail:(p,b,m)=>`${p} perfect · ${b} good · ${m} missed`}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.fmt=n=>(T[lang]||T.fr).pts(Number(n).toLocaleString({fr:"fr-FR",es:"es-ES",en:"en-GB"}[lang]||"fr-FR"));
const sim=()=>simOffset!=null;
const best=()=>store.get("mjSevBest",null);
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const K={paper:"#efe6d6",wall:"#fbf8f2",shade:"#e6dccb",floor:"#ebe1cd",plank:"#ddd0b8",olive:"#5e6b42",olive2:"#6b7a4b",olive3:"#4c5736",gold:"#b39663",terra:"#c29a6b",terra2:"#a8825a",brown:"#8c7a5e",ink:"#2b2a28",rust:"#a0523a",rust2:"#86432f",red:"#c4553e",red2:"#a0423a",skin:"#d8c3a5"};
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"Georgia,serif";
const DPR=()=>Math.min(3,window.devicePixelRatio||1);
const n1=v=>+v.toFixed(1);
function svgCanvas(svg,vb,w,h,cb){const d=DPR(),cv=document.createElement("canvas");cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.ready=false;
 const im=new Image();im.onload=()=>{cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);cv.ready=true;cb&&cb()};
 im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${cv.width}" height="${cv.height}">${svg}</svg>`);return cv}

/* ---------- la caseta ---------- */
function sceneSvg(){
 let s=`<rect width="${W}" height="${H}" fill="${K.paper}"/><circle cx="${W-44}" cy="118" r="20" fill="#e6d9c0"/>
 <rect x="16" y="30" width="7" height="${FLOOR-30}" fill="${K.shade}"/><rect x="${W-23}" y="30" width="7" height="${FLOOR-30}" fill="${K.shade}"/>
 <defs><clipPath id="svtol"><path d="M0 0H${W}V32${"a10 10 0 0 1-20 0".repeat(W/20)}z"/></clipPath></defs><g clip-path="url(#svtol)">`;
 for(let i=0;i<W/20;i++)s+=`<rect x="${i*20}" y="0" width="20" height="44" fill="${i%2?K.wall:K.olive}"/>`;
 s+=`</g>`;
 const q=(u,a,b,c)=>[(1-u)**2*a[0]+2*(1-u)*u*b[0]+u*u*c[0],(1-u)**2*a[1]+2*(1-u)*u*b[1]+u*u*c[1]];
 [[[20,52],[100,92],[180,60],[K.red,K.wall,K.olive,K.gold]],[[180,60],[260,92],[340,52],[K.olive,K.wall,K.red,K.gold]]].forEach(([a,b,c,cols])=>{
  s+=`<path d="M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}" fill="none" stroke="${K.ink}" stroke-width=".8"/>`;
  cols.forEach((col,k)=>{const[x,y]=q((k+1)/5,a,b,c),st=col===K.red?K.red2:col===K.olive?K.olive3:K.terra;
   s+=`<g transform="translate(${n1(x)} ${n1(y+9)})"><path d="M0-9v3" stroke="${K.ink}" stroke-width=".7"/><circle r="7" fill="${col}"/><path d="M0-7a3.5 7 0 0 0 0 14M0-7a3.5 7 0 0 1 0 14M-7 0h14" fill="none" stroke="${st}" stroke-width=".6"/></g>`})});
 /* le tablao */
 s+=`<rect x="0" y="${FLOOR}" width="${W}" height="${LY-50-FLOOR}" fill="${K.floor}"/><path d="M0 ${FLOOR+.5}h${W}" stroke="${K.terra}"/>
 <g stroke="${K.plank}" stroke-width=".7"><path d="M0 ${FLOOR+12}h${W}"/>`;
 for(let x=40;x<W;x+=80)s+=`<path d="M${x} ${FLOOR}v12M${x+40} ${FLOOR+12}v${LY-62-FLOOR}"/>`;
 s+=`</g><rect x="0" y="${LY-50}" width="${W}" height="${H-LY+50}" fill="${K.wall}"/><path d="M0 ${LY-49.5}h${W}" stroke="${K.terra}"/>`;
 return s;
}
/* ---------- les danseurs (pieds en 0,0 ; la flamenca regarde vers +x, le danseur vers −x) ---------- */
const arm=(s,e,h,col,w)=>{const c=[2*e[0]-(s[0]+h[0])/2,2*e[1]-(s[1]+h[1])/2];return `<path d="M${s[0]} ${s[1]}Q${n1(c[0])} ${n1(c[1])} ${h[0]} ${h[1]}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`};
const WP={
 a:{L:[[-22,-136],[-14,-158]],R:[[24,-106],[34,-120]],f:0,k:0},
 b:{L:[[-22,-142],[-5,-160]],R:[[22,-142],[5,-162]],f:1,k:-6},
 t:{L:[[-26,-104],[-40,-96]],R:[[24,-122],[38,-134]],f:.4,k:8,r:-9},
 f:{L:[[-22,-102],[-11,-90]],R:[[22,-136],[30,-164]],f:1.4,k:-12}};
function woman(p){const P=WP[p],e=P.f*9,k=P.k;
 let s=`<g${P.r?` transform="rotate(${P.r})"`:""}>`;
 s+=`<path d="M-12-82H12C16 -50 ${28+k/2} -24 ${50+e+k} -4C${32+k} 5 ${-30+k} 5 ${-50-e+k} -4C${-28+k/2} -24 -16 -50 -12 -82Z" fill="${K.rust}"/>`;
 s+=`<path d="M${-27-e*.4+k*.5} -30Q${k*.5} -22 ${27+e*.4+k*.5} -30" fill="none" stroke="${K.rust2}" stroke-width="5"/><path d="M${-45-e+k} -7Q${k} 2 ${45+e+k} -7" fill="none" stroke="${K.rust2}" stroke-width="5"/>`;
 s+=`<g fill="${K.wall}">${[[-4,-64],[6,-52],[-10,-44],[2,-38],[-22,-16],[16,-14],[-4,-12],[32,-9],[-36,-9]].map(([x,y])=>`<circle cx="${n1(x+k*(-y/82))}" cy="${y}" r="1.8"/>`).join("")}</g>`;
 s+=`<path d="M-10-120h20l2 40h-24z" fill="${K.rust}"/><path d="M-6-120l6 9 6-9" fill="${K.skin}"/>`;
 s+=arm([-8,-116],...P.L,K.skin,4)+arm([8,-116],...P.R,K.skin,4);
 s+=`<path d="M-12-112l-2-6M10-112l3-5" stroke="${K.rust2}" stroke-width="5" stroke-linecap="round"/>`;
 s+=`<circle cy="-130" r="9" fill="${K.skin}"/><path d="M-9-131c0-10 18-10 18 0-4-4-14-4-18 0z" fill="${K.ink}"/><circle cx="-8" cy="-130" r="4.4" fill="${K.ink}"/><circle cx="-5" cy="-138" r="3.4" fill="${K.red}"/>`;
 s+=`<path d="M-3 0h-6l1-3h5zM5 0h6l-1-3h-5z" fill="${K.ink}"/></g>`;
 return s}
const MP={
 a:{L:[[-25,-128],[-20,-152]],R:[[22,-124],[32,-146]]},
 c:{L:[[-20,-94],[-6,-106]],R:[[16,-92],[-1,-104]]},
 t:{L:[[-24,-100],[-36,-88]],R:[[22,-120],[36,-130]],r:9},
 f:{L:[[-26,-130],[-38,-154]],R:[[16,-92],[7,-84]]}};
function man(p){const P=MP[p];
 let s=`<g${P.r?` transform="rotate(${P.r})"`:""}>`;
 s+=`<path d="M-11-68h22l-2 68h-7l-2-52-2 52h-7z" fill="${K.brown}"/><path d="M-11-74h22v8h-22z" fill="${K.red}"/>`;
 s+=`<path d="M-12-110h24l1 38h-26z" fill="${K.ink}"/><path d="M-5-110l5 14 5-14z" fill="${K.wall}"/>`;
 s+=arm([-10,-106],...P.L,K.ink,5.5)+arm([10,-106],...P.R,K.ink,5.5);
 s+=`<circle cx="${P.L[1][0]}" cy="${P.L[1][1]-2}" r="3" fill="${K.skin}"/><circle cx="${P.R[1][0]}" cy="${P.R[1][1]-2}" r="3" fill="${K.skin}"/>`;
 s+=`<circle cy="-120" r="9" fill="${K.skin}"/><path d="M-17-127.5h34v3h-34z" fill="${K.ink}"/><path d="M-9-127.5v-11h18v11z" fill="${K.ink}"/><path d="M-9-131h18" stroke="${K.rust2}" stroke-width="1.4"/>`;
 s+=`<path d="M-12 0h9v-3h-8zM3 0h9l-1-3h-8z" fill="${K.ink}"/></g>`;
 return s}
const DVB=[-66,-180,132,186];
const cache={};let bg=null;
function sprite(k){return cache[k]||(cache[k]=svgCanvas(k[0]==="w"?woman(k[1]):man(k[1]),DVB.join(" "),DVB[2]*S,DVB[3]*S,()=>{if(G&&!G.on)draw()}))}
function dancer(c,k,x,flip,dy){const im=sprite(k);if(!im.ready)return;c.save();c.translate(x,FLOOR+3+dy);if(flip)c.scale(-1,1);
 c.drawImage(im,DVB[0]*S,DVB[1]*S,DVB[2]*S,DVB[3]*S);c.restore()}

/* ---------- la partie : notes, coplas, son ---------- */
const POOLS=[
 [[0,2,4]],
 [[0,2,4],[0,2,4],[0,2,3,4],[0,1,2,4],[0,2,4,5]],
 [[0,3,4],[0,1,3,4],[0,2,3],[0,3],[1,2,4],[0,2,3,5],[0,2,4]],
 [[0,3,4],[0,1,2,3,4],[0,2,3,5],[0,3,4,5],[0,1,3],[1,2,4,5],[0,3]]];
const F={A:[110,164.8,220,261.6,329.6],G:[98,146.8,196,246.9,293.7],F:[87.3,130.8,174.6,220,261.6],E:[82.4,123.5,164.8,207.7,246.9]};
const PROG=["A","G","F","E","A","G","F","F"];
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}
function build(r){
 const N=[],C=[],A=[];let t0=1;
 BPM.forEach((bpm,ci)=>{const d=60/bpm,c={i:ci,d,start:t0,notes:t0+COUNT*d};
  for(let b=0;b<COUNT;b++)A.push({t:t0+b*d,k:"p",v:b%3?.28:.5},...(b%3?[]:[{t:t0+b*d,k:"s",ch:"E",v:.12}]));
  for(let b=0;b<BARS;b++){const pool=POOLS[ci],pat=b===BARS-1?[0,2,4]:pool[Math.floor(r()*pool.length)];
   pat.forEach(h=>N.push({t:c.notes+(b*3+h/2)*d,big:h===0,c:ci}));
   for(let j=0;j<3;j++)A.push({t:c.notes+(b*3+j)*d,k:"s",ch:PROG[b],v:j?.1:.2,bass:!j})}
  c.remate=c.notes+BARS*3*d;N.push({t:c.remate,big:true,rem:true,c:ci});A.push({t:c.remate,k:"s",ch:"E",v:.26,bass:true,ring:1});
  c.sil=c.remate+GOOD;c.end=c.remate+AFTER*d;t0=c.end;C.push(c)});
 return{N,C,A,fin:t0+.4};
}
let AC=null,NB=null,MS=null;
const muted=()=>!!store.get("mjSevMute",false);
function audio(){if(muted())return null;try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;AC=new A();MS=AC.createGain();MS.gain.value=.8;MS.connect(AC.destination);
  const n=Math.floor(AC.sampleRate*.2),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;NB=b}
 if(AC.state==="suspended")AC.resume();return AC}catch(e){return null}}
function palma(at,v){const s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type="bandpass";f.frequency.value=1700;f.Q.value=1.2;const gn=AC.createGain();
 gn.gain.setValueAtTime(0,at);gn.gain.linearRampToValueAtTime(v,at+.002);gn.gain.exponentialRampToValueAtTime(.001,at+.1);s.connect(f);f.connect(gn);gn.connect(MS);s.start(at);s.stop(at+.12)}
function pluck(at,fq,v,len){const o=AC.createOscillator();o.type="triangle";o.frequency.value=fq;const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(fq*9,at);lp.frequency.exponentialRampToValueAtTime(fq*1.6,at+len);
 const gn=AC.createGain();gn.gain.setValueAtTime(0,at);gn.gain.linearRampToValueAtTime(v,at+.004);gn.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(lp);lp.connect(gn);gn.connect(MS);o.start(at);o.stop(at+len+.05)}
function strum(at,e){const ch=F[e.ch],from=e.bass?0:2;for(let i=from;i<ch.length;i++)pluck(at+(i-from)*.013,ch[i],GTR*e.v*(i?1:1.4),e.ring?1.8:(e.bass?1:.5))}
function aT(tt){const lat=(AC.outputLatency||AC.baseLatency||0);return Math.max(AC.currentTime,G.a0+tt-lat)}
function schedule(){if(!AC||!G.on||muted())return;while(G.ai<G.A.length&&G.A[G.ai].t<G.t+.3){const e=G.A[G.ai++];if(e.t<G.t-.05)continue;const at=aT(e.t);if(e.k==="p")palma(at,e.v);else strum(at,e)}}

let G=null,cv=null,cx=null,raf=0;
const clock=()=>performance.now();
function idle(){G={on:false,end:false,t:0,score:0,combo:0,maxc:0,p:0,b:0,m:0,ni:0,ai:0,rem:[null,null,null,null],broke:false,pops:[],tripW:-9,tripM:-9,...build(rngNew())}}
function copla(tt){return G.C.find(c=>tt>=c.start&&tt<c.end)||null}
function pop(s,col,big){G.pops.push({s,col,t:G.t,big:!!big})}
function trip(){G.tripW=G.t;if(Math.random()<.5)G.tripM=G.t;try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
function grade(n,q,dt){
 const base=(n.rem?300:n.big?150:100)/(q===2?1:2);G.combo++;G.maxc=Math.max(G.maxc,G.combo);
 G.score+=Math.round(base*(1+Math.min(G.combo,30)/30));q===2?G.p++:G.b++;
 if(n.rem){G.rem[n.c]=dt<=REM;pop(q===2?"¡Olé!":"¡Bien!",q===2?K.rust:K.gold,true)}
 else if(G.combo>0&&G.combo%16===0)pop("¡Olé!",K.rust,true);
 else pop(q===2?"¡Eso es!":"Bien",q===2?K.olive:K.gold);
}
function fault(){G.combo=0;G.m++;trip();pop("Fallo",K.red2)}
function hit(){
 if(!G||!G.on)return;const tt=(clock()-G.p0)/1000;
 if(AC&&!muted())palma(AC.currentTime,.42);
 let bn=null,bd=9;for(let i=G.ni;i<G.N.length;i++){const n=G.N[i];if(n.t-tt>GOOD)break;if(n.done)continue;const d=Math.abs(n.t-tt);if(d<=GOOD&&d<bd){bd=d;bn=n}}
 if(bn){bn.done=true;grade(bn,bd<=PERF?2:1,bd);return}
 const c=copla(tt);if(!c)return;
 if(tt>=c.sil){G.broke=true;fault();return}
 if(tt>=c.notes-GOOD)fault();
}
function step(){
 G.t=(clock()-G.p0)/1000;
 while(G.ni<G.N.length&&(G.N[G.ni].done||G.N[G.ni].t<G.t-GOOD)){const n=G.N[G.ni++];if(!n.done){n.done=true;G.combo=0;G.m++;trip();if(n.rem)G.rem[n.c]=false;pop("Fallo",K.red2)}}
 G.pops=G.pops.filter(p=>G.t-p.t<(p.big?1.3:.6));
 schedule();
 const hs=box()&&box().querySelector(".svhud");if(hs){const v=hs.querySelectorAll("b");v[0].textContent=G.score.toLocaleString({fr:"fr-FR",es:"es-ES",en:"en-GB"}[lang]||"fr-FR");const c=copla(G.t);v[1].textContent=(c?c.i+1:4)+" / 4"}
 if(G.t>=G.fin)finish();
}
/* ---------- dessin ---------- */
const ORD=["Primera","Segunda","Tercera","Cuarta"];
function moves(tt){
 /* position, pose et sens des danseurs selon le compás */
 const c=G.on||G.end?copla(tt)||G.C[3]:null;let side=0,pw="wa",pm="ma",cross=0,bounce=0;
 if(c){const d=c.d,bt=(tt-c.start)/d,fr=bt-Math.floor(bt);bounce=Math.sin(Math.PI*Math.min(1,fr*1.4))*3;
  side=0;
  if(tt<c.notes){pw="wa";pm="mc"}
  else if(tt<c.remate){const bar=Math.floor((tt-c.notes)/(3*d)),pb=((tt-c.notes)/(3*d))%1;
   if(bar>=4)side=1-side;
   if(bar===3||bar===7){cross=pb;pw="wb";pm="ma"}else{pw=bar%2?"wb":"wa";pm=bar%2?"mc":"ma"}}
  else{side=0;pw="wf";pm="mf";bounce=0}
  if(G.end&&!G.on){pw="wf";pm="mf";bounce=0}}
 const L=128,R=236,ease=u=>u<.5?2*u*u:1-2*(1-u)*(1-u),u=ease(cross);
 let xw=side?R:L,xm=side?L:R;if(cross){const a=xw,b=xm;xw=a+(b-a)*u;xm=b+(a-b)*u}
 const flip=(side?1:0)^(cross>.5?1:0);
 if(tt-G.tripW<.45)pw="wt";if(tt-G.tripM<.45)pm="mt";
 return{xw,xm,flip,pw,pm,bounce};
}
function fan(c,x,y,r,col,ring){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();c.moveTo(0,r*.45);c.arc(0,r*.45,r*1.3,-Math.PI*.8,-Math.PI*.2);c.closePath();c.fill();
 c.strokeStyle=K.wall;c.lineWidth=.8;c.beginPath();for(const a of[-.68,-.5,-.32]){c.moveTo(0,r*.45);c.lineTo(Math.cos(a*Math.PI)*r*1.25,r*.45+Math.sin(a*Math.PI)*r*1.25)}c.stroke();
 if(ring){c.strokeStyle=K.gold;c.lineWidth=2;c.beginPath();c.arc(0,r*.45,r*1.3,-Math.PI*.8,-Math.PI*.2);c.stroke()}
 c.fillStyle=K.ink;c.beginPath();c.arc(0,r*.45,r*.16,0,7);c.fill();c.restore()}
function draw(){if(!cx||!G)return;const c=cx,disp=cssv("--display"),tt=G.t;
 if(!bg)bg=svgCanvas(sceneSvg(),`0 0 ${W} ${H}`,W,H,()=>{if(G&&!G.on)draw()});
 c.clearRect(0,0,W,H);if(bg.ready)c.drawImage(bg,0,0,W,H);else{c.fillStyle=K.paper;c.fillRect(0,0,W,H)}
 const m=moves(tt);
 c.fillStyle="#e0d3bb";[[m.xw,40],[m.xm,22]].forEach(([x,rx])=>{c.beginPath();c.ellipse(x,FLOOR+4,rx,4,0,0,7);c.fill()});
 /* la flamenca passe devant pendant la pasada */
 dancer(c,m.pm,m.xm,m.flip,-m.bounce);dancer(c,m.pw,m.xw,m.flip,-m.bounce);
 /* la piste du compás */
 const cc=G.on?copla(tt):null;
 c.strokeStyle=K.terra;c.lineWidth=1;c.setLineDash([2,5]);c.beginPath();c.moveTo(TX,LY);c.lineTo(W,LY);c.stroke();c.setLineDash([]);
 if(G.on)G.C.forEach(k=>{for(let b=0;b<BARS*3+1;b++){const bt=k.notes+b*k.d,x=TX+(bt-tt)/k.d*PX;if(x<TX-30||x>W+20)continue;c.strokeStyle=b%3?K.shade:K.terra;c.lineWidth=b%3?1:1.4;c.beginPath();c.moveTo(x,LY+14);c.lineTo(x,LY+(b%3?20:24));c.stroke()}});
 /* la cible, qui bat la mesure */
 let pulse=0,beat=-1;if(cc&&tt<cc.sil){const bt=(tt-cc.start)/cc.d;beat=Math.floor(bt)%3;pulse=Math.max(0,1-(bt%1)*3)}
 c.fillStyle=K.wall;c.strokeStyle=K.ink;c.lineWidth=1.4+pulse*1.6;c.beginPath();c.arc(TX,LY,19+pulse*3,0,7);c.fill();c.stroke();
 c.strokeStyle=K.gold;c.lineWidth=.8;c.beginPath();c.arc(TX,LY,13,0,7);c.stroke();
 c.font=`500 11px ${cssv("--body")}`;c.textAlign="center";["1","2","3"].forEach((s,i)=>{c.fillStyle=i===beat?K.rust:K.terra2;c.globalAlpha=i===beat?1:.55;c.fillText(s,TX-14+i*14,LY+36)});c.globalAlpha=1;
 if(G.on){for(let i=G.ni;i<G.N.length;i++){const n=G.N[i],k=G.C[n.c],x=TX+(n.t-tt)/k.d*PX;if(x>W+30)break;if(n.done||x<TX-30)continue;
   fan(c,x,LY-4,n.rem?14:n.big?12:8,n.rem||n.big?K.rust:K.gold,n.rem)}}
 else if(!G.end){fan(c,TX+PX,LY-4,12,K.rust);fan(c,TX+PX*2,LY-4,8,K.gold);fan(c,TX+PX*3,LY-4,8,K.gold)}
 /* titres et cuenta */
 c.textAlign="center";c.lineWidth=5;c.strokeStyle=K.paper;
 if(cc&&tt<cc.notes){const k=Math.floor((tt-cc.start)/cc.d);c.font=`italic 600 22px ${disp}`;c.strokeText(ORD[cc.i]+" copla",W/2,128);c.fillStyle=K.ink;c.fillText(ORD[cc.i]+" copla",W/2,128);
  if(k>=3){c.font=`600 30px ${disp}`;const s=String(k-2);c.strokeText(s,W/2,164);c.fillStyle=K.rust;c.fillText(s,W/2,164)}}
 G.pops.forEach(p=>{const a=(tt-p.t)/(p.big?1.3:.6);c.globalAlpha=1-a;c.font=`italic 600 ${p.big?30:20}px ${disp}`;const y=p.big?136-a*20:LY-30-a*24,x=p.big?W/2:TX+40;
  c.strokeText(p.s,x,y);c.fillStyle=p.col;c.fillText(p.s,x,y)});c.globalAlpha=1;
 if(!G.on&&!G.end){c.fillStyle="rgba(251,248,242,.94)";c.fillRect(0,H-26,W,26);c.fillStyle=K.ink;c.font=`italic 400 14px ${disp}`;c.fillText(t("hint"),W/2,H-9)}
}
function loop(){raf=0;if(!G||!G.on)return;const b=box();
 if(!b||!b.classList.contains("on")||document.hidden){abort();return}
 step();draw();if(G.on)raf=requestAnimationFrame(loop)}
function start(){idle();G.on=true;const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";
 audio();G.p0=clock();G.a0=AC?AC.currentTime:0;
 cv.scrollIntoView({block:"center",behavior:"smooth"});cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function abort(){cancelAnimationFrame(raf);raf=0;idle();const b=box();if(b)b.classList.remove("playing");draw()}
function finish(){G.on=false;G.end=true;cancelAnimationFrame(raf);raf=0;draw();
 if(G.rem.every(x=>x===true)&&!G.broke&&window.Badges&&!sim())Badges.earn("ole");
 try{navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}
 const sc=G.score,old=best(),rec=old==null||sc>old;if(rec&&!sim())store.set("mjSevBest",sc);g.lastScore=rec?sc:old;
 const b=box();b.classList.remove("playing");
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(sc)}</p><p class="muted">${esc(t("detail")(G.p,G.b,G.m))}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-svplay>${t("again")}</button></div>`;
 if(rec)MJ.submit(g,sc);
}
function sndBtn(){return `<button type="button" class="svsnd" data-svsnd aria-pressed="${!muted()}">${t("sound")}</button>`}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="bhud svhud"><span><small>${t("score")}</small><b class="tabnum">0</b></span><span><small>${t("copla")}</small><b class="tabnum">1 / 4</b></span>${sndBtn()}</div>
  <canvas class="svcv" width="${W}" height="${H}" aria-label="Sevillanas"></canvas><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-svplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 cv=el.querySelector(".svcv");const d=DPR();cv.width=W*d;cv.height=H*d;cx=cv.getContext("2d");cx.setTransform(d,0,0,d,0,0);
 cv.addEventListener("pointerdown",e=>{if(G&&G.on){e.preventDefault();hit()}});
 idle();draw();
};
g.refresh=()=>{const b=box();if(!b||(G&&G.on))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{
 if(e.target.closest(`.sub[data-subp="${g.sub}"] [data-svplay]`)){e.preventDefault();start();return}
 const s=e.target.closest(`.sub[data-subp="${g.sub}"] [data-svsnd]`);if(s){e.preventDefault();const m=!muted();store.set("mjSevMute",m);s.setAttribute("aria-pressed",String(!m));
  if(m){if(MS)MS.gain.value=0}else{if(audio()){MS.gain.value=.8;if(G&&G.on){G.a0=AC.currentTime-G.t;while(G.ai<G.A.length&&G.A[G.ai].t<G.t)G.ai++}}}}});
document.addEventListener("keydown",e=>{if(!G||!G.on||e.repeat)return;if(e.key!==" "&&e.key!=="Enter")return;const b=box();if(!b||!b.offsetParent)return;e.preventDefault();hit()});

const css=document.createElement("style");css.textContent=`
.svhud{padding:0 2px 8px;align-items:flex-end}.svhud span{display:flex;flex-direction:column;gap:4px}
.svhud small{font:500 10.5px/1 var(--caps,var(--body));letter-spacing:.3em;text-transform:uppercase;color:var(--buganvilla)}
.svsnd{font:500 12px/1 var(--body);padding:7px 11px;border:1px solid var(--line);background:transparent;color:var(--ink-soft);border-radius:999px}
.svsnd[aria-pressed="false"]{text-decoration:line-through;opacity:.6}
.svcv{display:block;width:100%;height:auto;aspect-ratio:3/4;user-select:none;-webkit-user-select:none;outline:0;box-shadow:0 0 0 1px var(--line),0 8px 24px rgba(94,80,50,.08)}
.sub.mj.playing .svcv{touch-action:none}
`;document.head.appendChild(css);
})();
/* =====================================================================
   CRUZ DE MAYO · 28 avril - 5 mai 2027
   Énigme : « ¿Quién robó el mantón? ». Le matin du 3 mai, le mantón de la croix
   du patio a disparu. On interroge les voisins (chacun dit deux choses, toujours
   vraies), on relève l'indice laissé sur la croix, puis on accuse : qui, et où
   est caché le mantón. Chaque partie tire une nouvelle affaire, à solution unique.
   Une fausse accusation coûte 30 secondes. Le classement garde le meilleur temps.
   ===================================================================== */
(function(){
const MJ=window.MiniJeux,g=MJ.GAMES.find(x=>x.id==="cruz");if(!g)return;
const W=360,H=330,PEN=30000;
const NAMES=["Doña Remedios","Don Evaristo","Lola","Curro","Rocío","Canelo"];
const CAT=5;
const T={
 fr:{intro:"Le matin du 3 mai, le mantón qui drapait la croix du patio a disparu ! Six suspects : touchez-les pour les interroger (ils disent toujours la vérité, même le coupable), touchez la croix pour relever l'indice, puis accusez : qui l'a pris, et où l'a-t-il caché ? Chaque partie est une nouvelle affaire. Une fausse accusation coûte 30 secondes.",
  play:"Mener l'enquête",again:"Nouvelle affaire",role:["la propriétaire","le sacristain","la fleuriste","le guitariste","la petite voisine","le chat"],
  ask:"Interroger",heard:n=>`Témoins entendus : ${n}`,note:"Carnet",noteEmpty:"Touchez un suspect ou la croix pour commencer.",
  who:"Qui a pris le mantón ?",where:"Où est-il caché ?",accuse:"Accuser",pick:"Choisissez un suspect et une cachette.",
  wrong:"Ce n'est pas ça… +30 s",done:"Affaire résolue",reveal:(c,p)=>`C'était ${c} : le mantón était caché ${p}.`,
  rec:"Nouveau record !",notRec:t=>`Votre record reste ${t}.`,pen:n=>n?`${n} fausse${n>1?"s":""} accusation${n>1?"s":""} : +${n*30} s`:"Aucune fausse accusation",
  tr:["cire","terre","pétales rouges","chaux"],trTag:x=>`Traces : ${x}`,
  clue:["Sur le damas de la croix : une goutte de cire. Le voleur avait de la cire sur les mains.","Sur le damas de la croix : une trace de terre. Le voleur avait de la terre sur lui.","Au pied de la croix : un pétale rouge écrasé. Le voleur avait des pétales sur lui.","Sur le bois de la croix : une trace blanche de chaux. Le voleur avait de la chaux sur lui."],
  pl:["le puits","la fontaine","l'escalier","les pots de fleurs","la terrasse"],
  hid:["dans le puits","au fond de la fontaine","sous l'escalier","derrière les pots de fleurs","sur la terrasse, sous le linge"],
  no:[["J'ai tiré de l'eau du puits ce matin : pas de mantón dedans.","Le couvercle du puits n'a pas bougé de la matinée, j'en suis sûr{e|}."],
   ["J'ai nettoyé la fontaine à l'aube : il n'y avait rien dedans.","J'ai bu à la fontaine il y a un instant, rien au fond."],
   ["J'ai balayé sous l'escalier tout à l'heure : rien.","Je me suis assis{e|} sur les marches de l'escalier toute la matinée, personne n'y a rien caché."],
   ["J'ai arrosé tous les pots de fleurs : rien derrière.","J'ai compté les pots de fleurs pour la fête, il n'y a rien derrière."],
   ["J'ai étendu le linge sur la terrasse : il n'y a rien là-haut.","Je viens de la terrasse, il n'y a que des draps."]],
  ali:[x=>`J'ai vu ${x} à la messe de midi, du début à la fin.`,x=>`${x} m'a aidé{e|} à porter les bancs de la paroisse toute la matinée.`,x=>`${x} était au marché de la Encarnación quand le mantón a disparu.`,x=>`J'ai pris le café avec ${x} pendant toute la matinée.`],
  aliKid:x=>`J'ai joué à la corde avec ${x} toute la matinée.`,
  miau:"Miaou."},
 es:{intro:"¡La mañana del 3 de mayo, el mantón que vestía la cruz del patio ha desaparecido! Seis sospechosos: tócalos para interrogarlos (siempre dicen la verdad, incluso el culpable), toca la cruz para ver el indicio y luego acusa: ¿quién se lo llevó y dónde lo escondió? Cada partida es un caso nuevo. Una acusación falsa cuesta 30 segundos.",
  play:"Investigar",again:"Caso nuevo",role:["la dueña","el sacristán","la florista","el guitarrista","la niña del patio","el gato"],
  ask:"Interrogar",heard:n=>`Testigos escuchados: ${n}`,note:"Cuaderno",noteEmpty:"Toca a un sospechoso o la cruz para empezar.",
  who:"¿Quién se llevó el mantón?",where:"¿Dónde está escondido?",accuse:"Acusar",pick:"Elige un sospechoso y un escondite.",
  wrong:"No es eso… +30 s",done:"Caso resuelto",reveal:(c,p)=>`Fue ${c}: el mantón estaba escondido ${p}.`,
  rec:"¡Nuevo récord!",notRec:t=>`Tu récord sigue siendo ${t}.`,pen:n=>n?`${n} acusaci${n>1?"ones falsas":"ón falsa"}: +${n*30} s`:"Ninguna acusación falsa",
  tr:["cera","tierra","pétalos rojos","cal"],trTag:x=>`Rastros: ${x}`,
  clue:["Sobre el damasco de la cruz: una gota de cera. El ladrón tenía cera en las manos.","Sobre el damasco de la cruz: una mancha de tierra. El ladrón llevaba tierra encima.","Al pie de la cruz: un pétalo rojo aplastado. El ladrón llevaba pétalos encima.","Sobre la madera de la cruz: una mancha blanca de cal. El ladrón llevaba cal encima."],
  pl:["el pozo","la fuente","la escalera","las macetas","la azotea"],
  hid:["en el pozo","en el fondo de la fuente","debajo de la escalera","detrás de las macetas","en la azotea, bajo la ropa tendida"],
  no:[["He sacado agua del pozo esta mañana: ahí dentro no hay ningún mantón.","La tapa del pozo no se ha movido en toda la mañana, estoy segur{a|o}."],
   ["He limpiado la fuente al amanecer: no había nada dentro.","Acabo de beber en la fuente y no hay nada en el fondo."],
   ["He barrido debajo de la escalera hace un rato: nada.","He estado sentad{a|o} en los escalones toda la mañana y nadie ha escondido nada ahí."],
   ["He regado todas las macetas: detrás no hay nada.","He contado las macetas para la fiesta y detrás no hay nada."],
   ["He tendido la ropa en la azotea: allí arriba no hay nada.","Vengo de la azotea y allí solo hay sábanas."]],
  ali:[x=>`Vi a ${x} en la misa de doce, de principio a fin.`,x=>`${x} me ayudó a cargar los bancos de la parroquia toda la mañana.`,x=>`${x} estaba en el mercado de la Encarnación cuando desapareció el mantón.`,x=>`Me tomé el café con ${x} durante toda la mañana.`],
  aliKid:x=>`Estuve jugando a la comba con ${x} toda la mañana.`,
  miau:"Miau."},
 en:{intro:"On the morning of 3 May, the mantón draped over the patio's cross has vanished! Six suspects: tap them to question them (they always tell the truth, even the culprit), tap the cross to find the clue, then accuse: who took it, and where did they hide it? Every game is a new case. A wrong accusation costs 30 seconds.",
  play:"Investigate",again:"New case",role:["the landlady","the sacristan","the florist","the guitarist","the little girl next door","the cat"],
  ask:"Question",heard:n=>`Witnesses heard: ${n}`,note:"Notebook",noteEmpty:"Tap a suspect or the cross to begin.",
  who:"Who took the mantón?",where:"Where is it hidden?",accuse:"Accuse",pick:"Pick a suspect and a hiding place.",
  wrong:"That's not it… +30 s",done:"Case solved",reveal:(c,p)=>`It was ${c}: the mantón was hidden ${p}.`,
  rec:"New record!",notRec:t=>`Your record is still ${t}.`,pen:n=>n?`${n} wrong accusation${n>1?"s":""}: +${n*30} s`:"No wrong accusations",
  tr:["wax","soil","red petals","whitewash"],trTag:x=>`Traces: ${x}`,
  clue:["On the damask of the cross: a drop of wax. The thief had wax on their hands.","On the damask of the cross: a smear of soil. The thief had soil on them.","At the foot of the cross: a crushed red petal. The thief had petals on them.","On the wood of the cross: a white smear of whitewash. The thief had whitewash on them."],
  pl:["the well","the fountain","the staircase","the flowerpots","the roof terrace"],
  hid:["in the well","at the bottom of the fountain","under the staircase","behind the flowerpots","on the roof terrace, under the washing"],
  no:[["I drew water from the well this morning: no mantón in there.","The lid of the well hasn't moved all morning, I'm sure of it."],
   ["I cleaned the fountain at dawn: there was nothing in it.","I just drank from the fountain, nothing at the bottom."],
   ["I swept under the staircase a moment ago: nothing.","I sat on the stairs all morning, nobody hid anything there."],
   ["I watered all the flowerpots: nothing behind them.","I counted the flowerpots for the party, there's nothing behind them."],
   ["I hung the washing on the roof terrace: nothing up there.","I've just come down from the roof terrace, there are only sheets."]],
  ali:[x=>`I saw ${x} at the noon Mass, from start to finish.`,x=>`${x} helped me carry the parish benches all morning.`,x=>`${x} was at the Encarnación market when the mantón disappeared.`,x=>`I had coffee with ${x} all morning long.`],
  aliKid:x=>`I played skipping rope with ${x} all morning.`,
  miau:"Meow."}};
const t=k=>(T[lang]||T.fr)[k]??T.fr[k];
g.lower=true;
g.fmt=ms=>{const s=ms/1000;return s<60?s.toFixed(1).replace(".",lang==="en"?".":",")+" s":Math.floor(s/60)+" min "+String(Math.floor(s%60)).padStart(2,"0")};
const C={paper:"#efe6d6",wall:"#fbf8f2",wall2:"#e6dccb",olive:"#5e6b42",olive2:"#6d7a4e",gold:"#c29a6b",gold2:"#a8814f",ink:"#2b2a28",red:"#c4553e",red2:"#a0423a",cream2:"#d9cdb6",wood:"#b89a72",wood2:"#9a7c55",blue:"#5f7d8c",skin:"#e8c8a4",skin2:"#c99d74",flame:"#e0a54a"};
function rngNew(){return window.Live&&Live.rng?Live.rng((Math.random()*4294967295)>>>0):Math.random}
/* el gato: seuls certains indices lui vont (pas de cire, pas de chaux) */
const CAT_TR=[1,2];

/* ---------- l'affaire : tirée au hasard, solution unique ---------- */
/* un fait = {a:x} (x a un alibi) ou {n:p} (le mantón n'est pas en p) ; tous vrais */
function makeCase(r){
 const ri=n=>Math.floor(r()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 for(let tries=0;tries<200;tries++){
  const cul=ri(6),place=ri(5),k=2+ri(2);
  const tc=cul===CAT?CAT_TR[ri(2)]:ri(4);
  const others=shuf([0,1,2,3,4,5].filter(s=>s!==cul&&(s!==CAT||CAT_TR.includes(tc))));
  const share=others.slice(0,k-1),tr=[];
  for(let s=0;s<6;s++){if(s===cul||share.includes(s)){tr[s]=tc;continue}
   const pool=(s===CAT?CAT_TR:[0,1,2,3]).filter(x=>x!==tc);tr[s]=pool[ri(pool.length)]}
  const need=[...share.map(x=>({a:x})),...[0,1,2,3,4].filter(p=>p!==place).map(p=>({n:p}))];
  /* un trio de témoins humains qui suffit, à lui seul, pour le badge */
  const humans=[0,1,2,3,4],trio=shuf(humans.slice()).slice(0,3),rest=humans.filter(h=>!trio.includes(h));
  const noiseA=s=>[0,1,2,3,4,5].filter(x=>x!==cul&&x!==s&&!share.includes(x)&&tr[x]!==tc);
  const facts={};humans.forEach(h=>facts[h]=[]);
  const slots=shuf(need.slice());let ok=true;
  /* répartir les faits nécessaires dans le trio (2 par témoin, jamais son propre alibi) */
  for(const f of slots){const cand=trio.filter(h=>facts[h].length<2&&f.a!==h);if(!cand.length){ok=false;break}
   cand.sort((a,b)=>facts[a].length-facts[b].length);facts[cand[0]].push(f)}
  if(!ok)continue;
  const fill=h=>{while(facts[h].length<2){const na=noiseA(h);
   const f=(na.length&&r()<.55)?{a:na[ri(na.length)]}:{n:[0,1,2,3,4].filter(p=>p!==place)[ri(4)]};
   if(facts[h].some(x=>x.a===f.a&&x.n===f.n))continue;facts[h].push(f)}};
  trio.forEach(fill);
  /* les deux autres : un fait utile (déjà dit ailleurs) + du bruit */
  rest.forEach(h=>{const u=need.filter(f=>f.a!==h);facts[h].push(u[ri(u.length)]);fill(h)});
  humans.forEach(h=>shuf(facts[h]));
  /* variante de phrase tirée une fois par fait */
  const say={};humans.forEach(h=>say[h]=facts[h].map(f=>({...f,v:ri(f.a!=null?4:2)})));
  return{cul,place,tr,tc,say,trio};
 }
 return null;
}
const FEM=[1,0,1,0,1];
function factText(f,s){const x=f.a!=null?(s===4&&f.v===3?t("aliKid"):t("ali")[f.v])(NAMES[f.a]):t("no")[f.n][f.v];return x.replace(/\{([^|}]*)\|([^}]*)\}/g,(m,a,b)=>FEM[s]?a:b)}

/* ---------- dessins ---------- */
const n1=v=>+v.toFixed(1);
function figure(s,big){
 /* portraits 64×64, même famille de traits que les vignettes */
 const k=big?1:1;let o="";
 const head=(x,y,hair)=>`<circle cx="${x}" cy="${y}" r="8.5" fill="${C.skin}"/>`+hair;
 if(s===0)o=`<path d="M16 64l4-26h24l4 26z" fill="${C.ink}"/><path d="M22 40l10 8 10-8" fill="none" stroke="${C.gold}" stroke-width="1.4"/>`+head(32,26,`<path d="M23 24a9 9 0 0 1 18 0c-3-3-15-3-18 0z" fill="${C.ink}"/><path d="M24 14q8-10 16 0l-2 4h-12z" fill="${C.ink}"/><path d="M22 20q10 12 20 0" fill="none" stroke="${C.ink}" stroke-width="1"/>`)+`<circle cx="32" cy="50" r="2" fill="${C.red}"/>`;
 if(s===1)o=`<path d="M17 64l5-26h20l5 26z" fill="${C.ink}"/><rect x="28" y="37" width="8" height="3" fill="${C.wall}"/><path d="M32 44v14M27 49h10" stroke="${C.gold}" stroke-width="1.4"/>`+head(32,26,`<path d="M24 22a8.5 8.5 0 0 1 16 0" fill="none" stroke="#8a8478" stroke-width="2.4"/><circle cx="28.5" cy="27" r="2.4" fill="none" stroke="${C.ink}" stroke-width=".8"/><circle cx="35.5" cy="27" r="2.4" fill="none" stroke="${C.ink}" stroke-width=".8"/>`);
 if(s===2)o=`<path d="M17 64l5-26h20l5 26z" fill="${C.olive}"/><path d="M23 46h18v18H23z" fill="${C.wall}"/><circle cx="28" cy="52" r="2" fill="${C.red}"/><circle cx="35" cy="56" r="2" fill="${C.red}"/><circle cx="31" cy="60" r="1.6" fill="${C.wall2}"/>`+head(32,26,`<path d="M23 27a9 9 0 0 1 18-2c0-8-18-9-18 2z" fill="#6b4a32"/><circle cx="39" cy="19" r="3" fill="${C.red}"/>`);
 if(s===3)o=`<path d="M18 64l5-26h18l5 26z" fill="${C.blue}"/><ellipse cx="25" cy="54" rx="9" ry="7" fill="${C.wood}" transform="rotate(-30 25 54)"/><circle cx="25" cy="54" r="2.2" fill="${C.ink}"/><path d="M30 50l16-18" stroke="${C.wood2}" stroke-width="2.6"/>`+head(32,26,`<path d="M23 25c0-10 18-10 18 0c-2-4-6-5-9-5s-7 1-9 5z" fill="${C.ink}"/><path d="M26 31q6 3 12 0" fill="none" stroke="#6b4a32" stroke-width="1.6"/>`);
 if(s===4)o=`<path d="M20 64q2-12 4-20h16q2 8 4 20z" fill="${C.red}"/><circle cx="26" cy="54" r="1.6" fill="${C.wall}"/><circle cx="33" cy="58" r="1.6" fill="${C.wall}"/><circle cx="38" cy="50" r="1.6" fill="${C.wall}"/><path d="M20 64q6-5 12 0q6-5 12 0" fill="${C.red2}"/>`+head(32,33,`<path d="M23.6 32a8.5 8.5 0 0 1 16.8 0c0-9-16.8-9-16.8 0z" fill="#6b4a32"/><circle cx="40" cy="27" r="3.4" fill="#6b4a32"/><circle cx="24" cy="27" r="2.2" fill="${C.gold}"/>`);
 if(s===5)o=`<path d="M20 60q0-16 12-18q12 2 12 18z" fill="#c9893f"/><path d="M44 58q10-2 8-14" fill="none" stroke="#c9893f" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="36" r="9" fill="#c9893f"/><path d="M24.5 31l1-8 5 5M39.5 31l-1-8-5 5" fill="#c9893f"/><circle cx="29" cy="36" r="1.3" fill="${C.ink}"/><circle cx="35" cy="36" r="1.3" fill="${C.ink}"/><path d="M30.5 39.5l1.5 1 1.5-1" fill="none" stroke="${C.ink}" stroke-width=".8"/><path d="M26 40h-6M26 41.5l-5 2M38 40h6M38 41.5l5 2" stroke="${C.ink}" stroke-width=".5"/>`;
 return o;
}
function trIcon(x){return [`<path d="M-2 4h4V-1h-4z" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".6"/><path d="M0-1c-2-2.6 0-5 0-6c0 1 2 3.4 0 6z" fill="${C.flame}"/>`,`<path d="M-4 3q4-6 8 0z" fill="#8a6a46"/>`,`<circle cx="-1.6" r="2.2" fill="${C.red}"/><circle cx="1.8" cy="1" r="2" fill="${C.red2}"/>`,`<path d="M-4 2q2-4 4-1t4-1v3h-8z" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".6"/>`][x]}
function scene(G,found){
 /* le patio : terrasse en haut, croix au centre (mantón absent), puits, fontaine, escalier, pots */
 let s=`<rect width="${W}" height="${H}" fill="${C.paper}"/>`;
 /* terrasse + linge */
 s+=`<rect x="0" y="0" width="${W}" height="62" fill="${C.wall2}"/><path d="M0 62H${W}" stroke="${C.gold}" stroke-width="1"/>`;
 for(let x=6;x<W;x+=12)s+=`<path d="M${x} 46v16" stroke="${C.wood2}" stroke-width="1.4"/>`;
 s+=`<path d="M0 46H${W}" stroke="${C.wood2}" stroke-width="1.6"/><path d="M40 14Q120 24 200 14" fill="none" stroke="${C.ink}" stroke-width=".7"/>`;
 [[58,17,22,20,C.wall],[92,20,18,22,"#e9dfcd"],[150,18,24,18,C.wall]].forEach(([x,y,w,h,c])=>{s+=`<path d="M${x} ${y}h${w}v${h}l-${w/2} -3-${w/2} 3z" fill="${c}" stroke="${C.cream2}" stroke-width=".6"/>`});
 s+=`<circle cx="${W-50}" cy="28" r="15" fill="#e6d9c0"/>`;
 /* arches et murs */
 [[34,150],[W-34,150]].forEach(([x,y])=>{s+=`<path d="M${x-26} 262V${y}a26 26 0 0 1 52 0V262" fill="${C.wall2}"/>`});
 /* frise d'azulejos et sol */
 s+=`<rect x="0" y="262" width="${W}" height="16" fill="${C.wall}"/>`;
 for(let x=0;x<W;x+=16)s+=`<path d="M${x+8} 264l6 6-6 6-6-6z" fill="none" stroke="${C.blue}" stroke-width=".9" opacity=".8"/>`;
 s+=`<rect x="0" y="278" width="${W}" height="${H-278}" fill="#e9dfcd"/><path d="M0 278H${W}" stroke="${C.gold}" stroke-width="1"/>`;
 /* escalier (droite) */
 s+=`<path d="M${W-80} 278h80V150h-14v18h-14v18h-14v18h-14v18h-14v18h-10z" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".8"/>`;
 for(let i=0;i<6;i++)s+=`<path d="M${W-80+i*14} ${278-i*18-18}h14" stroke="${C.gold}" stroke-width=".8"/>`;
 /* pots de fleurs (gauche) */
 [[22,252],[46,256],[70,252]].forEach(([x,y],i)=>{s+=`<path d="M${x-9} ${y}h18l-3 18h-12z" fill="${C.wall}" stroke="${C.blue}" stroke-width=".8"/><path d="M${x-8} ${y+6}h16" stroke="${C.blue}" stroke-width="1.6"/>`+
  [[-5,-5,C.red],[0,-9,i%2?C.wall:C.red],[5,-5,C.red]].map(([a,b,c])=>`<path d="M${x} ${y}L${x+a} ${y+b}" stroke="${C.olive}" stroke-width=".9"/><circle cx="${x+a}" cy="${y+b}" r="3.4" fill="${c}"/>`).join("")});
 /* puits (gauche, devant) */
 s+=`<g transform="translate(104 304)"><path d="M-20 -14h40v26h-40z" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".8"/><path d="M-20 -6h40M-20 2h40" stroke="${C.blue}" stroke-width=".8"/><ellipse cy="-14" rx="20" ry="5" fill="${C.ink}" opacity=".75"/><path d="M-16 -14v-28h32v28" fill="none" stroke="${C.ink}" stroke-width="1.6"/><path d="M0 -42v14" stroke="${C.ink}" stroke-width=".7"/><path d="M-3 -28h6l-1 5h-4z" fill="${C.wood2}"/></g>`;
 /* fontaine (devant, centre-droit) */
 s+=`<g transform="translate(232 306)"><ellipse rx="34" ry="9" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".8"/><ellipse cy="-1" rx="28" ry="6" fill="#bcd0d6"/><path d="M-4 -2v-18h8v18" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".8"/><ellipse cy="-20" rx="11" ry="3" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".8"/><path d="M0 -22q-6-8-10 2M0 -22q6-8 10 2" fill="none" stroke="#9bb8c0" stroke-width="1"/></g>`;
 /* la croix d'œillets, sur son autel ; le mantón manque */
 s+=`<rect x="128" y="252" width="104" height="10" fill="${C.olive}"/><rect x="140" y="244" width="80" height="8" fill="${C.olive2}"/>`;
 let fl="";const inside=(x,y)=>(x>=168&&x<=192&&y>=86&&y<=244)||(x>=140&&x<=220&&y>=114&&y<=138);
 for(let y=90;y<244;y+=8)for(let x=142;x<220;x+=8){if(!inside(x,y))continue;const edge=!(inside(x-8,y)&&inside(x+8,y)&&inside(x,y-8)&&inside(x,y+8));
  fl+=`<circle cx="${x+2}" cy="${y+2}" r="4.4" fill="${edge?C.wall:C.red}" stroke="${edge?C.cream2:C.red2}" stroke-width=".6"/>`}
 s+=`<path d="M166 86h32v26h24v32h-24v102h-32V144h-26v-32h26z" fill="${C.wood}"/>`+fl;
 s+=`<path d="M142 140q38 26 76 0" fill="none" stroke="${C.ink}" stroke-width="1" stroke-dasharray="3 3" opacity=".55"/>`;
 [[132,226],[228,226]].forEach(([x,y])=>{s+=`<rect x="${x-3}" y="${y}" width="6" height="18" fill="${C.wall}" stroke="${C.cream2}" stroke-width=".6"/><path d="M${x} ${y}c-3-4 0-8 0-10c0 2 3 6 0 10z" fill="${C.flame}"/>`});
 /* l'indice, sur la croix */
 if(!(G&&G.end))s+=found?`<g transform="translate(206 154)">${trIcon(G.c.tc)}</g><circle cx="206" cy="154" r="9" fill="none" stroke="${C.gold}" stroke-width="1.2"/>`
  :`<g class="mtclue" transform="translate(206 154)"><circle r="9" fill="${C.gold}" opacity=".18"/><path d="M0-7v14M-7 0h14M-4.6-4.6l9.2 9.2M4.6-4.6l-9.2 9.2" stroke="${C.gold}" stroke-width="1.2"/></g>`;
 s+=`<rect class="mtcross" x="136" y="80" width="90" height="170" fill="transparent"/>`;
 /* à la fin : le mantón retrouvé, de nouveau sur la croix */
 if(G&&G.end)s+=`<path d="M142 142q40 26 80 0l-5 14q-35 22-70 0z" fill="${C.olive}"/>`+[...Array(8)].map((_,i)=>`<path d="M${150+i*8.5} ${150+(i>1&&i<6?6:2)}v9" stroke="${C.gold}" stroke-width="1"/>`).join("");
 return s;
}

/* ---------- partie ---------- */
let G=null,raf=0;
const box=()=>document.querySelector(`.sub[data-subp="${g.sub}"]`);
const best=()=>store.get("mjCruzBest",null);
const sim=()=>simOffset!=null;
function newGame(){G={c:makeCase(rngNew()),heard:new Set(),clue:false,log:[],wrong:0,selS:-1,selP:-1,t0:0,end:0}}
function drawScene(){const b=box();if(!b||!G)return;b.querySelector(".mtscene").innerHTML=scene(G,G.clue||!!G.end)}
function drawAll(){
 const b=box();if(!b||!G)return;
 const st=b.querySelector(".mtstage");
 st.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="mtscene" role="img" aria-label="Cruz de Mayo"></svg>
  <div class="bhud"><span class="btime tabnum">0,0 s</span><span class="mtheard muted"></span></div>
  <div class="mtsus">${NAMES.map((n,s)=>`<button type="button" class="mtp" data-s="${s}"><svg viewBox="0 0 64 64">${figure(s)}</svg><b>${n}</b><small>${esc(t("role")[s])}</small><span class="mttr"><svg viewBox="-6 -8 12 14">${trIcon(G.c.tr[s])}</svg>${esc(t("tr")[G.c.tr[s]])}</span></button>`).join("")}</div>
  <div class="card mtnote"><span class="eyebrow">${t("note")}</span><div class="mtlog"></div></div>
  <div class="card mtacc"><p class="mtq">${t("who")}</p><div class="mtch">${NAMES.map((n,s)=>`<button type="button" class="mtc" data-as="${s}">${n}</button>`).join("")}</div>
   <p class="mtq">${t("where")}</p><div class="mtch">${t("pl").map((p,i)=>`<button type="button" class="mtc" data-ap="${i}">${esc(p)}</button>`).join("")}</div>
   <button type="button" class="btn btn-primary mtgo" data-mtacc>${t("accuse")}</button><p class="mtmsg muted"></p></div>`;
 drawScene();paint();
}
function paint(){
 const b=box();if(!b||!G)return;
 const h=b.querySelector(".mtheard");if(h)h.textContent=t("heard")(G.heard.size);
 b.querySelectorAll(".mtp").forEach(el=>el.classList.toggle("on",G.heard.has(+el.dataset.s)));
 b.querySelectorAll("[data-as]").forEach(el=>el.setAttribute("aria-pressed",+el.dataset.as===G.selS));
 b.querySelectorAll("[data-ap]").forEach(el=>el.setAttribute("aria-pressed",+el.dataset.ap===G.selP));
 const lg=b.querySelector(".mtlog");
 if(lg)lg.innerHTML=G.log.length?G.log.map(e=>`<p class="mtl">${e.s==null?`<svg viewBox="-8 -8 16 16" class="mtli">${trIcon(G.c.tc)}</svg>`:`<svg viewBox="0 0 64 64" class="mtli">${figure(e.s)}</svg>`}<span>${e.s==null?"":`<b>${NAMES[e.s]} :</b> `}${esc(e.txt)}</span></p>`).join(""):`<p class="muted">${t("noteEmpty")}</p>`;
}
function hear(s){
 if(!G||!G.t0||G.end||G.heard.has(s))return;
 G.heard.add(s);
 const txt=s===CAT?t("miau"):G.c.say[s].map(f=>factText(f,s)).join(" ");
 G.log.unshift({s,txt});paint();try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
}
function seeClue(){if(!G||!G.t0||G.end||G.clue)return;G.clue=true;G.log.unshift({s:null,txt:t("clue")[G.c.tc]});drawScene();paint()}
function elapsed(){return now()-G.t0}
function tick(){if(!G||G.end)return;const b=box();if(!b)return;const el=b.querySelector(".btime");if(el)el.textContent=g.fmt(elapsed());raf=requestAnimationFrame(tick)}
function accuse(){
 if(!G||!G.t0||G.end)return;const b=box(),m=b.querySelector(".mtmsg");
 if(G.selS<0||G.selP<0){m.textContent=t("pick");return}
 if(G.selS===G.c.cul&&G.selP===G.c.place)return finish();
 G.wrong++;m.textContent=t("wrong");m.classList.remove("shake");void m.offsetWidth;m.classList.add("shake");
 try{navigator.vibrate&&navigator.vibrate([40,30,40])}catch(e){}
}
function start(){newGame();const b=box();b.classList.add("playing","played");b.querySelector(".bres").innerHTML="";drawAll();G.t0=now();cancelAnimationFrame(raf);tick();
 b.querySelector(".mtstage").scrollIntoView({block:"start",behavior:"smooth"})}
function finish(){
 G.end=now();cancelAnimationFrame(raf);const ms=G.end-G.t0+G.wrong*PEN;
 if(!G.wrong&&G.heard.size<=3&&window.Badges&&!sim())Badges.earn("sherlock");
 try{navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}
 const old=best(),rec=old==null||ms<old;if(rec&&!sim())store.set("mjCruzBest",ms);
 g.lastScore=rec?ms:old;
 const b=box();b.classList.remove("playing");drawScene();
 b.querySelector(".btime").textContent=g.fmt(ms);
 b.querySelector(".bres").innerHTML=`<div class="card bdone"><span class="eyebrow">${t("done")}</span><p class="bbig tabnum">${g.fmt(ms)}</p><p>${esc(t("reveal")(NAMES[G.c.cul],t("hid")[G.c.place]))}</p><p class="muted">${esc(t("pen")(G.wrong))}</p>
  <p>${rec?`<b>${t("rec")}</b>`:esc(t("notRec")(g.fmt(old)))}</p>${sim()?`<p class="muted">${MJ.mt("simNote")}</p>`:""}${MJ.nameForm()}
  <button type="button" class="btn btn-primary" data-mtplay>${t("again")}</button></div>`;
 b.querySelector(".bres").scrollIntoView({block:"center",behavior:"smooth"});
 if(rec)MJ.submit(g,ms);
}
g.mount=(el)=>{
 el.innerHTML=`<div class="gban" style="--img:url(${g.img})"><p>${esc(t("intro"))}</p></div>
  <p class="muted bweek">${MJ.mt("week")(MJ.dFmt(g.from),MJ.dFmt(Date.parse(g.to)-3600e3))}</p>
  <div class="mtstage"><svg viewBox="0 0 ${W} ${H}" class="mtscene" role="img" aria-label="Cruz de Mayo">${scene(null,false)}</svg></div><div class="bres"></div>
  <div class="bgo"><button type="button" class="btn btn-primary" data-mtplay>${t("play")}</button>${best()!=null?`<span class="muted">${MJ.mt("best")} : <b class="tabnum">${g.fmt(best())}</b></span>`:""}</div>
  <div class="mjboard"></div>`;
 G=null;
};
g.refresh=()=>{const b=box();if(!b||(G&&G.t0&&!G.end))return;g.mount(b);MJ.paintBoard(g)};
document.addEventListener("click",e=>{
 const sub=e.target.closest(`.sub[data-subp="${g.sub}"]`);if(!sub)return;
 if(e.target.closest("[data-mtplay]")){e.preventDefault();start();return}
 if(!sub.classList.contains("playing"))return;
 const p=e.target.closest(".mtp");if(p){hear(+p.dataset.s);return}
 if(e.target.closest(".mtcross,.mtclue")){seeClue();return}
 const a=e.target.closest("[data-as]");if(a){G.selS=+a.dataset.as;paint();return}
 const q=e.target.closest("[data-ap]");if(q){G.selP=+q.dataset.ap;paint();return}
 if(e.target.closest("[data-mtacc]")){e.preventDefault();accuse()}
});

const css=document.createElement("style");css.textContent=`
.mtstage{position:relative}
.mtscene{display:block;width:calc(100% + 8px);margin:0 -4px;height:auto;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 1px var(--line),0 8px 24px rgba(94,80,50,.08)}
.sub.mj.playing .mtcross{cursor:pointer}
.mtclue{animation:mtpulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mtpulse{50%{opacity:.35}}
.mtsus{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.mtp{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 4px 7px;border:1px solid var(--line);border-radius:14px;background:var(--card,#fbf8f2);font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mtp svg{width:52px;height:52px}
.mtp b{font-size:13px;line-height:1.15;text-align:center}
.mtp small{font-size:11px;color:var(--ink-soft);text-align:center;line-height:1.15}
.mttr{display:flex;align-items:center;gap:3px;margin-top:3px;font-size:11px;color:var(--ink-soft)}
.mttr svg{width:12px;height:14px}
.mtp.on{background:#eef0e2;border-color:#a3ad86}
.mtnote .mtlog{margin-top:8px;max-height:260px;overflow:auto}
.mtl{display:flex;gap:8px;align-items:flex-start;margin:0 0 8px;font-size:14px;line-height:1.35}
.mtli{flex:0 0 26px;width:26px;height:26px;border-radius:50%;background:#efe6d6}
.mtacc{margin-top:12px}
.mtq{margin:0 0 6px;font-weight:600;font-size:14px}
.mtch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.mtch .mtc{padding:6px 10px;border:1px solid var(--line);border-radius:999px;background:transparent;font:inherit;font-size:13px;color:inherit;cursor:pointer}
.mtch .mtc[aria-pressed="true"]{background:#5e6b42;border-color:#5e6b42;color:#fbf8f2}
.mtmsg{min-height:1.3em;margin:8px 0 0;font-size:13.5px}
.mtmsg.shake{animation:mtsh .35s}
@keyframes mtsh{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.sub.mj:not(.playing) .mtsus,.sub.mj:not(.playing) .mtacc,.sub.mj:not(.playing) .mtnote{display:none}
`;document.head.appendChild(css);
})();
