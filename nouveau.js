/* =====================================================================
   NOUVEAU · petit badge sur ce qui a changé depuis la dernière visite
   Chaque élément suivi (resto, hôtel, visite, question, mot du lexique, moment du programme,
   navettes, jeu qui s'ouvre, mini-jeu) a une clé et une « empreinte » de son contenu.
   Ce que le téléphone a déjà vu est gardé dans av27_nseen { clé: empreinte }.
   - première visite : tout est noté comme vu, aucun badge (on ne noie pas les nouveaux venus)
   - un élément nouveau ou modifié porte « Nouveau » pendant toute la visite
   - il est noté comme vu dès qu'il passe à l'écran ; la pastille de l'onglet disparaît alors
   En mode « aperçu du jour J », rien n'est noté comme vu.
   ===================================================================== */
(function(){
const NL={fr:"Nouveau",es:"Nuevo",en:"New"};
const lbl=()=>NL[lang]||NL.fr;
/* visiteurs déjà venus avant l'arrivée de ce marqueur : ce qui a été ajouté juste avant leur est signalé */
const BASELINE_NEW=["resto:Catalina Casa de Comidas"];
const h=s=>{let x=5381;s=String(s);for(let i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return(x>>>0).toString(36)};
const fr=o=>o&&typeof o==="object"?(o.fr!=null?o.fr:JSON.stringify(o)):String(o==null?"":o);
const at=d=>!d||now()>=Date.parse(d);

/* ---- ce qui est suivi : [clé, empreinte, rubrique, sous-onglet, trouver l'élément] ---- */
function items(){
 const L=[];
 const byText=(box,sel,txt)=>()=>{const b=document.getElementById(box);if(!b)return null;return[...b.querySelectorAll(sel)].find(e=>e.textContent.trim().startsWith(txt))||null};
 EVENTS.forEach(e=>L.push(["ev:"+e.id,h([fr(e.title),fr(e.desc),e.start,e.end,e.place,JSON.stringify(e.steps.map(s=>[s[0],fr(s[1])])),e.main?fr(CONFIG.DRESS_CODE):""].join("|")),"programme",null,()=>document.querySelector(`#ev-${e.id} h3`)]));
 L.push(["shuttle",h(JSON.stringify([CONFIG.SHUTTLE_GO,CONFIG.SHUTTLE_BACK])),"programme",null,()=>document.querySelector("#navettes h3")]);
 HOTELS.forEach(x=>L.push(["hotel:"+x.name,h([fr(x.desc),x.code||"",x.url||""].join("|")),"pratique",null,byText("hotels","h3",x.name)]));
 FAQ.forEach(([q,a])=>L.push(["faq:"+fr(q),h(fr(a)),"pratique",null,byText("faq","summary",pick(q))]));
 (CONFIG.RESTOS||[]).filter(r=>r.name).forEach(r=>L.push(["resto:"+r.name,h(fr(r.why)+"|"+(r.area||"")),"pratique",null,byText("restoList","h3",r.name)]));
 VISITS.forEach(v=>L.push(["visit:"+v.name,h(fr(v.desc)+"|"+fr(v.lead)),"pratique",null,byText("visits","h3",v.name)]));
 PHRASES.forEach(([es])=>L.push(["phr:"+es,"1","pratique",null,byText("phrases",".phrase b",es)]));
 /* sous-onglets des jeux : « nouveau » quand ils s'ouvrent */
 [["course",CONFIG.RUN_AT],["piste",CONFIG.HUNT_FROM],["carte",CONFIG.SCRATCH_AT],["capsule",CONFIG.SOUVENIRS_AT]].forEach(([k,d])=>L.push(["sub:"+k,at(d)?"open":"soon","jeux",k,null]));
 /* mini-jeux temporaires (déclarés par minijeux.js) */
 (window.MINIGAMES_ACTIVE?MINIGAMES_ACTIVE():[]).forEach(g=>L.push(["sub:"+g.sub,"open","jeux",g.sub,null]));
 return L;
}

const off=()=>simOffset!=null;
let seen=store.get("nseen",null);
const fresh=new Set();
function boot(){
 const L=items();
 if(!seen){seen={};L.forEach(([k,s])=>seen[k]=s);
  if(window.__returning)BASELINE_NEW.forEach(k=>delete seen[k]);
  store.set("nseen",seen)}
 L.forEach(([k,s])=>{if(seen[k]!==s)fresh.add(k)});
}
/* éléments apparus en cours de visite (ex. un jeu qui s'ouvre pendant qu'on regarde) */
function refreshFresh(){items().forEach(([k,s])=>{if(seen[k]!==s&&!fresh.has(k))fresh.add(k)})}
function markSeen(k,s){if(off()||seen[k]===s)return;seen[k]=s;store.set("nseen",seen);paint()}
const unseen=()=>{const m={};items().forEach(([k,s,v,sub])=>{if(fresh.has(k)&&seen[k]!==s){m[v]=true;if(sub)m["sub:"+sub]=true}});return m};

let io=null;const watched=new WeakMap();
function paint(){
 const L=items(),u=unseen();
 /* pastilles dans le contenu */
 L.forEach(([k,s,v,sub,find])=>{if(!find||!fresh.has(k))return;const el=find();if(!el)return;
  let b=el.querySelector(":scope > .nbadge");
  if(!b){b=document.createElement("span");b.className="nbadge";b.textContent=lbl();el.appendChild(b)}else if(b.textContent!==lbl())b.textContent=lbl();
  if(io&&watched.get(el)!==k){watched.set(el,k);el.dataset.nkey=k;io.observe(el)}});
 /* pastille sur l'onglet du bas */
 document.querySelectorAll("#tabs a[data-tab]").forEach(a=>a.classList.toggle("isnew",!!u[a.dataset.tab]));
 /* « Nouveau » sur le sous-onglet des jeux */
 document.querySelectorAll("#seg button[data-sub]").forEach(b=>{const on=fresh.has("sub:"+b.dataset.sub);b.classList.toggle("isnew",on);b.classList.toggle("isunseen",!!u["sub:"+b.dataset.sub]);if(on&&b.dataset.nlabel!==lbl())b.dataset.nlabel=lbl()});
}
if("IntersectionObserver" in window)io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const k=e.target.dataset.nkey;if(!k)return;
 const it=items().find(x=>x[0]===k);if(it)markSeen(k,it[1]);io.unobserve(e.target)}),{threshold:.6});

/* un sous-onglet est vu dès qu'on l'ouvre */
function subShown(){const v=document.querySelector(".view.on");if(!v||v.id!=="jeux")return;const s=document.querySelector(".sub.on");if(!s)return;
 const it=items().find(x=>x[0]==="sub:"+s.dataset.subp);if(it)markSeen(it[0],it[1])}
if(typeof showSub==="function"){const s0=window.showSub;window.showSub=function(){const r=s0.apply(this,arguments);setTimeout(()=>{subShown();paint()},30);return r}}
if(typeof go==="function"){const g0=window.go;window.go=function(){const r=g0.apply(this,arguments);setTimeout(()=>{subShown();paint()},30);return r}}

/* les rubriques sont souvent redessinées (langue, minuterie) : on repose les pastilles */
let pt=null;const later=()=>{clearTimeout(pt);pt=setTimeout(paint,60)};
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{refreshFresh();paint()},30000);

boot();paint();setTimeout(subShown,100);
window.Nouveau={paint,get fresh(){return[...fresh]},reset(){store.set("nseen",null);seen=null;fresh.clear();boot();paint()}};
})();
