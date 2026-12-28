// Le Pupitre : une émission de culture générale en trois manches, avec élimination.
import { estConnecte, connexion } from './serveur.js';
import { charger, M, garder, envoyer, etatSauvegarde } from './donnees.js';

let Q=[],parId=new Map();
const $=s=>document.querySelector(s),scene=$('#scene');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* Correction des réponses : mêmes règles que Wikideck */
const UN={zero:0,un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,onze:11,douze:12,treize:13,quatorze:14,quinze:15,seize:16,vingt:20,vingts:20,trente:30,quarante:40,cinquante:50,soixante:60},MU={cent:100,cents:100,mille:1000,million:1e6,millions:1e6,milliard:1e9,milliards:1e9};
const nb=m=>m in UN||m in MU;
function valeur(ms){let t=0,c=0;for(const m of ms){if(m==='et')continue;if(m in UN){const v=UN[m];c+=v===20&&c%100===4?76:v}else if(MU[m]===100)c=(c||1)*100;else{t+=(c||1)*MU[m];c=0}}return t+c}
function chiffres(s){const m=s.split(' '),o=[];for(let i=0;i<m.length;){if(!nb(m[i])){o.push(m[i++]);continue}let j=i;while(j<m.length&&(nb(m[j])||(m[j]==='et'&&nb(m[j+1]||''))))j++;o.push(String(valeur(m.slice(i,j))));i=j}return o.join(' ')}
const ART=/^(le|la|les|l|un|une|des|du|de|d|au|aux|the|a|an)\s+/;
const norm=s=>chiffres(String(s||'').toLowerCase().replace(/œ/g,'oe').replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'`]/g,' ').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim().replace(ART,'').replace(ART,''));
function lev(a,b){let p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
function juste(q,s){s=norm(s);if(!s)return false;
  const n=[q.r,...(q.v||[])].flatMap(r=>[r,r.replace(/\s*\([^)]*\)\s*/g,' ')]).map(norm).filter(Boolean);
  for(const r of [...n]){const m=r.split(' ');if(m.length>1&&m.length<4&&m.at(-1).length>3)n.push(m.at(-1))}
  return n.some(r=>lev(s,r)<=Math.floor(r.length*.22))}

/* Partie en cours */
let P,horloge,saisieFinie;
const REGLES={1:{nom:'Qualifications',nb:8,vies:4},2:{nom:'Le thème',nb:6,vies:3}};
const BUT=7,DUREE=90;
const stop=()=>{cancelAnimationFrame(horloge);horloge=0};
function compte(ms,fin,tic){stop();const t0=performance.now();const f=()=>{const r=1-(performance.now()-t0)/ms,b=$('.temps i');if(b)b.style.transform='scaleX('+Math.max(0,r)+')';$('.temps')?.classList.toggle('fin',r<.3);tic?.(Math.max(0,r*ms));if(r<=0){horloge=0;fin()}else horloge=requestAnimationFrame(f)};horloge=requestAnimationFrame(f);return t0}
const dispo=()=>Q.filter(q=>!P.pris.has(q.i));
function tirer(n,f){let a=melange(dispo().filter(f)).sort((x,y)=>(M.der[x.i]||0)-(M.der[y.i]||0)).slice(0,n);a.forEach(q=>P.pris.add(q.i));return a}
const raccroche=q=>M.rates[q.i]>0;   // question ratée, pas encore rattrapée

function decor(leve){return `<svg class="decor" viewBox="0 0 400 236" role="img" aria-label="Un candidat derrière son pupitre, sous les projecteurs">
<rect width="400" height="236" fill="#4a0719"/><path d="M0 0h400v176H0z" fill="#a3173a"/>
${[0,1,2,3,4,5,6,7,8,9].map(i=>`<path d="M${i*40} 0q12 88 0 176h20q10-88 0-176z" fill="#8c1230"/>`).join('')}
<path d="M70 0 118 0 262 206 120 206z" fill="#fff4ea" opacity=".13"/><path d="M330 0 282 0 138 206 280 206z" fill="#fff4ea" opacity=".13"/>
<ellipse cx="200" cy="206" rx="150" ry="22" fill="#c9385b"/><ellipse cx="200" cy="206" rx="104" ry="14" fill="#e8708a"/>
<g transform="translate(200 0)"><path d="M-37 152q0-46 37-46t37 46z" fill="#1d5c7a"/><path d="M8 107q29 6 29 45H12z" fill="#154559"/><path d="M-8 92h16v20q-8 8-16 0z" fill="#d99a76"/>
<ellipse cy="76" rx="21" ry="25" fill="#efb48f"/><path d="M-22 74q-4-33 24-32 24 2 20 32-5-17-16-18-18 2-28 18z" fill="#3a2016"/>
<g fill="none" stroke="#22120c" stroke-width="2.4"><circle cx="-9" cy="77" r="7"/><circle cx="9" cy="77" r="7"/><path d="M-2 77h4"/></g>
<path d="${leve?'M-8 91q8 7 16 0':'M-6 92h12'}" stroke="#7a3322" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="${leve?'M30 124q28-18 24-60':'M31 126q20 12 8 24'}" stroke="#1d5c7a" stroke-width="13" fill="none" stroke-linecap="round"/>${leve?'<circle cx="54" cy="58" r="8" fill="#efb48f"/>':''}
<path d="M-62 146h124l-13 66h-98z" fill="#fff4ea"/><path d="M20 146h42l-13 66H26z" fill="#f0cdbb"/><path d="M-68 138h136v11H-68z" fill="#4a0719"/>
<rect x="-34" y="160" width="68" height="32" rx="5" fill="#4a0719"/><text y="184" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="900" font-size="23" fill="#ffe04a">${M.emissions.length?Math.max(...M.emissions.map(e=>e.points)):0}</text>
<path d="M-54 138a13 9 0 0 1 26 0z" fill="#ffe04a"/></g></svg>`}

function accueil(){stop();const e=M.emissions,b=e.at(-1);
  scene.innerHTML=`<div class="accueil">${decor(b?.issue==='gagnée')}
  <h1>Le Pupitre</h1>
  <ol class="manches"><li><b>Qualifications</b><span>8 questions, tu sors à la 4e erreur.</span></li><li><b>Le thème</b><span>Tu en choisis un parmi trois. 6 questions, tu sors à la 3e erreur.</span></li><li><b>La finale</b><span>${BUT} bonnes réponses en ${DUREE} secondes.</span></li></ol>
  <p class="soft">Appuie sur le buzzer dès que tu as la réponse, puis écris-la. Le chrono s'arrête quand tu buzzes.</p>
  <button class="go pousse" id="go">Entrer sur le plateau</button>
  ${e.length?`<button class="lien" id="hist">Mes ${e.length>1?e.length+' émissions':'résultats'}</button>`:''}${etatSauvegarde()?`<p class="soft">${esc(etatSauvegarde())}</p>`:''}</div>`;
  $('#go').onclick=commencer;$('#hist')&&($('#hist').onclick=resultats)}

function commencer(){P={pris:new Set(),journal:[],points:0,manche:1};
  const fin=x=>x.d<=3;const hier=Date.now()-20*36e5;
  const vieux=tirer(3,q=>raccroche(q)&&(M.der[q.i]||0)<hier);
  P.liste=melange([...vieux,...tirer(6-vieux.length,q=>!raccroche(q)&&q.d<=2),...tirer(2,q=>!raccroche(q)&&q.d===3)]).sort((a,b)=>fin(b)-fin(a)||0);
  P.k=0;P.erreurs=0;question()}

function question(){const R=REGLES[P.manche],q=P.liste[P.k];saisieFinie=false;
  const ms=5000+q.q.length*62;
  scene.innerHTML=`<div class="haut"><b>${P.manche===2?esc(P.theme):R.nom}, ${P.k+1} sur ${R.nb}</b><span class="vies" role="img" aria-label="Encore ${R.vies-P.erreurs} erreurs avant l'élimination">${Array.from({length:R.vies},(_,i)=>`<i class="${i<P.erreurs?'x':''}"></i>`).join('')}</span></div>
  <div class="temps"><i></i></div><p class="th">${P.manche===2?'':esc(q.t)}</p><p class="q">${esc(q.q)}</p><button class="buzz" id="buzz">Je l'ai</button>`;
  const t0=compte(ms,()=>verdict(q,'',null,ms));
  $('#buzz').onclick=()=>{const t=performance.now()-t0;navigator.vibrate?.(25);repondre(q,t,ms)}}

function repondre(q,t,ms){$('#buzz').remove();
  scene.insertAdjacentHTML('beforeend',`<form id="f"><input id="rep" aria-label="Ta réponse" placeholder="Ta réponse" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><button class="ok">OK</button></form>`);
  const i=$('#rep');i.focus();
  const envoi=()=>{if(saisieFinie)return;saisieFinie=true;stop();verdict(q,i.value,t,ms)};
  compte(15000,envoi);$('#f').onsubmit=e=>{e.preventDefault();envoi()}}

function noter(q,ok,t,ms,saisie){const l={i:q.i,ok,t:t==null?null:Math.round(t),lent:!!(ok&&t!=null&&t>ms*.7),m:P.manche,s:saisie};P.journal.push(l);
  M.der[q.i]=Date.now();l.avant=M.rates[q.i]||0;bilanQuestion(l);return l}
// Une ratée demande deux bonnes réponses, à au moins un jour d'écart, pour sortir de la liste.
function bilanQuestion(l){const n=l.ok?l.avant-1:2;if(n>0)M.rates[l.i]=n;else delete M.rates[l.i];garder()}
const chaineDe=q=>M.chaines[q.i]||q.c;
function blocChaine(q){const c=chaineDe(q);return `<div class="chaine" data-q="${q.i}">${c?`<b>Pour la retenir</b><p>${esc(c)}</p>`:'<p>Pas encore d\'association pour celle-ci.</p>'}<div class="act"><button class="lien" data-ecrire>${c?'J\'en préfère une à moi':'Écrire la mienne'}</button></div></div>`}
scene.addEventListener('click',e=>{const b=e.target.closest('.chaine'),q=b&&parId.get(b.dataset.q);if(!q)return;
  if(e.target.closest('[data-ecrire]')){b.innerHTML=`<label for="ch-${q.i}"><b>Mon association pour « ${esc(q.r)} »</b></label><textarea id="ch-${q.i}" maxlength="400">${esc(M.chaines[q.i]||'')}</textarea><button class="go" data-ok>Garder</button>`;b.querySelector('textarea').focus()}
  else if(e.target.closest('[data-ok]')){const v=b.querySelector('textarea').value.trim();if(v)M.chaines[q.i]=v;else delete M.chaines[q.i];garder();b.outerHTML=blocChaine(q)}});

function verdict(q,saisie,t,ms){stop();const ok=t!=null&&juste(q,saisie),l=noter(q,ok,t,ms,saisie);
  $('#buzz')?.remove();$('#f')?.remove();$('.temps').style.visibility='hidden';
  const v=document.createElement('div');scene.append(v);
  const rendre=()=>{const s=l.t==null?'':(l.t/1000).toFixed(1).replace('.',',')+' s';
    v.className='verdict '+(l.ok?'bon':'faux');
    v.innerHTML=`<p>${l.ok?(l.lent?`Bonne réponse, mais il t'a fallu ${s}.`:`Bonne réponse en ${s}.`):l.t==null?'Temps écoulé. C\'était :':saisie.trim()?`Tu as répondu « ${esc(saisie.trim())} ». C'était :`:'Tu n\'as rien écrit. C\'était :'}</p><p class="rep">${esc(q.r)}</p>
    ${!l.ok||l.lent?blocChaine(q):''}<button class="go" id="suite">Question suivante</button>${l.t!=null&&saisie.trim()?`<button class="lien" id="inv">${l.ok?'En fait, j\'avais faux':'En fait, j\'avais bon'}</button>`:''}`;
    if(P.k+1>=REGLES[P.manche].nb||P.erreurs+(l.ok?0:1)>=REGLES[P.manche].vies)$('#suite').textContent='Continuer';
    $('#suite').onclick=()=>{if(l.ok)P.points+=(l.lent?1:2)*P.manche;else P.erreurs++;P.k++;suivant()};
    if($('#inv'))$('#inv').onclick=()=>{l.ok=!l.ok;l.lent=l.ok&&l.t>ms*.7;bilanQuestion(l);rendre()}};
  rendre();window.scrollTo(0,0)}

function suivant(){const R=REGLES[P.manche];
  if(P.erreurs>=R.vies)return finir('éliminé '+(P.manche===1?'en qualifications':'sur le thème'));
  if(P.k<R.nb)return question();
  P.manche===1?choixTheme():avantFinale()}

function choixTheme(){P.manche=2;const parTheme={};for(const q of dispo())(parTheme[q.t]??=[]).push(q);
  const ts=melange(Object.keys(parTheme).filter(t=>parTheme[t].length>=10)).slice(0,3);
  scene.innerHTML=`<div class="pile"><h2>Tu es qualifié pour la deuxième manche</h2><p>Choisis ton thème. Les questions deviennent plus difficiles au fil de la manche.</p><div class="themes">${ts.map(t=>`<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
  scene.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{P.theme=b.dataset.t;const de=q=>q.t===P.theme;
    P.liste=[...tirer(2,q=>de(q)&&q.d<=2),...tirer(2,q=>de(q)&&q.d===3),...tirer(2,q=>de(q)&&q.d===4)];
    if(P.liste.length<6)P.liste.push(...tirer(6-P.liste.length,de));P.k=0;P.erreurs=0;question()})}

function avantFinale(){P.manche=3;scene.innerHTML=`<div class="pile">${decor(true)}<h2>Tu es en finale</h2><p>Il te faut ${BUT} bonnes réponses en ${DUREE} secondes. Cette fois il n'y a pas de buzzer : tu écris directement. Si tu ne sais pas, passe.</p><button class="go pousse" id="go">Lancer le chrono</button></div>`;$('#go').onclick=finale}

function finale(){const pile=[...tirer(14,q=>q.d<=2&&q.r.length<20),...tirer(8,q=>q.d===3&&q.r.length<20)];let k=0,bon=0,t1,clos=false;
  scene.innerHTML=`<div class="haut"><span><span class="compte" id="bon">0</span> <b>sur ${BUT}</b></span><span class="compte" id="sec">${DUREE}</span></div><div class="temps"><i></i></div>
  <p class="q" id="fq" aria-live="polite"></p><form id="f"><input id="rep" aria-label="Ta réponse" placeholder="Ta réponse" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><button class="ok">OK</button></form><button class="plat" id="passe" style="margin-top:12px">Passer</button><p class="flash" id="fl" role="status" style="margin-top:14px"></p>`;
  const i=$('#rep'),fin=()=>{if(clos)return;clos=true;stop();P.finale=bon;finir(bon>=BUT?'gagnée':'perdu en finale')};
  const montrer=()=>{if(k>=pile.length)return fin();$('#fq').textContent=pile[k].q;i.value='';t1=performance.now()};
  const jouer=s=>{if(clos)return;const q=pile[k],ok=juste(q,s);noter(q,ok,performance.now()-t1,1e9,s);if(ok){bon++;P.points+=3;$('#bon').textContent=bon}
    $('#fl').textContent=ok?'Bonne réponse':'C\'était : '+q.r;$('#fl').style.color=ok?'var(--ok)':'var(--non)';k++;if(bon>=BUT)return fin();montrer()};
  $('#f').onsubmit=e=>{e.preventDefault();if(i.value.trim())jouer(i.value);i.focus()};
  $('#passe').onclick=()=>{jouer('');i.focus()};
  montrer();i.focus();compte(DUREE*1000,fin,r=>{$('#sec').textContent=Math.ceil(r/1000)})}

const moyenne=j=>{const a=j.filter(l=>l.m<3&&l.ok&&l.t!=null);return a.length?(a.reduce((s,l)=>s+l.t,0)/a.length/1000).toFixed(1).replace('.',',')+' s':'0 s'};
function finir(issue){stop();const bons=P.journal.filter(l=>l.ok).length;
  M.emissions.push({le:Date.now(),issue,points:P.points,manche:P.manche,bons,total:P.journal.length,moy:moyenne(P.journal)});
  for(const l of P.journal){const s=(M.themes[parId.get(l.i).t]??={n:0,ok:0,nt:0,ms:0});s.n++;if(l.ok)s.ok++;if(l.ok&&l.t!=null&&l.m<3){s.nt++;s.ms+=l.t}}
  garder();envoyer();
  const ratees=P.journal.filter(l=>!l.ok),lentes=P.journal.filter(l=>l.lent);
  const titre={'gagnée':'Tu as gagné l\'émission','perdu en finale':`Il t'a manqué ${BUT-P.finale} bonne${BUT-P.finale>1?'s':''} réponse${BUT-P.finale>1?'s':''} en finale`,'éliminé en qualifications':'Tu es éliminé dès les qualifications','éliminé sur le thème':`Tu es éliminé sur le thème ${P.theme}`}[issue];
  scene.innerHTML=`<div class="pile"><h2>${esc(titre)}</h2><div class="bilan"><div><b>${P.points}</b><span>points</span></div><div><b>${bons}/${P.journal.length}</b><span>bonnes réponses</span></div><div><b>${moyenne(P.journal)}</b><span>pour buzzer, en moyenne</span></div></div>
  <button class="go" id="re">Rejouer une émission</button>
  ${ratees.length?`<h2>À retenir</h2><div class="liste">${ratees.map(l=>{const q=parId.get(l.i);return `<article><p>${esc(q.q)}</p><b>${esc(q.r)}</b>${blocChaine(q)}</article>`}).join('')}</div>`:''}
  ${lentes.length?`<h2>Tu savais, mais lentement</h2><div class="liste">${lentes.map(l=>{const q=parId.get(l.i);return `<article><p>${esc(q.q)}</p><b>${esc(q.r)}, ${(l.t/1000).toFixed(1).replace('.',',')} s</b></article>`}).join('')}</div>`:''}
  <button class="lien" id="acc">Revenir à l'accueil</button></div>`;
  $('#re').onclick=commencer;$('#acc').onclick=accueil;window.scrollTo(0,0)}

function parThemes(){const t=Object.entries(M.themes).filter(([,s])=>s.n>=3).sort((a,b)=>b[1].ok/b[1].n-a[1].ok/a[1].n);
  return t.length?`<h2>Par thème</h2><div class="pt">${t.map(([n,s])=>`<div><b>${esc(n)}</b><span>${s.ok} sur ${s.n}${s.nt?', '+(s.ms/s.nt/1000).toFixed(1).replace('.',',')+' s':''}</span><u><i style="width:${s.ok/s.n*100}%"></i></u></div>`).join('')}</div>`:''}

function resultats(){const e=M.emissions,d=e.slice(-12),mx=Math.max(1,...d.map(x=>x.points));
  scene.innerHTML=`<div class="pile"><h2>Mes émissions</h2><p>Points marqués, de la plus ancienne à la plus récente</p><div class="histo">${d.map(x=>`<i style="height:${Math.max(3,x.points/mx*100)}%" title="${x.points} points"></i>`).join('')}</div>
  ${parThemes()}<h2>Le détail</h2><div class="liste">${[...e].reverse().slice(0,20).map(x=>`<article><b>${x.points} points, ${esc(x.issue==='gagnée'?'émission gagnée':x.issue)}</b><p>Le ${new Date(x.le).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}. ${x.bons} bonnes réponses sur ${x.total}${x.moy==='0 s'?'':', buzzer en '+esc(x.moy)}.</p></article>`).join('')}</div><button class="go" id="acc">Revenir à l'accueil</button></div>`;$('#acc').onclick=accueil;window.scrollTo(0,0)}
function ecranConnexion(message=''){scene.innerHTML=`<div class="accueil">${decor(false)}<h1>Le Pupitre</h1><p>Connecte-toi avec ton compte Éclats, le même que pour Wikideck.</p>
  <form class="connexion" id="cx"><label for="mel">E-mail<input id="mel" type="email" autocomplete="username" required></label><label for="mdp">Mot de passe<input id="mdp" type="password" autocomplete="current-password" required></label><button class="go">Se connecter</button></form><p role="alert">${esc(message)}</p></div>`;
  $('#cx').onsubmit=async e=>{e.preventDefault();const b=$('#cx button');b.disabled=true;b.textContent='Connexion en cours';
    try{await connexion($('#mel').value.trim(),$('#mdp').value);demarrer()}catch(x){ecranConnexion(x.message==='Invalid login credentials'?'E-mail ou mot de passe incorrect.':'Connexion impossible : '+x.message)}}}

async function demarrer(){
  if(!estConnecte())return ecranConnexion();
  scene.innerHTML='<div class="pile"><h2>Le Pupitre</h2><p role="status">Chargement des questions</p></div>';
  try{Q=await charger();parId=new Map(Q.map(q=>[q.i,q]));accueil()}
  catch(e){if(!estConnecte())return ecranConnexion('Ta session a expiré, reconnecte-toi.');
    scene.innerHTML=`<div class="pile"><h2>Les questions n'ont pas pu être chargées</h2><p>${esc(e.message)}</p><button class="go" id="re">Réessayer</button></div>`;$('#re').onclick=demarrer}}

if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
demarrer();
