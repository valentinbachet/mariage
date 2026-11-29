/* =====================================================================
   FRÉQUENTATION · statistiques anonymes, sans cookie ni service extérieur
   Chaque ouverture de rubrique est notée dans la base temps réel :
     stats/{AAAA-MM-JJ}/{clé} = { v: n° aléatoire du téléphone, x: n° de la visite,
                                  p: rubrique, l: langue, s: provenance (« mail#ancre » ou ""), t: heure,
                                  o: ios|and|pc et a: 1 si appli installée — 1re rubrique de la visite seulement }
   Aucun nom, aucun e-mail. Les mariés (appareils passés par #maries-…) et le mode
   « aperçu du jour J » ne sont pas comptés. Tableau de bord : dans l'espace privé des mariés.
   ===================================================================== */
(function(){
const S=window.__src||"";                       /* « mail#ancre » si arrivée par le bouton d'un e-mail */
const visit=Math.random().toString(36).slice(2,8);
const dev=String(store.get("did","")||"").slice(0,10);
const seen=new Set();
const off=()=>store.get("admin",false)===true||simOffset!=null||!window.Live||!dev;
const day=t=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid"}).format(new Date(t));
let queue=[],timer=null;
const osOf=()=>{const u=navigator.userAgent||"";if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return"ios";if(/Android/.test(u))return"and";return"pc"};
const installed=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){return false}};
function log(p){
 if(off()||!p||seen.has(p))return;seen.add(p);
 const e={v:dev,x:visit,p:String(p).slice(0,24),l:lang,s:seen.size===1?S:"",t:Date.now()};
 if(seen.size===1){e.o=osOf();e.a=installed()?1:0}            /* type d'appareil et appli installée : une fois par visite */
 queue.push(e);
 clearTimeout(timer);timer=setTimeout(flush,1500);
}
async function flush(){
 const q=queue;queue=[];if(!q.length||off())return;
 try{await Live.hold();const db=Live.db;for(const e of q)await db.set("stats/"+day(e.t)+"/"+db.key(),e)}catch(e){}finally{try{Live.release()}catch(_){}}
}
addEventListener("pagehide",flush);

/* on note la rubrique affichée (et le sous-onglet des jeux) */
const cur=()=>{const v=document.querySelector(".view.on");if(!v)return"";if(v.id==="jeux"){const s=document.querySelector(".sub.on");return"jeux/"+(s?s.dataset.subp:"")}return v.id};
const tick=()=>setTimeout(()=>log(cur()),50);
if(typeof go==="function"){const g0=go;window.go=function(){const r=g0.apply(this,arguments);tick();return r}}
if(typeof showSub==="function"){const s0=showSub;window.showSub=function(){const r=s0.apply(this,arguments);tick();return r}}
tick();

/* ---------------- tableau de bord (espace privé des mariés) ---------------- */
const NAMES={accueil:"Accueil",programme:"Programme",pratique:"Pratique",rsvp:"RSVP",table:"Ma table",soiree:"Jeux du soir",
 "jeux/playlist":"Jeux › Playlist","jeux/course":"Jeux › Carrera","jeux/piste":"Jeux › Piste","jeux/carte":"Jeux › Carte","jeux/capsule":"Jeux › Capsule"};
const esc=x=>String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const fr=o=>o&&typeof o==="object"?(o.fr||""):String(o||"");
const bar=(n,max,label,extra)=>`<div class="stb"><span>${label}</span><i style="width:${max?Math.max(2,Math.round(n/max*100)):0}%"></i><b class="tabnum">${n}${extra||""}</b></div>`;
const mx=a=>Math.max(1,...a.map(x=>x[1]));
const pct=(n,t)=>t?Math.round(n/t*100):0;
const dm=d=>d.slice(8)+"/"+d.slice(5,7);
const hourOf=t=>+new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"2-digit",hourCycle:"h23"}).format(new Date(t));
/* jours entre deux dates « AAAA-MM-JJ », bornes comprises */
function span(a,b){const out=[];let t=Date.parse(a+"T12:00:00Z");const end=Date.parse(b+"T12:00:00Z");while(t<=end&&out.length<800){out.push(new Date(t).toISOString().slice(0,10));t+=864e5}return out}
const median=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};

const css=document.createElement("style");css.textContent=`
#admStats .stper{display:flex;gap:6px;margin:4px 0 10px}#admStats .stper button{flex:1;font:inherit;font-size:13px;padding:6px 4px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink-soft);cursor:pointer}
#admStats .stper button.on{background:var(--azul,#2f4a6b);border-color:var(--azul,#2f4a6b);color:#fff}
#admStats .stdays i{display:flex;flex-direction:column-reverse;background:none;opacity:1;min-height:0}
#admStats .stdays i u,#admStats .stdays i s{display:block;text-decoration:none}#admStats .stdays i u{background:#b4533a}#admStats .stdays i s{background:var(--albero,#b39663)}
#admStats .stdays.dense{gap:0}#admStats .sthours{height:54px}#admStats .sthours i{background:var(--albero,#b39663);opacity:.9}
#admStats .stleg{display:flex;gap:14px;font-size:12px;color:var(--ink-soft);margin:6px 0 0}#admStats .stleg span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:-1px;background:var(--c)}
#admStats .stcum{display:block;width:100%;height:70px;border-bottom:1px solid var(--line)}
#admStats details{border-top:1px solid var(--line);margin-top:16px;padding-top:4px}#admStats details>summary{cursor:pointer;list-style:none;font:500 17px/1.3 var(--display,serif);padding:8px 0;display:flex;justify-content:space-between;align-items:center}
#admStats details>summary::-webkit-details-marker{display:none}#admStats details>summary::after{content:"+";font-size:20px;color:var(--ink-soft)}#admStats details[open]>summary::after{content:"–"}
#admStats .stg{display:grid;grid-template-columns:1fr auto auto auto;gap:4px 10px;font-size:14px;align-items:baseline}#admStats .stg small{font-size:11px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.08em}
#admStats .stg b{font-weight:500;text-align:right}#admStats .stg .z{color:var(--ink-soft)}
#admStats .stb .rare{font-size:11px;color:var(--buganvilla,#a5476a);margin-left:6px;white-space:nowrap}
#admStats .stb{grid-template-columns:minmax(120px,48%) 1fr auto}
#admStats .stnote{font-size:12.5px;color:var(--ink-soft);margin:6px 0 0}
`;document.head.appendChild(css);

let DATA=null,PER=store.get("admPer","30");
async function load(){
 const keys=["stats","u","pl","bdg","mj","carrera/p","voices","capsule","photos"];
 let r=[];
 try{await Live.hold();const db=Live.db;r=await Promise.all(keys.map(k=>db.get(k).catch(()=>null)))}catch(e){}finally{try{Live.release()}catch(_){}}
 const o={};keys.forEach((k,i)=>o[k]=r[i]||{});return o;
}
async function render(){
 const body=document.getElementById("admBody");if(!body||document.getElementById("admStats"))return;
 const box=document.createElement("div");box.id="admStats";box.innerHTML=`<h3>📈 Fréquentation</h3><p class="muted">Chargement…</p>`;body.prepend(box);
 DATA=await load();paint();
 box.addEventListener("click",e=>{const b=e.target.closest("[data-per]");if(!b)return;PER=b.dataset.per;store.set("admPer",PER);paint()});
}
function paint(){
 const box=document.getElementById("admStats");if(!box||!DATA)return;
 const open=[...box.querySelectorAll("details[open]")].map(d=>d.dataset.k);
 box.innerHTML=html(DATA);
 open.forEach(k=>{const d=box.querySelector(`details[data-k="${k}"]`);if(d)d.open=true});
}
function html(D){
 const st=D.stats,u=D.u,pl=D.pl;
 const all=[];for(const d in st)for(const k in st[d]){const e=st[d][k];if(e&&e.v)all.push({...e,d,s:e.s||""})}
 const today=day(Date.now());
 const devs=new Set(all.map(e=>e.v)),visits=new Set(all.map(e=>e.v+e.x));
 const todayDevs=new Set(all.filter(e=>e.d===today).map(e=>e.v));
 /* 1re apparition de chaque téléphone */
 const first={};all.forEach(e=>{if(!first[e.v]||e.d<first[e.v])first[e.v]=e.d});
 const start=all.length?all.reduce((m,e)=>e.d<m?e.d:m,today):today;
 /* période */
 const n=PER==="all"?null:+PER;
 const days=n?span(day(Date.now()-(n-1)*864e5),today):span(start,today);
 const inP=new Set(days),P=all.filter(e=>inP.has(e.d));
 const pDevs=new Set(P.map(e=>e.v)),pNew=[...pDevs].filter(v=>inP.has(first[v])).length;
 /* par jour : nouveaux / revenants */
 const byDay={};P.forEach(e=>{(byDay[e.d]=byDay[e.d]||new Set()).add(e.v)});
 const perDay=days.map(d=>{const s=byDay[d]||new Set();let nw=0;s.forEach(v=>{if(first[v]===d)nw++});return{d,nw,old:s.size-nw}});
 const maxDay=Math.max(1,...perDay.map(x=>x.nw+x.old));
 const dayBars=perDay.map(x=>{const h=(x.nw+x.old)/maxDay*100;return`<i style="height:${Math.round(h)}%" title="${dm(x.d)} : ${x.nw} nouveau${x.nw>1?"x":""}, ${x.old} revenu${x.old>1?"s":""}"><u style="height:${x.nw+x.old?Math.round(x.nw/(x.nw+x.old)*100):0}%"></u><s style="flex:1"></s></i>`}).join("");
 /* cumul depuis l'ouverture */
 const allDays=span(start,today);let c=0;const cnt={};Object.values(first).forEach(d=>cnt[d]=(cnt[d]||0)+1);
 const cum=allDays.map(d=>c+=cnt[d]||0),cmax=Math.max(1,c);
 const W=300,H=66,pts=cum.map((v,i)=>`${allDays.length>1?(i/(allDays.length-1)*W).toFixed(1):W},${(H-v/cmax*(H-6)).toFixed(1)}`).join(" ");
 const cumSvg=`<svg class="stcum" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polygon points="0,${H} ${pts} ${W},${H}" fill="var(--albero,#b39663)" opacity=".18"/><polyline points="${pts}" fill="none" stroke="var(--azul,#2f4a6b)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
 /* heures (début de chaque visite) */
 const vStart={};P.forEach(e=>{const k=e.v+e.x;if(!vStart[k]||e.t<vStart[k])vStart[k]=e.t});
 const hours=Array(24).fill(0);Object.values(vStart).forEach(t=>hours[hourOf(t)]++);const hmax=Math.max(1,...hours);
 const peak=hours.indexOf(Math.max(...hours));
 /* fidélité (depuis le début) */
 const vPer={};all.forEach(e=>{(vPer[e.v]=vPer[e.v]||new Set()).add(e.x)});
 const fid=[["1 visite",0],["2 – 3 visites",0],["4 – 9 visites",0],["10 visites et plus",0]];
 Object.values(vPer).forEach(s=>{const k=s.size;fid[k<2?0:k<4?1:k<10?2:3][1]++});
 /* rubriques, langues, e-mails, appareils (période) */
 const count=(key,filter)=>{const m={};P.filter(filter||(()=>1)).forEach(e=>{const k=key(e);if(!k)return;(m[k]=m[k]||new Set()).add(e.v)});return Object.entries(m).map(([k,s])=>[k,s.size]).sort((a,b)=>b[1]-a[1])};
 const G=(window.MiniJeux&&MiniJeux.GAMES)||[];
 const pname=k=>{if(NAMES[k])return NAMES[k];const g=G.find(g=>"jeux/"+g.sub===k);return g?"Jeux › "+fr(g.label):k};
 const pages=count(e=>e.p),langs=count(e=>e.l),mails=count(e=>e.s.replace(/^mail/,"")||"",e=>e.s);
 const OS={ios:"iPhone / iPad",and:"Android",pc:"Ordinateur"};
 const withOs=P.filter(e=>e.o),os=count(e=>OS[e.o]||e.o,e=>e.o);
 const instDevs=new Set(withOs.filter(e=>e.a).map(e=>e.v)).size,osDevs=new Set(withOs.map(e=>e.v)).size;
 const osSince=all.filter(e=>e.o).reduce((m,e)=>!m||e.d<m?e.d:m,null);
 const LANG={fr:"Français",es:"Español",en:"English"};
 const PER_B=[["7","7 jours"],["30","30 jours"],["all","Depuis le début"]];

 /* ---- profils et badges ---- */
 const profs=Object.values(u).filter(Boolean);
 const BL=(window.Badges&&Badges.list)||[];const bdg=D.bdg||{};
 const bc=BL.map(b=>[b.id,fr(b.name),Object.values(bdg[b.id]||{}).filter(x=>x&&x.t).length]);
 Object.keys(bdg).forEach(id=>{if(!bc.some(x=>x[0]===id))bc.push([id,id,Object.values(bdg[id]||{}).filter(x=>x&&x.t).length])});
 bc.sort((a,b)=>b[2]-a[2]);const won=bc.filter(x=>x[2]>0),totB=bc.reduce((s,x)=>s+x[2],0);
 const rareN=won.length?Math.min(...won.map(x=>x[2])):0;
 const holders=new Set();Object.values(bdg).forEach(o=>Object.keys(o||{}).forEach(k=>holders.add(k)));
 const EN=(window.Extras&&Extras.EGG_NAME&&Extras.EGG_NAME.fr)||{},EG=(window.Extras&&Extras.EGGS)||Object.keys(EN);
 const eggs=EG.map(id=>[EN[id]||id,profs.filter(p=>Array.isArray(p.eggs)&&p.eggs.includes(id)).length]).sort((a,b)=>b[1]-a[1]);
 const teams=[["Team Agathe",profs.filter(p=>p.team==="agathe").length],["Team Valentin",profs.filter(p=>p.team==="valentin").length]];

 /* ---- mini-jeux ---- */
 const now=Date.now(),mj=D.mj||{};
 const rows=G.map(g=>{const L=Object.values((mj[g.id]||{}).p||{}).filter(x=>x&&x.best!=null).map(x=>x.best);
  const f=g.fmt||(x=>x),bst=L.length?(g.lower?Math.min(...L):Math.max(...L)):null,med=median(L);
  const st=now<Date.parse(g.from)?"à venir":now<Date.parse(g.to)?"en cours":"terminé";
  return`<span>${esc(fr(g.label))} <span class="z">· ${st}</span></span><b class="tabnum">${L.length}</b><b class="tabnum">${bst==null?"–":esc(f(bst))}</b><b class="tabnum">${med==null?"–":esc(f(g.lower?Math.round(med):Math.round(med)))}</b>`});
 const car=Object.values(D["carrera/p"]||{}).filter(x=>x&&x.best);const cb=car.map(x=>x.best);
 rows.push(`<span>Carrera <span class="z">· toute l'année</span></span><b class="tabnum">${car.length}</b><b class="tabnum">${cb.length?Math.max(...cb)+" pts":"–"}</b><b class="tabnum">${cb.length?Math.round(median(cb))+" pts":"–"}</b>`);
 const carT=[["Team Agathe",car.filter(x=>x.team==="agathe").length],["Team Valentin",car.filter(x=>x.team==="valentin").length]];

 /* ---- playlist et souvenirs ---- */
 const songs=pl.songs||{},votes=pl.votes||{},vc={};
 Object.values(votes).forEach(o=>Object.keys(o||{}).forEach(id=>{if(o[id])vc[id]=(vc[id]||0)+1}));
 const sl=Object.entries(songs).filter(([id,x])=>x&&!x.hide).map(([id,x])=>[`${esc(x.title)} <span class="z">· ${esc(x.artist)}</span>`,vc[id]||0]).sort((a,b)=>b[1]-a[1]);
 const voters=Object.keys(votes).length;
 const nPh=Object.keys(D.photos||{}).length,nVo=Object.keys(D.voices||{}).length,nCa=Object.keys(D.capsule||{}).length;

 const sec=(k,title,inner)=>`<details data-k="${k}"><summary>${title}</summary>${inner}</details>`;
 const bars=(a,lab)=>a.length?a.map(([k,n])=>bar(n,mx(a),lab?lab(k):esc(k))).join(""):`<p class="muted">—</p>`;
 return`<h3>📈 Fréquentation</h3>
  <div class="stk"><div><b class="tabnum">${devs.size}</b><small>visiteurs uniques</small></div><div><b class="tabnum">${visits.size}</b><small>visites</small></div><div><b class="tabnum">${todayDevs.size}</b><small>aujourd'hui</small></div><div><b class="tabnum">${profs.length}</b><small>profils</small></div><div><b class="tabnum">${sl.length}</b><small>chansons</small></div></div>
  <div class="stper">${PER_B.map(([k,l])=>`<button type="button" data-per="${k}" class="${PER===k?"on":""}">${l}</button>`).join("")}</div>
  <p class="stnote" style="margin:0 0 8px"><b class="tabnum">${pDevs.size}</b> visiteurs sur la période, dont <b class="tabnum">${pNew}</b> nouveaux.</p>
  <div class="stdays${days.length>60?" dense":""}">${dayBars}</div>
  <p class="stcap"><span>${dm(days[0])}</span><span>visiteurs par jour</span><span>aujourd'hui</span></p>
  <div class="stleg"><span style="--c:#b4533a">nouveaux</span><span style="--c:var(--albero,#b39663)">déjà venus</span></div>
  <h4>Visiteurs cumulés depuis l'ouverture</h4>${cumSvg}
  <p class="stcap"><span>${dm(start)}</span><span class="tabnum">${c} au total</span></p>
  <h4>Heures des visites</h4><div class="stdays sthours">${hours.map((h,i)=>`<i style="height:${Math.round(h/hmax*100)}%" title="${i} h : ${h} visite${h>1?"s":""}"></i>`).join("")}</div>
  <p class="stcap"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>23 h</span></p>
  ${Object.keys(vStart).length?`<p class="stnote">Pic vers ${peak} h.</p>`:""}
  <h4>Fidélité (depuis le début)</h4>${devs.size?bars(fid):`<p class="muted">—</p>`}
  <h4>Rubriques</h4>${pages.length?bars(pages,k=>esc(pname(k))):`<p class="muted">Pas encore de visite.</p>`}
  <h4>Langues</h4>${bars(langs,k=>LANG[k]||esc(k))}
  <h4>Appareils</h4>${os.length?bars(os)+`<p class="stnote">${instDevs} sur ${osDevs} (${pct(instDevs,osDevs)} %) ont ouvert le site depuis l'écran d'accueil.</p>`:`<p class="muted">Pas encore de donnée.</p>`}
  ${osSince?`<p class="stnote">Relevé depuis le ${dm(osSince)}.</p>`:`<p class="stnote">Relevé commencé à la v63 : les visites plus anciennes ne sont pas comptées ici.</p>`}
  <h4>Arrivées par les e-mails</h4>${mails.length?mails.map(([k,n])=>bar(n,mx(mails),k?"bouton vers "+esc(k):"bouton du mail")).join(""):`<p class="muted">Aucune pour l'instant.</p>`}
  ${sec("prof","🏅 Profils et badges",`
   <div class="stk"><div><b class="tabnum">${profs.length}</b><small>profils</small></div><div><b class="tabnum">${pct(profs.length,devs.size)} %</b><small>des visiteurs</small></div><div><b class="tabnum">${totB}</b><small>badges gagnés</small></div><div><b class="tabnum">${holders.size}</b><small>invités avec ≥ 1 badge</small></div></div>
   <h4>Badges</h4>${won.length?won.map(([id,nm,k])=>bar(k,Math.max(1,...won.map(x=>x[2])),esc(nm)+(k===rareN&&won.length>1?`<span class="rare">le plus rare</span>`:""))).join(""):`<p class="muted">Aucun badge gagné pour l'instant.</p>`}
   ${bc.length>won.length?`<p class="stnote">Pas encore gagnés : ${bc.filter(x=>!x[2]).map(x=>esc(x[1])).join(", ")}.</p>`:""}
   <h4>Secrets trouvés (profils)</h4>${bars(eggs)}
   <h4>Équipes (profils)</h4>${bars(teams)}
   <p class="stnote">Les secrets et l'équipe ne sont connus que pour les invités qui ont un profil.</p>`)}
  ${sec("mj","🎲 Mini-jeux et Carrera",`
   <div class="stg"><small>Jeu</small><small>Joueurs</small><small>Meilleur</small><small>Médiane</small>${rows.join("")}</div>
   <h4>Carrera : joueurs par équipe</h4>${bars(carT)}
   <p class="stnote">Seul le meilleur score de chaque joueur est enregistré : le nombre de parties n'est pas connu.</p>`)}
  ${sec("pl","🎶 Playlist et souvenirs",`
   <div class="stk"><div><b class="tabnum">${sl.length}</b><small>chansons</small></div><div><b class="tabnum">${voters}</b><small>votants</small></div><div><b class="tabnum">${nPh}</b><small>photos</small></div><div><b class="tabnum">${nVo}</b><small>messages vocaux</small></div><div><b class="tabnum">${nCa}</b><small>capsule</small></div></div>
   <h4>Chansons les plus votées</h4>${sl.length?sl.slice(0,8).map(([k,n])=>bar(n,mx(sl),k)).join(""):`<p class="muted">Aucune pour l'instant.</p>`}`)}
  <p class="muted" style="font-size:13px;margin-top:14px">Comptage anonyme par téléphone, sans nom ni e-mail. Vos propres visites ne sont pas comptées.</p>`;
}
new MutationObserver(()=>{const b=document.getElementById("admBody");if(b&&b.children.length&&!document.getElementById("admStats")&&!/…/.test(b.textContent.slice(0,3)))render()}).observe(document.body,{childList:true,subtree:true});
window.Stats={render,flush};
})();
