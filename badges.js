/* =====================================================================
   BADGES À COLLECTIONNER · rubrique « Mes badges » de la fenêtre Mon profil
   - gagnés sur le téléphone (av27_bdg { id: heure }), puis rattachés au profil (u/{id}/bdg)
   - podium partagé : bdg/{badge}/{clé} = { n: prénom, t: heure serveur } ; clé = u_<profil> ou d_<appareil>
     les 3 premiers (or, argent, bronze) et le nombre d'invités qui l'ont, visibles en touchant le badge
   - les mariés (appareils passés par #maries-…) gagnent leurs badges mais n'entrent pas au podium
   - aucun badge n'est gagné en mode « aperçu du jour J »
   ===================================================================== */
(function(){
const TZ="Europe/Madrid";
const sevDay=t=>new Intl.DateTimeFormat("en-CA",{timeZone:TZ}).format(new Date(t));
const sevHour=t=>+new Intl.DateTimeFormat("en-GB",{timeZone:TZ,hour:"2-digit",hour12:false}).format(new Date(t))%24;
const at=d=>!d||now()>=Date.parse(d);

/* ---------- icônes dessinées (trait, 24×24) ---------- */
const I={
 gendre:'<path d="M12 12l-7-4v8z"/><path d="M12 12l7-4v8z"/><rect x="10.5" y="10.3" width="3" height="3.4" rx=".8"/>',
 dj:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 5.5a6.5 6.5 0 0 1 6.5 6.5"/><path d="M18.5 3.5l2 2-4 4"/>',
 sherlock:'<circle cx="10" cy="10" r="5.5"/><path d="M14 14l6 6"/><path d="M7.5 9a2.7 2.7 0 0 1 2.5-1.7"/>',
 colomb:'<circle cx="12" cy="12" r="8.5"/><path d="M12 5.5l2 6.5-2 6.5-2-6.5z"/><path d="M5.5 12h2M16.5 12h2"/>',
 giralda:'<path d="M9 21V10h6v11"/><path d="M10 10V6.5h4V10"/><path d="M11 6.5V4.5h2v2"/><path d="M12 4.5V2.5"/><path d="M7 21h10"/><path d="M11 13h2M11 16.5h2"/>',
 erasmus:'<path d="M3.5 5.5h10v6.5h-5l-3 2.5v-2.5h-2z"/><path d="M15.5 9h5v6.5h-2v2.5l-3-2.5h-4.5v-2"/>',
 insomnie:'<path d="M15.5 3.5a7.5 7.5 0 1 0 5 12.5 6.5 6.5 0 0 1-5-12.5z"/><path d="M18 5.5v3M16.5 7h3"/>',
 colle:'<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8.5 14.5l2.3 2.3 4.7-4.6"/>',
 speedy:'<circle cx="13" cy="13.5" r="7"/><path d="M13 13.5V9.5M11 3.5h4M13 3.5v3"/><path d="M2.5 11h3M2 14h3.5M2.5 17h3"/>',
 indiana:'<path d="M3 16.5c3 1.5 15 1.5 18 0"/><path d="M6 16c.3-4 1-8 3-9s3 .8 3 .8 1-1.8 3-.8 2.7 5 3 9"/><path d="M6.6 13.5c3.5 1 7.3 1 10.8 0"/>',
 plume:'<path d="M20 3.5C11 5 6.5 11 5 20"/><path d="M20 3.5c-.5 6-4 11-11 12.5"/><path d="M9.5 11.5l4 1M7.5 15.5l3.5.5"/>',
 dernier:'<path d="M6 4h12l-6 7.5z"/><path d="M12 11.5V19M8.5 20h7"/><path d="M14.5 6.5l3-4"/><circle cx="18" cy="2.5" r="1"/>',
 pista:'<path d="M12 2.5c3.6 0 6 2.6 6 6.2 0 3.7-2.6 6.4-6 6.4s-6-2.7-6-6.4c0-3.6 2.4-6.2 6-6.2z"/><path d="M10.8 15l-.3 2.5h3l-.3-2.5"/><rect x="10.5" y="17.5" width="3" height="4" rx="1"/><circle cx="18.6" cy="17.6" r="2.2"/><path d="M9.8 6.5h.01M12 6.5h.01M14.2 6.5h.01M9.8 9h.01M12 9h.01M14.2 9h.01M11 11.5h.01M13 11.5h.01" stroke-width="2"/>',
 campeon:'<path d="M7.5 3.5h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5h-3a3 3 0 0 0 3 4M16.5 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v4"/><path d="M9.5 17h5v3.5h-5z"/><path d="M8 20.5h8"/>',
 nordistos:'<path d="M3 4.5c.5 3 2.5 5 5.2 5M21 4.5c-.5 3-2.5 5-5.2 5"/><path d="M8 9.5c0-1.2 1.6-2 4-2s4 .8 4 2l-.8 7.3c-.3 2.4-1.6 3.7-3.2 3.7s-2.9-1.3-3.2-3.7z"/><circle cx="10.3" cy="12.2" r=".55"/><circle cx="13.7" cy="12.2" r=".55"/><path d="M10.8 17.3h2.4"/>',
 invicto:'<path d="M12 2.5l7.5 3v6c0 4.5-3.2 8-7.5 10-4.3-2-7.5-5.5-7.5-10v-6z"/><path d="M12 7.8l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z"/>'
};
const ico=(k,cls)=>`<svg class="${cls||""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]||(window.MG_ICONS&&MG_ICONS[k])||""}</svg>`;

/* ---------- textes ---------- */
const BT={
 fr:{title:"Mes badges",n:(a,b)=>`${a} sur ${b}`,tapHint:"Touchez un badge pour voir le podium.",locked:"À découvrir",closed:"Plus disponible",earned:d=>`Gagné le ${d}`,
  have:n=>n===0?"Personne ne l'a encore : la première place est libre.":n===1?"1 invité l'a.":`${n} invités l'ont.`,guest:"Un invité",you:"vous",
  newK:"Nouveau badge",reg:"Créez votre profil (e-mail + code, en haut à droite) pour garder vos badges sur tous vos appareils.",loading:"Chargement du podium…",offline:"Podium indisponible hors connexion.",close:"Fermer",prog:(a,b)=>`Où vous en êtes : ${a}/${b}`,
  keep:"Vos badges sont gardés sur ce téléphone. Connectez-vous pour les retrouver partout et entrer au podium avec votre prénom.",maries:"Vous êtes les mariés : vos badges ne comptent pas pour le podium."},
 es:{title:"Mis insignias",n:(a,b)=>`${a} de ${b}`,tapHint:"Toca una insignia para ver el podio.",locked:"Por descubrir",closed:"Ya no disponible",earned:d=>`Conseguida el ${d}`,
  have:n=>n===0?"Nadie la tiene todavía: el primer puesto está libre.":n===1?"La tiene 1 invitado.":`La tienen ${n} invitados.`,guest:"Un invitado",you:"tú",
  newK:"Nueva insignia",reg:"Crea tu perfil (e-mail + código, arriba a la derecha) para conservar tus insignias en todos tus dispositivos.",loading:"Cargando el podio…",offline:"Podio no disponible sin conexión.",close:"Cerrar",prog:(a,b)=>`Llevas: ${a}/${b}`,
  keep:"Tus insignias se guardan en este teléfono. Conéctate para tenerlas en todas partes y entrar en el podio con tu nombre.",maries:"Sois los novios: vuestras insignias no cuentan para el podio."},
 en:{title:"My badges",n:(a,b)=>`${a} of ${b}`,tapHint:"Tap a badge to see the podium.",locked:"To discover",closed:"No longer available",earned:d=>`Earned on ${d}`,
  have:n=>n===0?"Nobody has it yet: first place is up for grabs.":n===1?"1 guest has it.":`${n} guests have it.`,guest:"A guest",you:"you",
  newK:"New badge",reg:"Create your profile (email + code, top right) to keep your badges on all your devices.",loading:"Loading the podium…",offline:"Podium unavailable offline.",close:"Close",prog:(a,b)=>`Your progress: ${a}/${b}`,
  keep:"Your badges are kept on this phone. Sign in to find them everywhere and join the podium with your first name.",maries:"You're the couple: your badges don't count for the podium."}};
const t=k=>(BT[lang]||BT.fr)[k]??BT.fr[k];
const L3=(fr,es,en)=>({fr,es,en});

/* ---------- état local ---------- */
const S={
 visited:new Set(store.get("bVisit",[])), phr:new Set(store.get("bPhr",[])), langs:new Set(store.get("bLangs",[])), days:new Set(store.get("bDays",[]))};
const save=()=>{store.set("bVisit",[...S.visited]);store.set("bPhr",[...S.phr]);store.set("bLangs",[...S.langs]);store.set("bDays",[...S.days])};
const VIEWS=["accueil","programme","pratique","jeux","rsvp"],SUBS=["playlist","course","piste","carte","capsule"];
const eggs=()=>{const E=(window.Extras&&Extras.EGGS)||[];const f=new Set(store.get("eggs",[]));return[E.filter(e=>f.has(e)).length,E.length||7]};
const plSong=()=>!!((window.PL&&PL.mySong&&PL.mySong())||(typeof submitted!=="undefined"&&submitted&&submitted.song));
const hearts=()=>window.PL&&PL.heartsUsed?PL.heartsUsed():0;
const hasStay=()=>{try{return!!stayDone()}catch(e){return false}};
const hasRsvp=()=>{try{return!!submitted}catch(e){return false}};
const huntN=()=>Object.keys(store.get("hunt",{})||{}).length;
/* badges du jeu caché (même domaine) : pista.bdg = { id: heure }, écrit par le jeu */
const pistaB=()=>{try{return JSON.parse(localStorage.getItem("pista.bdg"))||{}}catch(e){return{}}};

/* ---------- la liste validée ---------- */
const BADGES=[
 {id:"gendre",ico:"gendre",name:L3("Le Gendre idéal","El Yerno ideal","The Perfect Son-in-Law"),
  how:L3("Répondre au RSVP, créer son profil, indiquer son hébergement et proposer sa chanson.","Responder al RSVP, crear tu perfil, indicar tu alojamiento y proponer tu canción.","Reply to the RSVP, create your profile, tell us where you're staying and suggest your song."),
  prog:()=>[[hasRsvp(),!!(window.Profile&&Profile.id),hasStay(),plSong()].filter(Boolean).length,4]},
 {id:"dj",ico:"dj",name:L3("DJ Sevillano","DJ Sevillano","DJ Sevillano"),
  how:L3("Proposer sa chanson et donner ses 5 cœurs dans la playlist.","Proponer tu canción y repartir tus 5 corazones en la playlist.","Suggest your song and give out all 5 hearts in the playlist."),
  prog:()=>[(plSong()?1:0)+Math.min(5,hearts()),6]},
 {id:"sherlock",ico:"sherlock",name:L3("Sherlock Holmes","Sherlock Holmes","Sherlock Holmes"),
  how:L3("Trouver tous les secrets cachés du site.","Encontrar todos los secretos escondidos de la web.","Find every secret hidden in the site."),prog:eggs},
 {id:"colomb",ico:"colomb",name:L3("Christophe Colomb","Cristóbal Colón","Christopher Columbus"),
  how:L3("Explorer tous les onglets et tous les jeux.","Explorar todas las pestañas y todos los juegos.","Explore every tab and every game."),
  prog:()=>[VIEWS.filter(v=>S.visited.has(v)).length+SUBS.filter(s=>S.visited.has("jeux/"+s)).length,VIEWS.length+SUBS.length]},
 {id:"giralda",ico:"giralda",name:L3("Más sevillano que la Giralda","Más sevillano que la Giralda","Más sevillano que la Giralda"),
  how:L3("Écouter tous les mots du petit lexique de survie.","Escuchar todas las frases del pequeño léxico.","Listen to every phrase of the survival phrasebook."),
  prog:()=>[PHRASES.filter((p,i)=>S.phr.has(i)).length,PHRASES.length]},
 {id:"erasmus",ico:"erasmus",name:L3("Erasmus","Erasmus","Erasmus"),
  how:L3("Lire le site dans les trois langues.","Leer la web en los tres idiomas.","Read the site in all three languages."),prog:()=>[["fr","es","en"].filter(l=>S.langs.has(l)).length,3]},
 {id:"insomnie",ico:"insomnie",name:L3("Insomniaque de Triana","Insomne de Triana","Triana Night Owl"),
  how:L3("Passer sur le site entre 1 h et 5 h du matin, heure de Séville.","Entrar en la web entre la 1 y las 5 de la mañana, hora de Sevilla.","Visit the site between 1 and 5 a.m., Seville time.")},
 {id:"colle",ico:"colle",name:L3("Le Pot de colle","La Lapa","Stuck Like Glue"),
  how:L3("Revenir sur le site 10 jours différents.","Volver a la web 10 días distintos.","Come back to the site on 10 different days."),prog:()=>[Math.min(10,S.days.size),10]},
 /* plus tard : visibles quand le jeu ouvre */
 {id:"speedy",ico:"speedy",from:()=>CONFIG.RUN_AT,name:L3("Speedy González","Speedy González","Speedy González"),
  how:L3("Entrer dans le top 10 de la Carrera.","Entrar en el top 10 de la Carrera.","Make the Carrera top 10.")},
 {id:"indiana",ico:"indiana",from:()=>CONFIG.HUNT_FROM,name:L3("Indiana Jones","Indiana Jones","Indiana Jones"),
  how:L3("Photographier les 8 lieux du jeu de piste.","Fotografiar los 8 lugares del juego de pistas.","Photograph all 8 spots of the photo trail."),prog:()=>[Math.min(8,huntN()),8]},
 {id:"plume",ico:"plume",from:()=>CONFIG.SOUVENIRS_AT,name:L3("La Plume d'or","La Pluma de oro","The Golden Quill"),
  how:L3("Glisser un message dans la capsule.","Dejar un mensaje en la cápsula.","Leave a message in the time capsule.")},
 {id:"dernier",ico:"dernier",from:()=>"2027-05-07T18:00:00+02:00",name:L3("Le Dernier debout","El Último en pie","Last One Standing"),
  how:L3("Avoir le site ouvert après 3 h, le soir du mariage.","Tener la web abierta después de las 3, la noche de la boda.","Have the site open after 3 a.m. on the wedding night.")},
 /* badges cachés : invisibles et hors du total tant qu'ils ne sont pas gagnés ; le texte ne dit jamais comment les obtenir */
 {id:"pista",ico:"pista",secret:true,name:L3("La Pista secreta","La Pista secreta","The Secret Court"),
  how:L3("Vous avez trouvé la porte.","Has encontrado la puerta.","You found the door.")},
 {id:"campeon",ico:"campeon",secret:true,game:true,name:L3("Campeón de la Feria","Campeón de la Feria","Feria Champion"),
  how:L3("Les farolillos brillent pour vous.","Los farolillos brillan por ti.","The farolillos shine for you.")},
 {id:"nordistos",ico:"nordistos",secret:true,game:true,name:L3("El Matanordistos","El Matanordistos","El Matanordistos"),
  how:L3("Le Nord a perdu le nord.","El Norte ha perdido el norte.","The North lost its way.")},
 {id:"invicto",ico:"invicto",secret:true,game:true,name:L3("Invicto","Invicto","Invicto"),
  how:L3("Pas une égratignure.","Ni un rasguño.","Not a scratch.")}
];
/* mini-jeux temporaires : minijeux.js ajoute ses badges ici */
window.BADGES_LIST=BADGES;
const byId=id=>BADGES.find(b=>b.id===id);
const visible=b=>has(b.id)||(!b.secret&&(!b.from||at(b.from())));
/* badge de mini-jeu dont la semaine est finie, pas gagné : affiché barré, hors du total */
const closed=b=>!has(b.id)&&!!b.until&&at(b.until());

/* ---------- gagnés ---------- */
let mine=store.get("bdg",null);const firstRun=mine==null;mine=mine||{};
let unseenB=new Set(store.get("bdgNew",[]));
const has=id=>!!mine[id];
const sim=()=>simOffset!=null;
const isAdmin=()=>store.get("admin",false)===true;
const first=s=>String(s||"").trim().split(/\s+/)[0].slice(0,20);
const myName=()=>first((window.Profile&&Profile.name)||(typeof knownName==="function"?knownName():""));
const myKey=()=>(window.Profile&&Profile.id)?"u_"+Profile.id:"d_"+(window.Live?Live.dev:did);

async function onDb(fn){if(!window.Live)throw new Error("live");try{await Live.hold();return await fn(Live.db)}finally{Live.release()}}
async function podiumWrite(id,tm){if(isAdmin())return;const k=myKey(),n=myName();
 try{await onDb(db=>db.tx("bdg/"+id+"/"+k,cur=>cur?(cur.n||!n?undefined:{...cur,n}):{n:n||null,t:db.now()}))}catch(e){}}

function earn(id,quiet){
 if(has(id)||sim()||!byId(id))return false;
 mine[id]=Date.now();store.set("bdg",mine);
 unseenB.add(id);store.set("bdgNew",[...unseenB]);
 if(window.Profile&&Profile.id)Profile.update({bdg:{...((Profile.data&&Profile.data.bdg)||{}),...mine}});
 podiumWrite(id);
 if(!quiet)card(id);
 dot();
 return true;
}

/* ---------- conditions ---------- */
function check(){
 if(sim())return;
 const q=firstRun&&!check.done;  /* premier passage : on range sans fanfare ce qui était déjà acquis */
 const n=now();
 const d=sevDay(n);if(!S.days.has(d)){S.days.add(d);save()}
 if(!S.langs.has(lang)){S.langs.add(lang);save()}
 BADGES.forEach(b=>{if(has(b.id)||(!b.secret&&!visible(b)))return;let ok=false;
  if(b.game)ok=!!pistaB()[b.id];
  if(b.prog){const[a,m]=b.prog();ok=a>=m}
  if(b.id==="insomnie"){const hh=sevHour(n);ok=hh>=1&&hh<5}
  if(b.id==="plume")ok=!!store.get("capSent",false);
  if(b.id==="dernier")ok=n>=Date.parse("2027-05-08T03:00:00+02:00")&&n<Date.parse("2027-05-08T09:00:00+02:00");
  if(b.id==="speedy")ok=!!check.speedy;
  if(ok)earn(b.id,q)});
 check.done=true;
}

/* ---------- suivis ---------- */
const curView=()=>{const v=document.querySelector(".view.on");return v?v.id:""};
function noteNav(){const v=curView();if(!v)return;S.visited.add(v);if(v==="jeux"){const s=document.querySelector(".sub.on");if(s)S.visited.add("jeux/"+s.dataset.subp)}save();check()}
if(typeof go==="function"){const g0=window.go;window.go=function(){const r=g0.apply(this,arguments);setTimeout(noteNav,40);return r}}
if(typeof showSub==="function"){const s0=window.showSub;window.showSub=function(){const r=s0.apply(this,arguments);setTimeout(noteNav,40);return r}}
document.addEventListener("click",e=>{
 const p=e.target.closest("#phrases [data-say]");if(p){S.phr.add(+p.dataset.say);save();setTimeout(check,200)}
 if(e.target.closest("[data-lang]"))setTimeout(check,80);
 if(e.target.closest("[data-vote],#plBtn,#songs"))setTimeout(check,1500);
});
document.addEventListener("submit",()=>setTimeout(check,2500),true);
setInterval(check,20000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});

/* ---------- rattachement au profil ---------- */
async function syncProfile(){
 if(!(window.Profile&&Profile.id))return;
 const pd=(Profile.data&&Profile.data.bdg)||{};let changed=false;
 for(const k in pd)if(!mine[k]&&byId(k)){mine[k]=pd[k];changed=true}
 store.set("bdg",mine);
 const missing=Object.keys(mine).some(k=>!pd[k]);if(missing)Profile.update({bdg:{...pd,...mine}});
 /* le podium passe de l'appareil au profil, en gardant l'heure d'arrivée */
 if(isAdmin())return;
 const dk="d_"+(window.Live?Live.dev:did),uk="u_"+Profile.id,n=myName();
 try{await onDb(async db=>{for(const id in mine){const o=await db.get("bdg/"+id+"/"+dk);
   await db.tx("bdg/"+id+"/"+uk,cur=>{if(cur&&!o){return cur.n||!n?undefined:{...cur,n}}const tt=Math.min(cur&&cur.t||Infinity,o&&o.t||Infinity);return{n:n||(cur&&cur.n)||(o&&o.n)||null,t:isFinite(tt)?tt:db.now()}});
   if(o)await db.remove("bdg/"+id+"/"+dk)}})}catch(e){}
 if(changed)dot();
}
if(window.Profile){Profile.on(()=>{syncProfile();dot()});}

/* ---------- affichage ---------- */
const dayFmt=ts=>new Intl.DateTimeFormat({fr:"fr-FR",es:"es-ES",en:"en-GB"}[lang]||"fr-FR",{timeZone:TZ,day:"numeric",month:"long"}).format(new Date(ts));
function medal(b,big){const got=has(b.id);
 return `<span class="bmed${got?" got":""}${big?" big":""}">${got?ico(b.ico):`<i>?</i>`}</span>`}
let pod=null;
function html(){
 const list=BADGES.filter(visible),n=list.filter(b=>has(b.id)).length,tot=list.filter(b=>!closed(b)).length;
 return `<div class="bbox"><div class="bhead"><span class="eyebrow">${t("title")}</span><span class="bcount tabnum">${t("n")(n,tot)}</span></div>
  <div class="bgrid">${list.map(b=>`<button type="button" class="bitem${unseenB.has(b.id)?" fresh":""}${closed(b)?" closed":""}" data-bdg="${b.id}">${medal(b)}<span class="bname">${esc(pick(b.name))}</span>${podRank(b.id)}</button>`).join("")}</div>
  <p class="bhint">${isAdmin()?t("maries"):(window.Profile&&Profile.id)?t("tapHint"):t("keep")}</p>${window.Extras&&Extras.secretsHtml?Extras.secretsHtml():""}</div>`;
}
function podRank(id){if(!pod||!pod[id])return"";const r=sorted(pod[id]).findIndex(x=>x.k===myKey());return r>=0&&r<3?`<span class="brank r${r+1}">${r+1}</span>`:""}
const sorted=o=>Object.entries(o||{}).filter(([k,v])=>v&&v.t).map(([k,v])=>({k,n:v.n,t:v.t})).sort((a,b)=>a.t-b.t);
async function loadPod(){try{pod=await onDb(db=>db.get("bdg"))||{}}catch(e){pod=pod||null}return pod}

function detail(id){
 const b=byId(id);if(!b)return;
 const old=document.querySelector(".bsheet");if(old)old.remove();
 const el=document.createElement("div");el.className="bsheet";el.setAttribute("role","dialog");
 const draw=()=>{
  const got=has(id),list=pod?sorted(pod[id]):null;
  let p="";
  if(list){p=`<ol class="bpod">${[0,1,2].map(i=>{const x=list[i];return`<li class="r${i+1}${x&&x.k===myKey()?" me":""}"><span class="brank r${i+1}">${i+1}</span><b>${x?esc(x.n||t("guest")):"—"}</b>${x&&x.k===myKey()?`<small>${t("you")}</small>`:""}</li>`}).join("")}</ol><p class="bhave">${t("have")(list.length)}</p>`}
  else p=`<p class="bhave">${pod===null&&loadPod.tried?t("offline"):t("loading")}</p>`;
  el.innerHTML=`<div class="bcard"><button type="button" class="px" aria-label="${t("close")}">×</button>${medal(b,true)}
   <h3${closed(b)?' class="bstrike"':""}>${esc(pick(b.name))}</h3>${got?`<p class="bhow">${esc(pick(b.how))}</p><p class="bwhen">${t("earned")(dayFmt(mine[id]))}</p>`:`<p class="blocked">${closed(b)?t("closed"):t("locked")}</p>`}${p}</div>`;
 };
 draw();document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("on"));
 el.addEventListener("click",e=>{if(e.target===el||e.target.closest(".px")){el.classList.remove("on");setTimeout(()=>el.remove(),300)}});
 loadPod.tried=true;loadPod().then(()=>{if(el.isConnected)draw()});
 if(unseenB.delete(id)){store.set("bdgNew",[...unseenB]);dot()}
}

/* carte « nouveau badge » (même allure que les secrets) */
const cardQ=[];   /* plusieurs badges d'un coup (fin du tournoi) : les cartes défilent l'une après l'autre */
function card(id){const b=byId(id);
 if(document.querySelector(".bnewcard")){cardQ.push(id);return}
 const old=document.querySelector(".eggcard");if(old)old.remove();
 const el=document.createElement("div");el.className="eggcard bnewcard";el.setAttribute("role","status");
 el.innerHTML=`<div class="eg-spark">${Array.from({length:12},(_,i)=>`<i style="--a:${i*30}deg"></i>`).join("")}</div>${medal(b)}
  <div class="eg-txt"><small>${t("newK")}</small><b>${esc(pick(b.name))}</b>${b.how?`<span class="eg-how">${esc(pick(b.how))}</span>`:""}${noProfile()?`<span class="eg-reg">${esc(t("reg"))}</span>`:""}</div>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("on"));try{navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}
 let shut=false;const close=()=>{if(shut)return;shut=true;el.classList.remove("on");setTimeout(()=>{el.remove();const n=cardQ.shift();if(n)card(n)},500)};
 el.addEventListener("click",()=>{close();if(document.getElementById("pistaOv"))return;if(window.Profile)Profile.open();setTimeout(()=>detail(id),350)});setTimeout(close,(b.how?7000:4200)+(noProfile()?2500:0));
}
function noProfile(){return !!(window.Profile&&window.Live&&!Profile.id)}
const egCss=document.createElement("style");egCss.textContent=`.bitem:not(:has(.got)) .bname{opacity:1;color:var(--ink);font-style:normal}.bitem.closed:not(:has(.got)) .bname{color:var(--ink-soft)}.eg-how{font:400 13.5px/1.35 var(--body);color:#4a3f2a}.eg-reg{font:500 12.5px/1.35 var(--body);color:#8a6a1f;margin-top:3px}`;document.head.appendChild(egCss);

/* petit point sur l'icône du profil */
function dot(){const b=document.querySelector(".hero .topbar .pbtn");if(b)b.classList.toggle("bnew",unseenB.size>0);
 const box=document.querySelector(".psheet .bbox");if(box){box.outerHTML=html()}}

/* la fenêtre du profil ouverte : on charge le podium pour les rangs, on éteint le point */
new MutationObserver(()=>{const s=document.querySelector(".psheet .pcard");if(s&&!s.querySelector(".bbox")){s.insertAdjacentHTML("beforeend",html());
  loadPod().then(()=>{const bx=document.querySelector(".psheet .bbox");if(bx)bx.outerHTML=html()})}})
 .observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{const b=e.target.closest(".psheet [data-bdg]");if(b){e.stopPropagation();detail(b.dataset.bdg)}},true);

const r0=window.Profile&&Profile.refresh;if(r0)Profile.refresh=function(){r0.apply(this,arguments);dot()};

/* ---------- la porte : appui long (3 s) sur le « & » du titre → le jeu, par-dessus le site ---------- */
const AMP=".hero h1 .amp";
let dT=null,dS=null,dX=0,dY=0;
function doorStop(){clearTimeout(dT);clearTimeout(dS);dT=dS=null;const a=document.querySelector(AMP+".hold");if(a)a.classList.remove("hold")}
document.addEventListener("pointerdown",e=>{const a=e.target.closest(AMP);if(!a)return;doorStop();dX=e.clientX;dY=e.clientY;
 dS=setTimeout(()=>{if(!a.querySelector(".dring"))a.insertAdjacentHTML("beforeend",'<svg class="dring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/></svg>');a.offsetWidth;a.classList.add("hold")},800);
 dT=setTimeout(()=>{doorStop();try{navigator.vibrate&&navigator.vibrate([30,60,120])}catch(_){}openPista()},3000)});
document.addEventListener("pointermove",e=>{if(dT&&Math.hypot(e.clientX-dX,e.clientY-dY)>14)doorStop()});
["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,()=>{if(dT)doorStop()}));
document.addEventListener("contextmenu",e=>{if(e.target.closest(AMP))e.preventDefault()});
function openPista(){
 if(document.getElementById("pistaOv"))return;
 const o=document.createElement("div");o.id="pistaOv";
 o.innerHTML=`<iframe src="${new URL("../pista/",location.href).href}" title="Padel en Sevilla" allow="autoplay; fullscreen"></iframe><button type="button" class="pista-x" aria-label="${t("close")}">×</button>`;
 document.body.appendChild(o);document.documentElement.classList.add("pista-on");requestAnimationFrame(()=>o.classList.add("on"));
 o.querySelector(".pista-x").addEventListener("click",closePista);
 setTimeout(()=>earn("pista"),900);
}
function closePista(){const o=document.getElementById("pistaOv");if(!o)return;o.classList.remove("on");document.documentElement.classList.remove("pista-on");setTimeout(()=>o.remove(),350);check()}
addEventListener("message",e=>{if(e.origin===location.origin&&e.data&&e.data.pista==="bdg")check()});
const doorCss=document.createElement("style");doorCss.textContent=`.hero h1{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
${AMP}{position:relative;display:inline-block;transition:color .4s,text-shadow .4s,transform .4s}
${AMP}.hold{color:#c9a24a!important;text-shadow:0 0 18px rgba(201,162,74,.85),0 0 4px rgba(201,162,74,.9);transform:scale(1.15) rotate(-6deg)}
${AMP} .dring{position:absolute;left:50%;top:52%;width:1.45em;height:1.45em;transform:translate(-50%,-50%) rotate(-90deg);pointer-events:none;opacity:0;transition:opacity .3s}
${AMP} .dring circle{fill:none;stroke:#c9a24a;stroke-width:2.2;stroke-linecap:round;stroke-dasharray:107;stroke-dashoffset:107}
${AMP}.hold .dring{opacity:1}${AMP}.hold .dring circle{stroke-dashoffset:0;transition:stroke-dashoffset 2.2s linear}
#pistaOv{position:fixed;inset:0;z-index:290;background:#0b0d1a;opacity:0;transition:opacity .35s}#pistaOv.on{opacity:1}
#pistaOv iframe{position:absolute;left:0;right:0;top:env(safe-area-inset-top,0px);bottom:env(safe-area-inset-bottom,0px);width:100%;height:calc(100% - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));border:0;display:block}
.pista-x{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 58px);width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.82);color:#222;font:22px/1 serif;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer}
html.pista-on,html.pista-on body{overflow:hidden}`;document.head.appendChild(doorCss);

window.Badges={earn,check,detail,html,list:BADGES,has,speedy(){check.speedy=true;check()},get mine(){return{...mine}}};
setTimeout(()=>{noteNav();check();dot()},300);
})();
