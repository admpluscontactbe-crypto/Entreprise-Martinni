// Bureau isométrique en pixel art (QGOffice), repris de la maquette « QG Bureau » d'Alexandre Tazerre.
// Isolé dans une fonction : ses noms internes (render, pick, rect…) ne touchent pas le tableau de bord.
// Aucun appel réseau, aucun token : il dessine seulement ce que le journal local indique.
(function(){
'use strict';
const QGO_CSS=".qgo{--q-bg:var(--bg,#242321);--q-sf:var(--surface,#2c2b28);--q-sf2:var(--surface2,#34322f);--q-line:var(--line,#45423d);--q-tx:var(--text,#f0eee9);--q-mu:var(--muted,#b4b0a8);--q-or:var(--orange,#d97757);--q-or2:var(--orange2,#ed9878);--q-obg:var(--orange-bg,#493026);--q-r:var(--radius,14px);\n display:flex;gap:12px;width:100%;height:100%;min-height:420px;background:var(--q-bg);color:var(--q-tx);font:13px/1.35 Inter,system-ui,sans-serif;box-sizing:border-box}\n.qgo *{box-sizing:border-box}\n.qgo-tabs{display:flex;flex-direction:column;gap:6px;flex:none;width:58px}\n.qgo-tabs button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 0;border:1px solid var(--q-line);background:var(--q-sf);color:var(--q-mu);border-radius:12px;cursor:pointer;font:600 10px Inter,system-ui,sans-serif;transition:.15s}\n.qgo-tabs button i{font-style:normal;font-size:18px}\n.qgo-tabs button:hover:not(:disabled){background:var(--q-sf2);color:var(--q-tx)}\n.qgo-tabs button.on{background:var(--q-obg);border-color:var(--q-or);color:var(--q-or2)}\n.qgo-tabs button:disabled{opacity:.35;cursor:not-allowed}\n.qgo-stage{position:relative;flex:1;min-width:0;overflow:hidden;border:1px solid var(--q-line);border-radius:var(--q-r);background:var(--q-sf);touch-action:none}\n.qgo-stage canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges;display:block}\n.qgo-stage.swap canvas{animation:qgoSw .35s ease-out}\n@keyframes qgoSw{from{opacity:.2;transform:translateY(8px)}to{opacity:1;transform:none}}\n.qgo-labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}\n.qgo-labels>div{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform}\n.lb{font:600 11px Inter,system-ui,sans-serif;padding:3px 8px;border-radius:999px;background:rgba(29,28,26,.82);color:var(--q-tx,#f0eee9);border:1px solid rgba(255,255,255,.12);display:flex;align-items:center;gap:5px;backdrop-filter:blur(2px)}\n.lb i{font-style:normal}.lb.room.on{background:var(--q-or,#d97757);color:#fff}\n.lb.ag b{width:7px;height:7px;border-radius:50%;display:inline-block}\n.qgo-hint{position:absolute;left:10px;bottom:8px;font-size:11px;color:#fff;background:rgba(29,28,26,.6);padding:3px 8px;border-radius:8px;pointer-events:none;opacity:.8}\n.qgo-zoom{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:4px}\n.qgo-zoom button{width:30px;height:30px;border-radius:9px;border:1px solid var(--q-line);background:rgba(44,43,40,.92);color:var(--q-tx);font-size:15px;cursor:pointer}\n.qgo-zoom button:hover{background:var(--q-sf2)}\n.qgo-panel{flex:none;width:240px;overflow:auto;border:1px solid var(--q-line);border-radius:var(--q-r);background:var(--q-sf);padding:10px;display:flex;flex-direction:column;gap:6px}\n.qgo-panel h4{margin:2px 4px 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--q-mu);display:flex;justify-content:space-between}\n.qgo-panel button{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:var(--q-sf2);border:1px solid transparent;color:var(--q-tx);padding:7px 9px;border-radius:11px;cursor:pointer;font:inherit}\n.qgo-panel button:hover{border-color:var(--q-line)}.qgo-panel button.on{border-color:var(--q-or);background:var(--q-obg)}\n.qgo-panel b{flex:none;width:9px;height:9px;border-radius:50%}\n.qgo-panel span{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.qgo-panel small{display:block;font-weight:400;color:var(--q-mu);font-size:11px;overflow:hidden;text-overflow:ellipsis}\n.qgo-panel em{flex:none;font-style:normal;font-size:11px;color:var(--q-mu)}\n@media(max-width:900px){.qgo-panel{display:none}}\n\n.lb.pop{background:var(--q-or,#d97757);color:#fff;border-color:transparent;animation:qgoPop .35s cubic-bezier(.2,1.6,.4,1)}\n@keyframes qgoPop{from{opacity:0;margin-top:10px}to{opacity:1;margin-top:0}}\n.qgo-panel em{text-align:right;line-height:1.25}";
'use strict';
/* ================= CONSTANTES ================= */
const HW=12,HH=6,GX=21,GY=16,OX=16*HW+50,OY=120,WW=OX+GX*HW+60,WH=470;
const P=(x,y,z=0)=>[OX+(x-y)*HW,OY+(x+y)*HH-z];
const OUT='#1c1633',DAY0=8,DAY1=19,HSEC=10;
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>{n=+n;if(n!==n)return'0';if(!isFinite(n))return n>0?'∞':'−∞';const a=Math.abs(n);if(a<1e6)return Math.round(n).toLocaleString('fr-FR');
 for(const[v,u]of[[1e15,'Qa'],[1e12,'Bn'],[1e9,'Md'],[1e6,'M']])if(a>=v){const x=n/v,ax=Math.abs(x);if(ax>=1e3&&v===1e15)break;return(ax>=100?Math.round(x):ax>=10?x.toFixed(1):x.toFixed(2)).toString().replace('.',',')+u;}
 return n.toExponential(1).replace('.',',').replace('e+','e');};

/* ================= SALLES (d'après les captures) ================= */
const ROOMS=[
{id:'dg',name:'Direction générale',ic:'building',cx:0,cy:0,cap:3,cost:0,kind:'glass',col:'#d9a63c',floor:'#a9693a',floor2:'#9a5d33',wall:'#d6ecee',shirt:'#e0b04a',roles:['comptable'],eff:'Coordination (+10 % vitesse si le patron est au poste)'},
{id:'direction',name:'Direction',ic:'compass',cx:1,cy:0,cap:3,cost:0,kind:'office',col:'#ef8a5c',floor:'#f6b08b',floor2:'#f1a47c',wall:'#e9784b',shirt:'#f2956a',roles:['secucyber','oldguard','stagiaire'],eff:'Sécurité & consignes'},
{id:'veille',name:'Veille & Rédaction',ic:'file',cx:2,cy:0,cap:3,cost:0,kind:'office',col:'#4a90e2',floor:'#86b4ef',floor2:'#7aa9e8',wall:'#3b7bd0',shirt:'#4a90e2',roles:['chercheurweb','technicien'],eff:'Recherche & rédaction'},
{id:'reunion',name:'Salle de réunion',ic:'calendar',cx:3,cy:0,cap:0,cost:1200,kind:'meet',col:'#8c95a8',floor:'#c9cfd9',floor2:'#bfc6d2',wall:'#d9e3ea',shirt:'#8c95a8',roles:[],eff:'+1 mission simultanée, +5 % vitesse'},
{id:'academie',name:'Académie',ic:'cap',cx:0,cy:1,cap:4,cost:600,kind:'office',col:'#3fa89b',floor:'#7fd0c4',floor2:'#72c6ba',wall:'#4fb5a7',shirt:'#3fa89b',roles:['*'],eff:'Formations : monte les agents de niveau'},
{id:'cafe',name:"Café d'Hector",ic:'cup',cx:1,cy:1,cap:0,cost:0,kind:'cafe',col:'#c27c45',floor:'#ead9b5',floor2:'#dcc79a',wall:'#c27c45',shirt:'#c27c45',roles:[],eff:'Pause : remonte le moral'},
{id:'finance',name:'Finance & Admin',ic:'coins',cx:2,cy:1,cap:4,cost:800,kind:'office',col:'#6677dd',floor:'#929fec',floor2:'#8895e6',wall:'#5666cc',shirt:'#6677dd',roles:['comptable','technicien'],eff:'−10 % de charges quotidiennes'},
{id:'box',name:'Box & pause',ic:'phone',cx:3,cy:1,cap:0,cost:900,kind:'lounge',col:'#9a7fd6',floor:'#c7b6ee',floor2:'#bda9e8',wall:'#8a6fc8',shirt:'#9a7fd6',roles:[],eff:'Soigne les agents malades 2× plus vite'},
{id:'communaute',name:'Communauté',ic:'chat',cx:0,cy:2,cap:3,cost:500,kind:'office',col:'#5cb85c',floor:'#93dc87',floor2:'#86d27a',wall:'#4aa34a',shirt:'#5cb85c',roles:['technicien','designeur'],eff:'+réputation passive, posts viraux'},
{id:'studio',name:'Studio',ic:'film',cx:1,cy:2,cap:4,cost:0,kind:'office',col:'#8b5cf6',floor:'#b8a2f5',floor2:'#ae96f1',wall:'#7a4be0',shirt:'#8b5cf6',roles:['designeur','coop-designeur'],eff:'Création visuelle'},
{id:'growth',name:'Growth',ic:'trend',cx:2,cy:2,cap:4,cost:700,kind:'office',col:'#e0527f',floor:'#f48db0',floor2:'#ee7fa5',wall:'#d04472',shirt:'#e0527f',roles:['chercheurweb','designeur','codeur'],eff:'+10 % de récompenses, plus d\'offres'},
{id:'produits',name:'Produits',ic:'puzzle',cx:3,cy:2,cap:4,cost:0,kind:'office',col:'#f2a33a',floor:'#f9c875',floor2:'#f6be66',wall:'#e8922a',shirt:'#f2a33a',roles:['codeur','coop-codeur'],eff:'Développement'}
];
ROOMS.forEach(r=>{r.x0=r.cx*5+1;r.y0=r.cy*5+1;r.x1=r.x0+4;r.y1=r.y0+4;});
const RM=Object.fromEntries(ROOMS.map(r=>[r.id,r]));

/* ================= RÔLES (ton équipe « entreprise ») ================= */
const ROLES={
'patron':{cmd:'/patron',lab:'Chef de cabinet',d:'Confie une tâche à toute l\'équipe. Il organise, coordonne, arbitre, et finit par un compte rendu terminé par FINI.',ic:'briefcase'},
'comptable':{cmd:'/comptable',lab:'Comptable',d:'Estime le coût d\'une tâche et te fait choisir le budget de tokens.',ic:'calc'},
'codeur':{cmd:'/codeur',lab:'Codeur',d:'Écrit ou corrige du code propre, rapide et sûr.',ic:'code'},
'designeur':{cmd:'/designeur',lab:'Designeur',d:'Crée des interfaces et des visuels impressionnants.',ic:'palette'},
'coop-codeur':{cmd:'/coop-codeur',lab:'Co-codeur',d:'Chasse les bugs et vérifie que l\'interface fonctionne.',ic:'bug'},
'coop-designeur':{cmd:'/coop-designeur',lab:'Co-designeur',d:'Repère les défauts visuels : couleurs, placement, lisibilité.',ic:'search'},
'technicien':{cmd:'/technicien',lab:'Technicienne',d:'Rédige lettres, e-mails et règlements, met en forme, numérise et copie fidèlement Word, Excel, PDF, TXT, Markdown, Access.',ic:'file'},
'secucyber':{cmd:'/secucyber',lab:'Cybersécurité',d:'Audite et sécurise ton application : failles, tests contrôlés, corrections prouvées.',ic:'shield'},
'oldguard':{cmd:'/oldguard',lab:'Bibliothécaire',d:'Met tes consignes au clair et les range dans une bibliothèque Markdown réutilisable.',ic:'book'},
'chercheurweb':{cmd:'/chercheurweb',lab:'Chercheuse web',d:'Cherche sur le web en tous genres, recoupe les sources et cite ses liens.',ic:'globe'},
'stagiaire':{cmd:'/stagiaire',lab:'Stagiaire',d:'Le stagiaire : petites tâches simples, toujours sur le modèle le plus léger.',ic:'user'}
};
/* correspondance rôle -> défaut qu'il corrige */
const FIXES={'coop-codeur':'bug','coop-designeur':'ui','chercheurweb':'halluc','secucyber':'vuln'};
const FLAW={bug:{n:'bug',p:'bugs',pen:15},ui:{n:'défaut visuel',p:'défauts visuels',pen:10},halluc:{n:'hallucination',p:'hallucinations',pen:13},vuln:{n:'faille',p:'failles',pen:16}};

const START=[
{name:'Manager Martinni',role:'patron',room:'dg',model:'chatgpte',eff:2,skin:'#e8b48c',hair:'#3a2a20',acc:'tie',hs:0},
{name:'Illir-RMMMG',role:'comptable',room:'dg',model:'mistrale',eff:1,skin:'#c98e62',hair:'#1a1a22',acc:'glasses',hs:0},
{name:'Batman',role:'secucyber',room:'direction',model:'claudius',eff:2,skin:'#e8b48c',hair:'#14121c',acc:'mask',hs:3},
{name:'VeilleGarde',role:'oldguard',room:'direction',model:'deepseak',eff:1,skin:'#f1c9a4',hair:'#b8b8c8',acc:'glasses',hs:0},
{name:'slave',role:'stagiaire',room:'direction',model:'nano',eff:0,skin:'#d9a07a',hair:'#7a4a22',acc:'cap',hs:3},
{name:'Web smicard',role:'chercheurweb',room:'veille',model:'perplexite',eff:1,skin:'#8a5a3a',hair:'#2a1a12',acc:'glasses',hs:1},
{name:'Lucie DELESCAILLE',role:'technicien',room:'veille',model:'chatgpte',eff:1,skin:'#f1c9a4',hair:'#c0622a',acc:'bun',hs:2},
{name:'PablooPicassoo',role:'designeur',room:'studio',model:'gemini',eff:1,skin:'#e8b48c',hair:'#2b1b3a',acc:'beret',hs:0},
{name:'Sous-fifre',role:'coop-designeur',room:'studio',model:'mistrale',eff:1,skin:'#a8704a',hair:'#10101a',acc:'none',hs:3},
{name:'ParlonsCyber',role:'codeur',room:'produits',model:'deepseak',eff:1,skin:'#d9a07a',hair:'#3a2a20',acc:'headset',hs:3},
{name:'SMIC-boy',role:'coop-codeur',room:'produits',model:'grokk',eff:1,skin:'#f1c9a4',hair:'#7a3a1a',acc:'none',hs:3}
];



/* ================= V6 · 5 étages ================= */
let CURFL=1,PF=1;
const FLOORS=[null,
 {n:'Rez-de-chaussée',ic:'home',cost:0},
 {n:'Étage 2 · Innovation',ic:'flask',cost:3000},
 {n:'Étage 3 · Business',ic:'handshake',cost:7000},
 {n:'Étage 4 · Expertise',ic:'shield',cost:14000},
 {n:'Étage 5 · Sommet',ic:'crown',cost:28000}];
(function(){
 const R=(fl,id,name,ic,cx,cy,cap,cost,kind,col,fa,fb,wall,roles,eff)=>({id,name,ic,cx,cy,cap,cost,kind,col,floor:fa,floor2:fb,wall,shirt:col,roles,eff,fl});
 const N=[
 R(2,'labo','Labo R&D','flask',1,0,4,1500,'office','#22b8cf','#8eeaf5','#7fdff0','#12a3b9',['codeur','coop-codeur'],'+2 % vitesse globale'),
 R(2,'atelier','Atelier IA','robot',2,0,4,1800,'office','#7950f2','#b9a3ff','#ae96fb','#6a3fe0',['codeur','designeur'],'+2 % vitesse globale'),
 R(2,'serveurs','Salle serveurs','monitor',1,1,3,2200,'glass','#37b24d','#a6e8b0','#98e0a3','#c9eed0',['technicien'],'+2 % vitesse globale'),
 R(2,'demo','Salle de démo','film',2,1,0,1600,'meet','#f59f00','#ffe19a','#ffd980','#e9edf0',[],'+2 % de récompenses'),
 R(3,'juridique','Juridique','scale',1,0,3,2500,'office','#e8590c','#ffb98a','#ffab75','#d9480f',['oldguard','technicien'],'+2 % de récompenses'),
 R(3,'commercial','Commercial','handshake',2,0,4,2800,'office','#f03e3e','#ff9c9c','#ff8e8e','#e03131',['chercheurweb','designeur'],'+2 % de récompenses'),
 R(3,'partenaires','Partenariats','globe',1,1,4,3000,'office','#1c7ed6','#8fc4f5','#80baf0','#1971c2',['chercheurweb','comptable'],'+2 % de récompenses'),
 R(3,'comite','Comité','calendar',2,1,0,2400,'meet','#845ef7','#cfc0fb','#c5b3fa','#e6ecf5',[],'+2 % de récompenses'),
 R(4,'data','Data Lab','chart',1,0,4,3600,'office','#12b886','#8ae6cb','#7bdfc0','#0ca678',['chercheurweb','coop-codeur'],'+2 % vitesse globale'),
 R(4,'secu','Centre sécurité','shield',2,0,3,3900,'glass','#fa5252','#ffa8a8','#ff9a9a','#ffe3e3',['secucyber','coop-codeur'],'+2 % vitesse globale'),
 R(4,'cafe4','Cafétéria','cup',1,1,0,2600,'cafe','#d9822b','#f2e4c4','#dcc596','#d9822b',[],'Pause café gourmande'),
 R(4,'zen','Salle zen','leaf',2,1,0,3000,'lounge','#be4bdb','#e2b6f5','#d9a6f1','#ae3ec9',[],'Soigne vite'),
 R(5,'conseil','Salle du conseil','building',1,0,0,5000,'meet','#c92a2a','#f0b4b4','#e8a4a4','#f1f3f5',[],'+3 % de récompenses'),
 R(5,'penthouse','Penthouse','crown',2,0,3,6000,'glass','#e6b422','#ffe28a','#ffd76a','#fff4cf',['patron','comptable'],'+3 % vitesse globale'),
 R(5,'rooftop','Rooftop','sun',1,1,0,4500,'lounge','#f06595','#fcc2d7','#faa2c1','#f06595',[],'Moral au top'),
 R(5,'observatoire','Observatoire','eye',2,1,4,5500,'office','#4263eb','#a5b4fc','#97a8f9','#3b5bdb',['*'],'+3 % vitesse globale')];
 for(const r of ROOMS)r.fl=1;
 for(const r of N){r.x0=r.cx*5+1;r.y0=r.cy*5+1;r.x1=r.x0+4;r.y1=r.y0+4;ROOMS.push(r);RM[r.id]=r;}
 /* rangées centrées : étages 2-5 occupent deux rangées pour plus de place */
})();
const FLR=[null,1,2,3,4,5].map((_,f)=>f?ROOMS.filter(r=>r.fl===f):null);
const flOpen=n=>n===1||!!(S&&S.fls&&S.fls[n]);
const upOpen=()=>S?ROOMS.filter(r=>r.fl>1&&S.open[r.id]).length:0;

let S={open:{},agents:[],npcs:[],fls:{1:1,2:1,3:1,4:1,5:1}};


/* ================= MOTEUR PIXEL-ART ISOMÉTRIQUE ================= */
const cv=document.createElement('canvas'),cx=cv.getContext('2d');
let Z=2,camX=0,camY=0,VW=100,VH=100;
const bgc=document.createElement('canvas');bgc.width=WW;bgc.height=WH;
const ITEMS=[];const CACHE={};

function hex2rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function shade(h,f){const[r,g,b]=hex2rgb(h);const k=f<1?v=>v*f:v=>v+(255-v)*(f-1);const t=v=>Math.max(0,Math.min(255,Math.round(k(v)))).toString(16).padStart(2,'0');return'#'+t(r)+t(g)+t(b);}
function mixc(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return'#'+A.map((v,i)=>Math.round(v*(1-t)+B[i]*t).toString(16).padStart(2,'0')).join('');}
function poly(c,pts,col){let y0=1e9,y1=-1e9;for(const p of pts){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}c.fillStyle=col;const n=pts.length;for(let y=Math.round(y0);y<Math.round(y1);y++){const yc=y+.5;let xa=1e9,xb=-1e9;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc)){const x=a[0]+(yc-a[1])*(b[0]-a[0])/(b[1]-a[1]);if(x<xa)xa=x;if(x>xb)xb=x;}}if(xb>xa){const l=Math.round(xa),r=Math.round(xb);if(r>l)c.fillRect(l,y,r-l,1);}}}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function disc(c,x,y,r,col){c.fillStyle=col;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.55));c.fillRect(Math.round(x-w),Math.round(y+j),w*2+1,1);}}
function outline(cvs,col){const c=cvs.getContext('2d'),w=cvs.width,h=cvs.height,im=c.getImageData(0,0,w,h),d=im.data,src=new Uint8ClampedArray(d),[r,g,b]=hex2rgb(col||OUT);const A=(x,y)=>x<0||y<0||x>=w||y>=h?0:src[(y*w+x)*4+3];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(src[i+3]<30&&(A(x-1,y)>90||A(x+1,y)>90||A(x,y-1)>90||A(x,y+1)>90)){d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;}}c.putImageData(im,0,0);}
function spr(key,w,h,ox,oy,fn,out){if(CACHE[key])return CACHE[key];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,ox,oy);if(out!==false)outline(c);return CACHE[key]={c,ox,oy};}
function prism(c,ox,oy,X,Y,Z0,dx,dy,h,top,lf,rt){const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];
 if(rt)poly(c,[p(X+dx,Y,Z0),p(X+dx,Y+dy,Z0),p(X+dx,Y+dy,Z0+h),p(X+dx,Y,Z0+h)],rt);
 if(lf)poly(c,[p(X,Y+dy,Z0),p(X+dx,Y+dy,Z0),p(X+dx,Y+dy,Z0+h),p(X,Y+dy,Z0+h)],lf);
 if(top)poly(c,[p(X,Y,Z0+h),p(X+dx,Y,Z0+h),p(X+dx,Y+dy,Z0+h),p(X,Y+dy,Z0+h)],top);}
function box(c,ox,oy,X,Y,Z0,dx,dy,h,col){prism(c,ox,oy,X,Y,Z0,dx,dy,h,shade(col,1.22),col,shade(col,.78));}

/* ---------- sprites de mobilier ---------- */
const NAVY='#2b2352';
function wallSpr(axis,h,col,glass){return spr('w'+axis+h+col+glass,18,h+12,axis==='x'?3:15,h+2,(c,ox,oy)=>{
 const lf=glass?'rgba(214,238,240,.62)':col,rt=glass?'rgba(190,222,226,.55)':shade(col,.8);
 if(axis==='x')prism(c,ox,oy,0,-.1,0,1,.2,h,NAVY,lf,rt);else prism(c,ox,oy,-.1,0,0,.2,1,h,NAVY,lf,rt);
 if(!glass){const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];if(axis==='x')poly(c,[p(0,.1,h-3),p(1,.1,h-3),p(1,.1,h-1),p(0,.1,h-1)],shade(col,1.18));else poly(c,[p(.1,0,h-3),p(.1,1,h-3),p(.1,1,h-1),p(.1,0,h-1)],shade(col,1.05));}
 else{const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];if(axis==='x')poly(c,[p(.46,.1,0),p(.54,.1,0),p(.54,.1,h),p(.46,.1,h)],NAVY);else poly(c,[p(.1,.46,0),p(.1,.54,0),p(.1,.54,h),p(.1,.46,h)],NAVY);}
});}
function deskSpr(col,wood){return spr('desk'+col+wood,50,46,14,24,(c,ox,oy)=>{
 const leg='#4a4a5c';for(const[x,y]of[[.05,.05],[2.33,.05],[.05,.83],[2.33,.83]])box(c,ox,oy,x,y,0,.12,.12,8,leg);
 const t=wood?'#8b5a33':'#f6f1e2';prism(c,ox,oy,0,0,8,2.5,1,2,shade(t,1.1),shade(t,.86),shade(t,.7));
 // ordinateurs & écrans
 for(const x of[.3,1.55]){box(c,ox,oy,x,.1,10,.55,.1,7,'#3a3a4c');box(c,ox,oy,x+.04,.1,10.8,.46,.12,5,'#3a6fb4');}
 for(const x of[.3,1.55]){box(c,ox,oy,x,.8,10,.55,.1,7,'#2c2c3c');box(c,ox,oy,x+.04,.8,10.8,.46,.12,5,'#4fd1e8');box(c,ox,oy,x+.12,.86,11.6,.28,.14,1.2,'#d8fbff');}
 box(c,ox,oy,.95,.35,10,.4,.3,5,shade(col,.95));box(c,ox,oy,2.0,.45,10,.4,.3,4,shade(col,1.1));
 box(c,ox,oy,1.1,.12,10,.18,.12,2,'#e7c350');
});}
function chairSpr(t){return spr('ch'+t,20,26,8,18,(c,ox,oy)=>{
 box(c,ox,oy,.22,.22,0,.08,.08,3,'#2a2a3c');
 prism(c,ox,oy,0,0,3,.5,.5,2,'#53536e','#3a3a52','#2c2c40');
 if(t==='b')prism(c,ox,oy,0,-.04,5,.5,.1,8,'#4a4a64','#34344c','#2a2a3c');else prism(c,ox,oy,0,.44,5,.5,.1,8,'#4a4a64','#3a3a52','#2c2c40');
});}
function boardSpr(){return spr('board',24,36,3,26,(c,ox,oy)=>{
 box(c,ox,oy,.05,.02,0,.08,.05,6,'#4a4a5c');box(c,ox,oy,1.05,.02,0,.08,.05,6,'#4a4a5c');
 prism(c,ox,oy,0,0,5,1.2,.07,15,'#ffffff','#fbfaf4','#d0cec4');
 const cols=['#ffb347','#7ec8ff','#9be07a','#ff8fb0','#ffe066','#7ec8ff'];let k=0;
 for(const[x,z]of[[.12,15],[.45,16],[.78,14],[.2,10.5],[.55,11],[.9,10]])box(c,ox,oy,x,.07,5+z-2,.16,.012,3,cols[k++]);
});}
function plantSpr(){return spr('plant',24,34,12,27,(c,ox,oy)=>{
 box(c,ox,oy,0,0,0,.34,.34,6,'#c8743c');
 const bx=ox+0,by=oy+(.34)*HH-6;
 disc(c,bx-4,by-4,5,'#4aa83f');disc(c,bx+5,by-5,5,'#4aa83f');disc(c,bx,by-10,6,'#58b94a');disc(c,bx-1,by-9,4,'#6fd05a');
 for(const[x,y]of[[-5,-5],[5,-6],[0,-11],[-1,-3]]){rect(c,bx+x-1,by+y,3,1,'#a4ee88');rect(c,bx+x,by+y-1,1,3,'#a4ee88');}
});}
function treeSpr(k){return spr('tree'+k,34,48,17,42,(c,ox,oy)=>{
 if(k==='pine'){box(c,ox,oy,0,0,0,.25,.25,8,'#7a4a2a');const bx=ox,by=oy+1;for(let i=0;i<3;i++){const w=13-i*3,yy=by-9-i*8;poly(c,[[bx,yy-12],[bx+w,yy],[bx-w,yy]],i%2?'#2f8a4f':'#3a9a58');poly(c,[[bx,yy-12],[bx+w,yy],[bx,yy]],'#2b7a46');}}
 else{box(c,ox,oy,0,0,0,.25,.25,10,'#7a4a2a');const bx=ox,by=oy-8;disc(c,bx-6,by-2,8,'#4aa83f');disc(c,bx+7,by-3,8,'#4aa83f');disc(c,bx,by-10,10,'#58b94a');disc(c,bx-2,by-12,6,'#6fd05a');for(const[x,y]of[[-7,-3],[6,-4],[0,-12],[-2,3]]){rect(c,bx+x-1,by+y,3,1,'#a4ee88');rect(c,bx+x,by+y-1,1,3,'#a4ee88');}}
});}
function bushSpr(){return spr('bush',16,12,8,9,(c)=>{disc(c,5,6,3,'#4aa83f');disc(c,10,6,3,'#58b94a');disc(c,8,4,3,'#6fd05a');rect(c,8,3,2,1,'#a4ee88');});}
function counterSpr(){return spr('counter',60,48,12,28,(c,ox,oy)=>{
 prism(c,ox,oy,0,0,0,3,.8,9,'#f3ead0','#c27c45','#9a5f30');
 for(let i=1;i<5;i++){const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];poly(c,[p(i*.6,.8,1),p(i*.6+.05,.8,1),p(i*.6+.05,.8,8),p(i*.6,.8,8)],'#8a5226');}
 box(c,ox,oy,.2,.15,9,.55,.5,8,'#3a3a4c');box(c,ox,oy,.28,.2,13,.2,.1,2,'#e04b3a');
 box(c,ox,oy,1.0,.15,9,.5,.45,7,'#e04b3a');box(c,ox,oy,1.7,.2,9,.4,.4,3,'#f2c14e');
 box(c,ox,oy,2.3,.2,9,.35,.35,4,'#cfd5e6');
});}
function fridgeSpr(){return spr('fridge',24,44,10,32,(c,ox,oy)=>{box(c,ox,oy,0,0,0,.75,.7,24,'#f4f6fa');const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];poly(c,[p(.12,.7,13),p(.62,.7,13),p(.62,.7,14),p(.12,.7,14)],'#9aa3b8');});}
function vendSpr(){return spr('vend',24,44,6,32,(c,ox,oy)=>{box(c,ox,oy,0,0,0,.7,.6,22,'#d63a35');box(c,ox,oy,.1,.58,8,.4,.06,10,'#ffd6a0');box(c,ox,oy,.14,.6,3,.3,.06,2,'#1c1633');});}
function tableSpr(){return spr('stable',30,30,12,22,(c,ox,oy)=>{box(c,ox,oy,.4,.4,0,.1,.1,7,'#4a4a5c');prism(c,ox,oy,0,0,7,.9,.9,1.5,'#ffffff','#e7e2d6','#cfc9bb');box(c,ox,oy,.3,.25,8.5,.18,.18,2,'#3a3a4c');});}
function stoolSpr(){return spr('stool',16,16,8,12,(c,ox,oy)=>{box(c,ox,oy,0,0,0,.34,.34,5,'#e05a4f');});}
function sofaSpr(){return spr('sofa',50,40,10,26,(c,ox,oy)=>{prism(c,ox,oy,0,0,0,1.9,.8,6,'#e69a62','#d0743c','#a85a2a');prism(c,ox,oy,0,0,6,1.9,.22,7,'#e69a62','#c46a34','#a85a2a');prism(c,ox,oy,0,.22,6,.2,.58,3,'#e69a62','#c46a34','#a85a2a');prism(c,ox,oy,1.7,.22,6,.2,.58,3,'#e69a62','#c46a34','#a85a2a');});}
function pingSpr(){return spr('ping',44,34,12,22,(c,ox,oy)=>{box(c,ox,oy,.1,.1,0,.1,.1,7,'#3a3a4c');box(c,ox,oy,1.5,.1,0,.1,.1,7,'#3a3a4c');box(c,ox,oy,.1,.8,0,.1,.1,7,'#3a3a4c');box(c,ox,oy,1.5,.8,0,.1,.1,7,'#3a3a4c');prism(c,ox,oy,0,0,7,1.7,.95,1.5,'#3fa860','#2e8a4a','#256f3c');box(c,ox,oy,.82,0,8.5,.05,.95,3,'#f2f2f2');});}
function boothSpr(){return spr('booth',24,52,8,40,(c,ox,oy)=>{box(c,ox,oy,0,0,0,.8,.8,28,'#f4f2fa');prism(c,ox,oy,0,0,28,.8,.8,3,'#b7a0f0','#8b6fd0','#7358b8');box(c,ox,oy,.1,.78,8,.6,.05,16,'#a8d8f0');});}
function screenSpr(kind){return spr('scr'+kind,30,34,4,28,(c,ox,oy)=>{
 prism(c,ox,oy,0,0,0,1.5,.08,16,'#1c2438','#1a2438','#10162a');
 if(kind==='bars'){let k=0;for(const h of[4,7,5,9,6]){box(c,ox,oy,.14+k*.25,.08,2,.15,.012,h,'#4fe08a');k++;}}
 else{const p=(x,y,z)=>[ox+(x-y)*HW,oy+(x+y)*HH-z];poly(c,[p(.1,.09,5),p(.5,.09,9),p(.9,.09,7),p(1.4,.09,13),p(1.4,.09,12),p(.9,.09,6),p(.5,.09,8),p(.1,.09,4)],'#ff5d5d');}
});}
function ovalSpr(){return spr('oval',64,40,14,24,(c,ox,oy)=>{box(c,ox,oy,.5,.45,0,.15,.15,7,'#4a4a5c');box(c,ox,oy,1.7,.45,0,.15,.15,7,'#4a4a5c');prism(c,ox,oy,0,0,7,2.4,1.2,2,'#f2f4f7','#b9c0cc','#98a1b1');box(c,ox,oy,.4,.2,9,.35,.25,2,'#2c2c3c');box(c,ox,oy,1.4,.5,9,.35,.25,2,'#2c2c3c');box(c,ox,oy,.9,.7,9,.4,.3,2,'#4fd1e8');});}
function padlockSpr(){return spr('lock',14,16,7,10,(c)=>{rect(c,4,1,6,3,'#c9c3d8');rect(c,3,3,2,5,'#c9c3d8');rect(c,9,3,2,5,'#c9c3d8');rect(c,2,7,10,7,'#f2c14e');rect(c,6,9,2,3,'#7a5a14');});}

/* ---------- personnages ---------- */
function charSpr(o){
 const key='c'+[o.skin,o.hair,o.shirt,o.acc,o.hs,o.dir,o.pose,o.fr|0,o.sick?1:0,o.tint||'',o.arm||'',o.blink?1:0].join('|');
 return spr(key,18,28,9,o.pose==='sit'?19:24,(c)=>{
  const sk=o.sick?'#b6dd92':o.skin,hr=o.hair,sh=o.acc==='mask'?'#2e2e44':o.shirt,pt='#2e2a55',front=o.dir==='f',dx=1;
  const X=(x,y,w,h,col)=>rect(c,x+dx,y+1,w,h,col);
  /* jambes */
  const wf=o.pose==='walk'?(o.fr|0)&3:-1,spread=wf>=0&&(wf&1)===0?1:0,swL=wf<0?0:[0,1,0,-1][wf];
  if(o.pose!=='sit'){const lL=wf===3?1:0,lR=wf===1?1:0;
   X(5-spread,18-lL,2,4-(lL?0:0)-(lL?1:0)+(lL?0:0),pt);X(9+spread,18-lR,2,4-(lR?1:0),pt);
   X(4-spread,lL?20:21,3,1,OUT);X(9+spread,lR?20:21,3,1,OUT);}
  /* cape */
  if(o.acc==='mask'){X(2,11,2,8,'#14121c');X(12,11,2,8,'#14121c');}
  /* corps */
  X(4,11,8,7,sh);
  if(o.arm==='drink'){X(3,12,1,4,sh);X(3,15,1,2,sk);const up=(o.fr|0)&1;X(12,up?9:12,1,up?5:4,sh);X(12,up?8:15,1,up?1:2,sk);if(up){X(13,6,2,3,'#f4f4f4');X(13,6,2,1,'#8b5a33');}else{X(13,14,2,3,'#f4f4f4');X(13,14,2,1,'#8b5a33');}}
  else if(o.arm==='stretch'){X(2,5,1,8,sh);X(13,5,1,8,sh);X(2,4,1,1,sk);X(13,4,1,1,sk);}
  else if(o.pose==='sit'){X(3,12,1,4,sh);X(12,12,1,4,sh);}
  else{X(3,12-swL,1,4,sh);X(12,12+swL,1,4,sh);X(3,15-swL,1,2,sk);X(12,15+swL,1,2,sk);}
  X(4,17,8,1,shade(sh,.78));
  if(o.pose==='sit'&&front&&o.arm!=='stretch'){const ty=o.arm==='type'?(o.fr|0)&1:0;X(3,16-ty,2,1,sk);X(11,15+ty,2,1,sk);if(o.arm==='type'){X(4,15,1,1,sh);X(11,15,1,1,sh);}}
  if(o.pose==='sit'&&!front&&o.arm==='type'){const ty=(o.fr|0)&1;X(2,13+ty,1,3,sh);X(13,14-ty,1,3,sh);}
  /* tête */
  X(4,3,8,8,sk);X(7,11,2,1,shade(sk,.82));
  if(front){
   X(5,6,6,5,sk);
   X(6,o.blink?9:8,1,o.blink?1:2,'#1a1424');X(9,o.blink?9:8,1,o.blink?1:2,'#1a1424');X(7,10,2,1,'#b5614a');
   if(!o.sick){X(5,10,1,1,shade(sk,.9));}
  }
  /* cheveux */
  const hs=o.hs|0;
  if(front){X(4,3,8,3,hr);X(4,6,1,2,hr);X(11,6,1,2,hr);
   if(hs===1||hs===2){X(3,5,1,7,hr);X(12,5,1,7,hr);}
   if(hs===3){X(4,2,2,1,hr);X(7,1,2,2,hr);X(10,2,2,1,hr);}
   if(hs===2||o.acc==='bun'){X(6,1,4,2,hr);}
  }else{X(4,3,8,7,hr);if(hs===1||hs===2||o.acc==='bun'){X(3,5,1,8,hr);X(12,5,1,8,hr);X(4,10,8,3,hr);}if(hs===3){X(4,2,2,1,hr);X(7,1,2,2,hr);X(10,2,2,1,hr);}if(o.acc==='bun')X(6,1,4,2,hr);}
  /* V5 détails */
  X(4,12,1,5,shade(sh,.86));X(11,12,1,5,shade(sh,.8));X(5,12,2,1,shade(sh,1.18));
  X(4,17,8,1,'#1c1633');X(7,17,2,1,'#e7c350');
  if(o.pose!=='sit'){X(5-spread,21,2,1,'#f4f4f8');X(9+spread,21,2,1,'#f4f4f8');}
  if(front){X(6,11,4,1,shade(sh,1.3));X(7,11,2,1,shade(sk,.8));
   X(5,13,1,3,'#2a2a44');X(5,16,2,2,'#ffffff');X(5,16,2,1,'#5ad0b5');
   X(6,o.blink?9:7,2,1,shade(hr,.75));X(9,o.blink?9:7,2,1,shade(hr,.75));
   if(!o.blink){X(6,8,1,1,'#ffffff');X(9,8,1,1,'#ffffff');}
   X(8,9,1,1,shade(sk,.8));X(10,9,1,1,shade(sk,.9));X(11,8,1,1,shade(sk,.94));
   X(7,10,2,1,o.sick?'#7aa05a':'#b5614a');}
  else{X(5,12,6,1,shade(sh,.92));X(6,14,4,1,shade(sh,.85));X(7,15,2,1,shade(sh,1.15));}
  X(5,3,3,1,shade(hr,1.5));X(9,3,1,1,shade(hr,1.35));X(4,5,1,1,shade(hr,.7));X(11,5,1,1,shade(hr,.7));
  /* accessoires */
  const a=o.acc;
  if(a==='tie'&&front){X(7,11,2,6,'#f2c14e');}
  if(a==='glasses'&&front){X(5,7,2,1,'#3a3050');X(9,7,2,1,'#3a3050');X(7,7,2,1,'#6a6090');}
  if(a==='mask'){X(4,2,8,1,'#14121c');X(4,3,8,5,'#14121c');X(5,1,2,1,'#14121c');X(9,1,2,1,'#14121c');if(front){X(6,7,1,1,'#f4f4ff');X(9,7,1,1,'#f4f4ff');}}
  if(a==='beret'){X(3,2,9,2,'#d6455d');X(6,1,2,1,'#d6455d');}
  if(a==='cap'){X(3,2,9,2,'#3a8fd6');if(front)X(3,4,9,1,'#2a6fb0');}
  if(a==='headset'){X(3,5,1,4,'#1c1633');X(12,5,1,4,'#1c1633');if(front){X(11,9,2,1,'#1c1633');X(3,4,10,1,'#1c1633');}}
 },true);
}

/* ---------- construction de la scène ---------- */
function add(sp,x,y,d,ex){const[px,py]=P(x,y);ITEMS.push({sp,px:px-sp.ox,py:py-sp.oy+(ex||0),d});}
function seatOf(r,i){const b=r.x0+r.y0;return i<2?{x:r.x0+(i?2.85:1.35),y:r.y0+1.3,dir:'f',d:b+2.4}:{x:r.x0+(i===3?2.85:1.35),y:r.y0+3.2,dir:'b',d:b+4.3};}
function buildRoom0(r){
 const open=!!S.open[r.id],base=r.x0+r.y0,wc=open?r.wall:mixc(r.wall,'#9d97ad',.6),glass=open&&(r.kind==='glass'||r.kind==='meet');
 if(r.kind!=='cafe'){
  for(let i=0;i<4;i++)add(wallSpr('x',14,wc,glass),r.x0+i,r.y0,r.x0+i+1+r.y0+.1);
  for(let j=0;j<4;j++)add(wallSpr('y',14,wc,glass),r.x0,r.y0+j,r.x0+.1+r.y0+j+1);
  for(let i=0;i<4;i++)if(i!==1)add(wallSpr('x',5,wc,glass),r.x0+i,r.y1,r.x0+i+1+r.y1+.1);
  for(let j=0;j<4;j++)add(wallSpr('y',5,wc,glass),r.x1,r.y0+j,r.x1+.1+r.y0+j+1);
 }
 if(!open){add(padlockSpr(),r.x0+2,r.y0+2,base+4,-6);return;}
 const k=r.kind;
 if(k==='office'||k==='glass'){
  add(deskSpr(r.shirt,r.id==='dg'),r.x0+.75,r.y0+1.8,base+4);
  const n=r.cap;for(let i=0;i<n;i++){const s=seatOf(r,i);add(chairSpr(s.dir==='f'?'b':'f'),s.x-.25,s.y-.25,s.dir==='f'?s.d-.1:s.d+.05);}
  if(r.id==='dg')add(screenSpr('bars'),r.x0+2.2,r.y0+.25,base+1.2,-2);
  else add(boardSpr(),r.x0+2.5,r.y0+.2,base+1.1);
  add(plantSpr(),r.x0+3.35,r.y0+2.9,base+6.25);
  if(r.id!=='dg')add(plantSpr(),r.x0+.2,r.y0+3.3,base+3.5);
 }else if(k==='meet'){
  add(screenSpr('line'),r.x0+2.0,r.y0+.25,base+1.2,-2);
  add(ovalSpr(),r.x0+.8,r.y0+1.3,base+4);
  for(const[x,y,t]of[[1.4,.95,'b'],[2.5,.95,'b'],[1.4,2.95,'f'],[2.5,2.95,'f']])add(chairSpr(t),r.x0+x-.25,r.y0+y-.25,base+(t==='b'?2.3:4.3));
  add(plantSpr(),r.x0+3.35,r.y0+2.9,base+6.25);
 }else if(k==='cafe'){
  add(counterSpr(),r.x0+.3,r.y0+.1,base+1.4);add(fridgeSpr(),r.x0+3.2,r.y0+.15,base+2.2);
  add(vendSpr(),r.x0+3.3,r.y0+1.5,base+3.2);
  for(const[x,y]of[[.6,2.0],[2.1,2.6]]){add(tableSpr(),r.x0+x,r.y0+y,base+x+y+1.2);}
  for(const[x,y]of[[.35,2.0],[1.5,2.1],[1.95,2.55],[3.0,2.7]])add(stoolSpr(),r.x0+x,r.y0+y,base+x+y+.6);
  add(plantSpr(),r.x0+.15,r.y0+3.3,base+3.5);
 }else if(k==='lounge'){
  add(sofaSpr(),r.x0+.4,r.y0+.45,base+2.6);add(pingSpr(),r.x0+1.2,r.y0+2.2,base+4.2);
  add(boothSpr(),r.x0+3.0,r.y0+.2,base+3.6);add(boothSpr(),r.x0+3.0,r.y0+1.3,base+4.7);
  add(plantSpr(),r.x0+.2,r.y0+3.3,base+3.5);
 }
}
function roomSpots(id){const r=RM[id];
 if(r.kind==='cafe')return[{x:r.x0+.75,y:r.y0+1.65},{x:r.x0+1.75,y:r.y0+1.8},{x:r.x0+2.3,y:r.y0+2.2},{x:r.x0+3.1,y:r.y0+2.2},{x:r.x0+1.4,y:r.y0+3.0},{x:r.x0+2.6,y:r.y0+3.3}];
 if(r.kind==='lounge')return[{x:r.x0+.7,y:r.y0+1.65},{x:r.x0+1.6,y:r.y0+1.65},{x:r.x0+2.5,y:r.y0+1.65},{x:r.x0+.8,y:r.y0+3.3}];
 return[{x:r.x0+.5,y:r.y0+2.1}];}
function buildIsland(){
 const c=bgc.getContext('2d');c.clearRect(0,0,WW,WH);
 const xs=0,ys=0,xe=GX,ye=GY;poly(c,[P(xs,ye),P(xe,ye),P(xe,ye,-5),P(xs,ye,-5)],'#cdb87f');poly(c,[P(xe,ys),P(xe,ye),P(xe,ye,-5),P(xe,ys,-5)],'#b39d68');
 /* sol du bâtiment */
 const tile=(x,y,col)=>poly(c,[P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],col);
 for(let x=0;x<GX;x++)for(let y=0;y<GY;y++)tile(x,y,(x+y)%2?'#efdcb2':'#e7d1a3');
 for(const r of FLR[CURFL]){const open=S.open[r.id];
  for(let x=r.x0;x<r.x1;x++)for(let y=r.y0;y<r.y1;y++){
   let col;if(!open)col=(x+y)%2?shade(mixc(r.floor,'#bdb7c9',.6),1):shade(mixc(r.floor2,'#b3adc0',.6),1);
   else if(r.kind==='cafe')col=((x+(y>>0))%2)?'#f2e4c4':'#dcc596';
   else col=(x+y)%2?r.floor:r.floor2;
   tile(x,y,col);}
  if(open&&r.id==='dg'){const cxx=r.x0+2,cyy=r.y0+2.3;poly(c,[P(cxx-1.3,cyy-.9),P(cxx+1.3,cyy-.9),P(cxx+1.3,cyy+.9),P(cxx-1.3,cyy+.9)],'#7a2a22');poly(c,[P(cxx-1.1,cyy-.75),P(cxx+1.1,cyy-.75),P(cxx+1.1,cyy+.75),P(cxx-1.1,cyy+.75)],'#d9a63c');poly(c,[P(cxx-.95,cyy-.6),P(cxx+.95,cyy-.6),P(cxx+.95,cyy+.6),P(cxx-.95,cyy+.6)],'#b3342f');}
  if(open&&r.kind==='meet'){const cxx=r.x0+2,cyy=r.y0+2.1;poly(c,[P(cxx-1.5,cyy-1),P(cxx+1.5,cyy-1),P(cxx+1.5,cyy+1),P(cxx-1.5,cyy+1)],'#aab2c0');}
 }
 /* finitions : grain du sol, occlusion ambiante, ombres portées, flaques de lumière */
 {const H=(x,y,k)=>{const v=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return v-Math.floor(v);};
  for(let x=0;x<GX;x++)for(let y=0;y<GY;y++){const[ax,ay]=P(x+.5,y+.5);for(let k=0;k<3;k++){const px=ax+Math.round((H(x,y,k)-.5)*14),py=ay-1+Math.round((H(x,y,k+9)-.5)*5);rect(c,px,py,1,1,H(x,y,k+3)>.5?'rgba(255,255,255,.16)':'rgba(60,40,20,.10)');}}
  const sh='rgba(28,22,51,.17)',strip=(x0,y0,x1,y1,col)=>poly(c,[P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],col||sh);
  strip(0,0,GX,.45,'rgba(28,22,51,.2)');strip(0,0,.45,GY,'rgba(28,22,51,.14)');
  for(const r of FLR[CURFL]){if(!S.open[r.id])continue;
   if(r.kind!=='cafe'){strip(r.x0,r.y0,r.x1,r.y0+.5);strip(r.x0,r.y0,r.x0+.5,r.y1,'rgba(28,22,51,.12)');}
   for(const f of FURN[r.kind]||[]){const X0=r.x0+f[0],Y0=r.y0+f[1],X1=r.x0+f[2],Y1=r.y0+f[3];strip(X0+.05,Y0+.05,X1+.28,Y1+.22,'rgba(28,22,51,.2)');}}
  for(let k=0;k<7;k++){const a=1+k*3,b=a+1.4;poly(c,[P(a,.45),P(b,.45),P(b+1.6,2.2),P(a+1.6,2.2)],'rgba(255,250,215,.16)');}
  for(let k=0;k<5;k++){const a=.9+k*3.1,b=a+1.4;poly(c,[P(.45,a),P(.45,b),P(2.2,b+1.6),P(2.2,a+1.6)],'rgba(255,250,215,.13)');}
 }
 /* bordure du sol */
 for(let x=0;x<GX;x++){const[a,b]=P(x,GY);rect(c,a,b,12,1,'#c9b387');}
 /* murs extérieurs */
 const WHt=34;
 prism(c,OX,OY,0,-.25,0,GX,.25,WHt,NAVY,'#f2e2b7','#d9c898');prism(c,OX,OY,0,-.25,WHt-3,GX,.25,3,'#4a3f7a','#3a2f66','#2f2656');
 prism(c,OX,OY,-.25,0,0,.25,GY,WHt,NAVY,'#f2e2b7','#e6d2a0');prism(c,OX,OY,-.25,0,WHt-3,.25,GY,3,'#4a3f7a','#3a2f66','#2f2656');
 poly(c,[P(0,0,0),P(GX,0,0),P(GX,0,4),P(0,0,4)],'#d9c48f');poly(c,[P(0,0,0),P(0,GY,0),P(0,GY,4),P(0,0,4)],'#cdb87f');
 for(let k=0;k<7;k++){const a=1+k*3,b=a+1.4;
  poly(c,[P(a-.1,0,15),P(b+.1,0,15),P(b+.1,0,29),P(a-.1,0,29)],'#fffaf0');poly(c,[P(a,0,17),P(b,0,17),P(b,0,27),P(a,0,27)],'#a8dcf0');poly(c,[P(a,0,17),P(a+.5,0,17),P(a+.9,0,27),P(a+.4,0,27)],'#c6ecf8');poly(c,[P(a+.7,0,17),P(a+.78,0,17),P(a+1.1,0,27),P(a+1.02,0,27)],'#eefaff');}
 for(let k=0;k<5;k++){const a=.9+k*3.1,b=a+1.4;
  poly(c,[P(0,a-.1,15),P(0,b+.1,15),P(0,b+.1,29),P(0,a-.1,29)],'#fffaf0');poly(c,[P(0,a,17),P(0,b,17),P(0,b,27),P(0,a,27)],'#a8dcf0');poly(c,[P(0,a,17),P(0,a+.5,17),P(0,a+.9,27),P(0,a+.4,27)],'#c6ecf8');}
 c.save();{const[tx,ty]=P(0,9.5,14);c.setTransform(1,-.5,0,1,tx,ty);c.font='bold 8px Inter,system-ui,sans-serif';c.fillStyle='#c9b783';c.textBaseline='middle';c.fillText(CURFL>1?'QUARTIER GÉNÉRAL · ÉTAGE '+CURFL:'QUARTIER GÉNÉRAL',0,0);}c.restore();
}
function buildScene(){
 ITEMS.length=0;buildIsland();
 for(const r of FLR[CURFL])buildRoom(r);
 const T=[['pine',.4,GY+1.3],['tree',3.5,GY+1.0],['bush',6,GY+1.6],['pine',8.5,GY+1.5],['tree',12,GY+1.1],['bush',15,GY+1.5],['tree',18,GY+1.2],['tree',GX+1.3,GY+1.1],
  ['pine',GX+1.3,13],['bush',GX+1.6,10.5],['tree',GX+1.1,7.5],['pine',GX+1.4,4],['bush',GX+1.5,1.5],['bush',-.4,12],['tree',-.2,14.4],['bush',2,GY+1.9],['bush',10,GY+1.9],['bush',GX+1.9,15]];
 if(false)for(const[k,x,y]of T)add(k==='bush'?bushSpr():treeSpr(k),x,y,x+y+.5,k==='bush'?2:0);
 ITEMS.sort((a,b)=>a.d-b.d);
}

/* ---------- rendu ---------- */
let CLOUD=null;
function cloud(){return CLOUD||(CLOUD=spr('cloud',44,18,0,0,(c)=>{disc(c,10,11,6,'#fff');disc(c,20,8,8,'#fff');disc(c,31,11,6,'#fff');rect(c,6,12,32,5,'#fff');rect(c,6,16,32,2,'#e6d6f6');},false));}
function drawSky(t){cx.clearRect(0,0,VW,VH);return;
 const n=16;for(let i=0;i<n;i++){const f=i/(n-1),r=Math.round(180+f*52),g=Math.round(155+f*30),b=Math.round(224-f*14);cx.fillStyle=`rgb(${r},${g},${b})`;cx.fillRect(0,Math.floor(i*VH/n),VW,Math.ceil(VH/n)+1);}
 const my=Math.round(WH-18-camY);
 for(const[col,par,amp,ph,off]of[['#a994d8',.35,26,0,0],['#9580c6',.55,18,2.2,10]]){cx.fillStyle=col;for(let x=0;x<VW;x+=3){const wx=x+camX*par;const h=amp+Math.abs(Math.sin(wx/46+ph))*amp*.9+Math.sin(wx/17+ph)*4;cx.fillRect(x,Math.round(my-h+off),3,VH);}}
 const cl=cloud();for(const[x0,y0,sp,pl]of[[40,70,3,.5],[300,150,2.2,.4],[160,300,2.6,.6],[430,320,3,.5],[60,400,2,.45]]){const ww=WW+120;let x=((x0+t*sp-camX*pl)%ww+ww)%ww-60;cx.drawImage(cl.c,Math.round(x),Math.round(y0-camY*pl));}
}
function blit(sp,x,y,flip){if(flip){cx.save();cx.translate(Math.round(x),0);cx.scale(-1,1);cx.drawImage(sp.c,-sp.ox,Math.round(y-sp.oy));cx.restore();}else cx.drawImage(sp.c,Math.round(x-sp.ox),Math.round(y-sp.oy));}
function agentRender(a,t){
 const seated=a.state==='sit'&&a.seat;let px,py,d,pose,dir,flip=false,z=0;
 if(seated){[px,py]=P(a.seat.x,a.seat.y);d=a.seat.d;pose='sit';dir=a.seat.dir;z=5;}
 else{[px,py]=P(a.x,a.y);d=a.x+a.y+.3;const mv=a.state==='walk'&&!a.waiting;pose=mv?'walk':(a.state==='rest'?'sit':'stand');dir=(a.mx+a.my>=-.001)?'f':'b';flip=(a.mx-a.my)<0;if(a.state==='rest'){z=3;}}
 if(!mv_ok(a))return null;
 return{d,fn:()=>{const R=RM[a.room]||{shirt:'#888'};
  const walking=pose==='walk',typing=seated&&a.busy&&a.sick<=0&&!(a.down>0),drink=a.state==='break';
  const fr=walking?(Math.floor(a.ph||0)&3):typing?(Math.floor(t*6+a.id)&1):drink?(Math.floor(t*.7+a.id)%3===0?1:0):0;
  const idle=!walking&&!typing,blink=(((t*1+a.id*1.7)%4.2)<.14),stretch=seated&&!a.busy&&a.sick<=0&&(((t+a.id*3.1)%11)<1.1);
  const sp=charSpr({skin:a.skin,hair:a.hair,shirt:a.npc?a.shirt:R.shirt,acc:a.acc,hs:a.hs,dir,pose,fr,sick:a.sick>0,arm:typing?'type':drink?'drink':stretch?'stretch':'',blink});
  const bob=walking&&(fr&1)?1:(idle&&!seated&&((Math.floor(t*1.5+a.id)&1))?1:0);
  if(!seated){cx.fillStyle='rgba(28,22,51,.22)';cx.fillRect(Math.round(px-4),Math.round(py-z),8,2);}
  blit(sp,px,py-z-bob,flip);
  const hy=py-z-bob-(pose==='sit'?19:25);
  if(a.sick>0){rect(cx,px-1,hy-3,3,1,'#6bd36b');rect(cx,px,hy-4,1,3,'#6bd36b');if(Math.floor(t*2)&1)rect(cx,px+4,hy-1,2,1,'#fff');}
  else if(a.down>0){rect(cx,px-1,hy-4,3,1,'#ffd23f');rect(cx,px-2,hy-3,3,1,'#ffd23f');rect(cx,px-1,hy-2,2,1,'#ffd23f');rect(cx,px-1,hy-1,2,1,'#ffd23f');}
  else if(a.busy&&seated){const ph=Math.floor(t*3)%3;for(let i=0;i<3;i++)rect(cx,px-4+i*3,hy-2,2,i===ph?2:1,'#fff');}
  if(a.warn){rect(cx,px+4,hy-6,3,6,'#ff5a5a');rect(cx,px+5,hy-6,1,4,'#fff');rect(cx,px+5,hy-1,1,1,'#fff');}
 }};
}
function mv_ok(a){return a.vis!==false&&(a.fl||1)===CURFL;}
function render(t){
 cx.imageSmoothingEnabled=false;
 drawSky(t);
 cx.drawImage(bgc,Math.round(-camX),Math.round(-camY));
 const list=[];for(const it of ITEMS)list.push(it);
 for(const a of S.agents){const r=agentRender(a,t);if(r)list.push(r);}
 for(const a of S.npcs){const r=agentRender(a,t);if(r)list.push(r);}
 list.sort((p,q)=>p.d-q.d);
 const ox=-Math.round(camX),oy=-Math.round(camY);
 for(const it of list){if(it.sp){const x=it.px+ox,y=it.py+oy;if(x>VW||y>VH||x<-70||y<-60)continue;cx.drawImage(it.sp.c,x,y);}else{cx.save();cx.translate(ox,oy);it.fn();cx.restore();}}
}


/* ================= V5 · détails du mobilier (écrans, claviers, mugs, plantes, tableaux, cadres, horloges) ================= */
const PXp=(c,ox,oy,x,y,z,col,w,h)=>{const a=Math.round(ox+(x-y)*HW),b=Math.round(oy+(x+y)*HH-z);rect(c,a,b,w||1,h||1,col);};
function screenLines(c,ox,oy,x,y,z,len,seed,rows){const pal=['#ffffff','#ffd166','#7bd88f','#1b3a5a','#ff8fb0','#b9a6ff'];let s=seed;
 for(let r=0;r<(rows||3);r++){let xx=x+.04+((s=(s*9301+49297)%233280)/233280)*.06;const n=3+((s=(s*9301+49297)%233280)%4);
  for(let i=0;i<n&&xx<x+len;i++){const w=1+((s=(s*9301+49297)%233280)%2),col=pal[(s=(s*9301+49297)%233280)%pal.length];PXp(c,ox,oy,xx,y,z-r*1.5,col,w,1);xx+=.07*(w+1);}}}
function deskSpr(col,wood){return spr('desk2'+col+wood,56,50,16,26,(c,ox,oy)=>{
 const leg='#4a4a5c';for(const[x,y]of[[.05,.05],[2.33,.05],[.05,.83],[.1,.83]])box(c,ox,oy,x,y,0,.12,.12,8,leg);
 /* caisson à tiroirs */
 box(c,ox,oy,1.75,.06,0,.7,.85,8,wood?'#6f4727':'#c9c4d6');
 for(const z of[2.5,5.5])PXp(c,ox,oy,2.1,.91,z,'#2a2438',3,1);
 const t=wood?'#8b5a33':'#f6f1e2';prism(c,ox,oy,0,0,8,2.5,1,2,shade(t,1.12),shade(t,.86),shade(t,.7));
 /* reflet du plateau */
 PXp(c,ox,oy,.1,1,9.2,shade(t,1.25),12,1);
 /* écrans */
 for(const x of[.3,1.55]){box(c,ox,oy,x,.1,10,.55,.1,7,'#3a3a4c');box(c,ox,oy,x+.04,.1,10.8,.46,.12,5,'#3a6fb4');}
 let sd=(col.charCodeAt(1)||7)*13;
 for(const x of[.3,1.55]){box(c,ox,oy,x,.8,10,.55,.1,7,'#2c2c3c');box(c,ox,oy,x+.04,.8,10.8,.46,.12,5,'#17324a');screenLines(c,ox,oy,x+.05,.93,15,.4,sd+=17,4);box(c,ox,oy,x+.2,.8,8.8,.14,.14,1.4,'#2c2c3c');}
 /* claviers, souris */
 for(const x of[.28,1.53]){box(c,ox,oy,x,.45,10,.42,.2,.8,'#e8e8f0');for(let i=0;i<4;i++)PXp(c,ox,oy,x+.06+i*.09,.65,10.9,'#aab0c4',1,1);box(c,ox,oy,x+.5,.5,10,.1,.14,.8,'#1c1633');}
 /* objets de bureau */
 box(c,ox,oy,.95,.35,10,.4,.3,5,shade(col,.95));box(c,ox,oy,.97,.37,15,.36,.26,.5,shade(col,1.25));
 box(c,ox,oy,2.0,.5,10,.4,.3,3.5,shade(col,1.1));
 box(c,ox,oy,1.1,.12,10,.18,.12,2,'#e7c350');
 box(c,ox,oy,2.15,.78,10,.13,.13,3.2,'#e05a4f');PXp(c,ox,oy,2.3,.9,12,'#e05a4f',1,2);
 box(c,ox,oy,.78,.55,10,.2,.16,.5,'#fff');box(c,ox,oy,.8,.57,10.5,.2,.16,.5,'#f2f0e6');
 /* lampe */
 box(c,ox,oy,2.3,.12,10,.1,.1,1,'#2a2438');box(c,ox,oy,2.33,.14,11,.03,.03,6,'#2a2438');box(c,ox,oy,2.22,.1,17,.26,.12,1.8,'#f2c14e');
 /* post-it sur l'écran */
 PXp(c,ox,oy,.36,.93,12,'#ffe066',2,2);PXp(c,ox,oy,1.62,.93,14,'#ff8fb0',2,2);
});}
function chairSpr(t){return spr('ch2'+t,22,30,9,20,(c,ox,oy)=>{
 /* pied étoilé + roulettes */
 for(const[x,y]of[[-.05,.25],[.5,.25],[.22,-.05],[.22,.55],[.12,.45]])box(c,ox,oy,x+.02,y,0,.1,.08,1.5,'#1c1633');
 box(c,ox,oy,.22,.22,1.5,.08,.08,3,'#2a2a3c');
 /* assise */
 prism(c,ox,oy,0,0,3,.5,.5,2.2,'#6a6a8c','#4a4a68','#3a3a54');PXp(c,ox,oy,.05,.5,5,'#8a8ab0',6,1);
 /* accoudoirs */
 box(c,ox,oy,-.04,.05,5,.05,.4,3,'#2a2a3c');box(c,ox,oy,.49,.05,5,.05,.4,3,'#2a2a3c');
 /* dossier + appuie-tête */
 if(t==='b'){prism(c,ox,oy,0,-.04,5.2,.5,.1,8,'#58587a','#3a3a52','#2c2c40');box(c,ox,oy,.1,-.05,13,.3,.08,2.5,'#7a7aa8');}
 else{prism(c,ox,oy,0,.44,5.2,.5,.1,8,'#58587a','#3e3e5a','#2c2c40');box(c,ox,oy,.1,.46,13,.3,.08,2.5,'#7a7aa8');}
});}
function boardSpr(){return spr('board2',28,40,3,30,(c,ox,oy)=>{
 box(c,ox,oy,.05,.02,0,.08,.05,6,'#4a4a5c');box(c,ox,oy,1.05,.02,0,.08,.05,6,'#4a4a5c');
 prism(c,ox,oy,0,0,5,1.2,.07,16,'#ffffff','#fbfaf4','#d0cec4');
 box(c,ox,oy,0,0,4.5,1.2,.1,1,'#8a8aa0');
 const cols=['#ffb347','#7ec8ff','#9be07a','#ff8fb0','#ffe066','#7ec8ff'];let k=0;
 for(const[x,z]of[[.1,15],[.45,16],[.8,15],[.2,10.5]])box(c,ox,oy,x,.07,5+z-2,.16,.012,3,cols[k++]);
 /* mini graphique + gribouillis */
 for(let i=0;i<4;i++)box(c,ox,oy,.55+i*.13,.07,6.5,.08,.012,2+i*1.6,['#e5484d','#3fb98a','#3b6fe0','#f2c14e'][i]);
 PXp(c,ox,oy,.12,.08,10,'#7a7a90',8,1);PXp(c,ox,oy,.12,.08,8.5,'#7a7a90',5,1);
 box(c,ox,oy,1.0,.07,6.5,.05,.02,1.2,'#e5484d');
});}
function plantSpr(){return spr('plant2',26,38,13,30,(c,ox,oy)=>{
 box(c,ox,oy,0,0,0,.34,.34,6,'#c8743c');box(c,ox,oy,-.03,-.03,6,.4,.4,1.5,'#e08a4a');box(c,ox,oy,.04,.04,7.5,.26,.26,.6,'#3a2616');
 const bx=ox,by=oy+(.34)*HH-7;
 disc(c,bx-5,by-3,5,'#3d9a3a');disc(c,bx+6,by-4,5,'#3d9a3a');disc(c,bx,by-9,6,'#4aa83f');disc(c,bx-3,by-8,4,'#58b94a');disc(c,bx+3,by-12,4,'#58b94a');disc(c,bx-1,by-13,3,'#6fd05a');
 for(const[x,y]of[[-6,-4],[5,-6],[0,-11],[-2,-3],[3,-14],[-4,-9]]){rect(c,bx+x-1,by+y,3,1,'#a4ee88');rect(c,bx+x,by+y-1,1,3,'#a4ee88');}
 for(const[x,y]of[[-6,0],[7,-1],[2,-2]])rect(c,bx+x,by+y,2,1,'#2d7a30');
});}
function frameSpr(k){return spr('frame'+k,22,26,3,22,(c,ox,oy)=>{
 prism(c,ox,oy,0,0,0,.7,.05,9,'#f7f2e4','#6b4a2e','#4f3520');
 const p=(x,z)=>[ox+(x)*HW,oy+(x)*HH-z];
 const cols=[['#ffd166','#7ec8ff','#4aa83f'],['#ff8fb0','#b9a6ff','#fff'],['#e5484d','#f2c14e','#1c1633']][k%3];
 for(let i=0;i<3;i++){const[a,b]=p(.1+i*.18,2+i*1.5);rect(c,Math.round(a),Math.round(b),2,3,cols[i]);}
 const[a,b]=p(.08,6);rect(c,Math.round(a),Math.round(b),8,1,cols[0]);
});}
function clockSpr(){return spr('clock',16,22,3,18,(c,ox,oy)=>{const p=(x,z)=>[ox+x*HW,oy+x*HH-z];const[a,b]=p(.3,5);
 disc(c,Math.round(a)+2,Math.round(b),5,'#1c1633');disc(c,Math.round(a)+2,Math.round(b),4,'#f7f2e4');rect(c,Math.round(a)+2,Math.round(b)-3,1,4,'#1c1633');rect(c,Math.round(a)+2,Math.round(b),3,1,'#1c1633');rect(c,Math.round(a)+1,Math.round(b)+1,1,1,'#e5484d');});}
function menuSpr(){return spr('menu',26,28,3,22,(c,ox,oy)=>{prism(c,ox,oy,0,0,0,1.0,.05,12,'#2a3a2e','#2a3a2e','#1c2a20');box(c,ox,oy,-.04,-.02,0,1.08,.09,1,'#8b5a33');
 for(let i=0;i<3;i++)PXp(c,ox,oy,.12,.06,3+i*2.6,i===1?'#f2c14e':'#eef5ee',9-i*2,1);PXp(c,ox,oy,.2,.06,10.5,'#ff8fb0',3,1);});}
function rugSpr(){return null;}
/* décor dans chaque salle ouverte */
function buildRoom(r){buildRoom0(r);if(!S.open[r.id])return;const base=r.x0+r.y0,k=r.kind;
 if(k==='office'||k==='glass'){add(frameSpr(r.x0%3),r.x0+.9,r.y0+.12,base+1.2,-9);add(clockSpr(),r.x0+1.7,r.y0+.12,base+1.3,-14);}
 else if(k==='meet'){add(frameSpr(1),r.x0+.7,r.y0+.12,base+1.2,-9);add(clockSpr(),r.x0+3.2,r.y0+.12,base+1.3,-14);}
 else if(k==='lounge'){add(frameSpr(2),r.x0+2.4,r.y0+.12,base+1.2,-9);add(clockSpr(),r.x0+1.2,r.y0+.12,base+1.3,-14);}
}


/* ================= Pathfinding : grille de collision (murs + meubles), A* et lissage ================= */
const CS=.125,NXC=Math.ceil((GX+1)/CS),NYC=Math.ceil((GY+1)/CS);
let GRID=null,G=null,NEAR=null;const GRIDS={};
function useFl(f){f=f||1;PF=f;if(!GRIDS[f])GRIDS[f]=buildGrid(f);GRID=G=GRIDS[f].g;NEAR=GRIDS[f].n;}
/* meubles : rectangles locaux [x0,y0,x1,y1] par type de salle (mêmes dimensions que les sprites) */
const FURN={
 office:[[.75,1.8,3.25,2.8],[3.35,2.9,3.8,3.35],[.2,3.3,.65,3.75]],
 glass:[[.75,1.8,3.25,2.8],[3.35,2.9,3.8,3.35],[.2,3.3,.65,3.75]],
 meet:[[.8,1.3,3.2,2.5],[3.35,2.9,3.8,3.35]],
 cafe:[[.3,.1,3.3,.9],[3.2,.15,3.95,.85],[3.3,1.5,4,2.1],[.6,2.0,1.5,2.9],[2.1,2.6,3,3.5],[.15,3.3,.6,3.75]],
 lounge:[[.4,.45,2.3,1.25],[1.2,2.2,2.9,3.1],[3.0,.2,3.8,1.0],[3.0,1.3,3.8,2.1],[.2,3.3,.65,3.75]]
};
function buildGrid(f){f=f||PF;
 const g=new Uint8Array(NXC*NYC);
 const blk=(x0,y0,x1,y1)=>{for(let j=Math.max(0,Math.floor(y0/CS));j<Math.min(NYC,Math.ceil(y1/CS));j++)for(let i=Math.max(0,Math.floor(x0/CS));i<Math.min(NXC,Math.ceil(x1/CS));i++)g[j*NXC+i]=1;};
 const t=.16,m=.1;
 for(const r of FLR[f]){
  if(r.kind!=='cafe'){
   const ts=.3;blk(r.x0-t,r.y0-t,r.x0+t,r.y1+ts);blk(r.x0-t,r.y0-t,r.x1+ts,r.y0+t);blk(r.x1-t,r.y0-t,r.x1+ts,r.y1+ts);
   blk(r.x0-t,r.y1-t,r.x0+1,r.y1+ts);blk(r.x0+2,r.y1-t,r.x1+ts,r.y1+ts);}
  for(const f of FURN[r.kind]||[])blk(r.x0+f[0]-m,r.y0+f[1]-m,r.x0+f[2]+m,r.y0+f[3]+m);
 }
 const NR=new Uint8Array(NXC*NYC);NEAR=NR;for(let j=1;j<NYC-1;j++)for(let i=1;i<NXC-1;i++){if(g[j*NXC+i])continue;let n=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(g[(j+dj)*NXC+i+di])n=1;NR[j*NXC+i]=n;}return{g,n:NR};}
const cellOf=(x,y)=>[clamp(Math.floor(x/CS),0,NXC-1),clamp(Math.floor(y/CS),0,NYC-1)];
const isBlk=(x,y)=>{if(!GRID)useFl(PF);const[i,j]=cellOf(x,y);return G[j*NXC+i]===1;};
const isBlkS=(x,y)=>{if(!GRID)useFl(PF);const[i,j]=cellOf(x,y);return GRID[j*NXC+i]===1;};
function freeCell(i,j){if(G[j*NXC+i]===0)return[i,j];
 for(let r=1;r<10;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<NXC&&b<NYC&&G[b*NXC+a]===0)return[a,b];}
 return[i,j];}
function los(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.01)return true;const n=Math.ceil(d/.08),nx=-dy/d*.1,ny=dx/d*.1;
 for(let k=0;k<=n;k++){const x=a.x+dx*k/n,y=a.y+dy*k/n;if(isBlk(x,y)||isBlk(x+nx,y+ny)||isBlk(x-nx,y-ny))return false;}return true;}
function findPath(from,to,self){const p=findPathD(from,to,self,true)||findPathD(from,to,self,false);return p||doorRoute(from,to);}
function findPathD(from,to,self,useDyn){
 if(!GRID)useFl(PF);
 const dyn=GRID.slice();if(useDyn&&typeof S!=='undefined'&&S&&S.agents)for(const o of S.agents){if(o===self||o.state!=='sit'||!o.seat||(o.fl||1)!==PF)continue;for(let j=Math.floor((o.seat.y-.2)/CS);j<Math.ceil((o.seat.y+.2)/CS);j++)for(let i=Math.floor((o.seat.x-.2)/CS);i<Math.ceil((o.seat.x+.2)/CS);i++)if(i>=0&&j>=0&&i<NXC&&j<NYC)dyn[j*NXC+i]=1;}
 G=dyn;try{return findPath0(from,to);}finally{G=GRID;}}
function findPath0(from,to){
 const[si,sj]=freeCell(...cellOf(from.x,from.y)),[gi,gj]=freeCell(...cellOf(to.x,to.y));
 const W=NXC,N=NXC*NYC,gs=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
 const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,s=i;if(l<heap.length&&heap[l][0]<heap[s][0])s=l;if(r<heap.length&&heap[r][0]<heap[s][0])s=r;if(s===i)break;[heap[s],heap[i]]=[heap[i],heap[s]];i=s;}}return top;};
 const h=(i,j)=>{const dx=Math.abs(i-gi),dy=Math.abs(j-gj);return(dx+dy)+(1.414-2)*Math.min(dx,dy);};
 const s=sj*W+si,gk=gj*W+gi;gs[s]=0;push(s,h(si,sj));let found=false;
 while(heap.length){const[,k]=pop();if(closed[k])continue;closed[k]=1;if(k===gk){found=true;break;}
  const i=k%W,j=(k/W)|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=NXC||b>=NYC)continue;const nk=b*W+a;if(G[nk]||closed[nk])continue;
   if(di&&dj&&(G[j*W+a]||G[b*W+i]))continue;
   const ng=gs[k]+(di&&dj?1.414:1)+(NEAR[nk]?.7:0);if(ng<gs[nk]){gs[nk]=ng;par[nk]=k;push(nk,ng+h(a,b));}}}
 if(!found)return null;
 const pts=[];for(let k=gk;k!==-1;k=par[k])pts.push({x:(k%W+.5)*CS,y:((k/W|0)+.5)*CS});pts.reverse();
 pts[0]={x:from.x,y:from.y};
 /* lissage : on garde le plus lointain point visible */
 const out=[];let cur=pts[0],idx=0;
 while(idx<pts.length-1){let nxt=idx+1;for(let k=pts.length-1;k>idx;k--){if(los(cur,pts[k])){nxt=k;break;}}cur=pts[nxt];out.push({x:cur.x,y:cur.y});idx=nxt;}
 out.push({x:to.x,y:to.y});return out;}

/* repli sans mur traversé : on passe toujours par les portes (sud des salles) */
function roomAtXY(x,y){return FLR[PF].find(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1)||null;}
function doorRoute(from,to){const A=roomAtXY(from.x,from.y),B=roomAtXY(to.x,to.y),pts=[];
 if(A&&A.kind!=='cafe'){pts.push({x:A.x0+1.5,y:A.y1-.5},{x:A.x0+1.5,y:A.y1+.5});}
 const cy=(A?A.y1:from.y)+.5,cy2=(B?B.y1:to.y)+.5;
 pts.push({x:(A?A.x0:from.x)+.5>0?Math.min((A?A.x0:from.x),(B?B.x0:to.x))*0+((B?B.x0:to.x)<(A?A.x0:from.x)?(B?B.x0:to.x)+4.5:(A?A.x0:from.x)+4.5):0,y:cy});
 pts.push({x:pts[pts.length-1].x,y:cy2});
 if(B&&B.kind!=='cafe'){pts.push({x:B.x0+1.5,y:B.y1+.5},{x:B.x0+1.5,y:B.y1-.5});}
 pts.push({x:to.x,y:to.y});return pts;}

/* ================= QGOffice : API publique (bureau isométrique sans gameplay) ================= */
const QGOffice=(function(){
'use strict';
const $$=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const STATUS={work:'Au travail',idle:'Disponible',break:'En pause',sick:'Indisponible',away:'Absent'};
const SCOL={work:'#92bd9b',idle:'#b4b0a8',break:'#ed9878',sick:'#e0605a',away:'#5d5a54'};
const CB={x:35,y:55,w:490,h:385};
let root,stage,labelsEl,tipEl,panelEl,tabsEl,opts={},raf=0,last=0,visible=true,uid=1,drag=null,zoomUser=0,hover=null,sel=null;
const emit=(n,d)=>root&&root.dispatchEvent(new CustomEvent(n,{detail:d,bubbles:true}));

function freeSeatIn(roomId){const r=RM[roomId];if(!r)return-1;for(let i=0;i<r.cap;i++)if(!S.agents.some(a=>a.room===roomId&&a.seatI===i))return i;return-1;}
function mkAgent(sp){
 let room=sp.room&&RM[sp.room]?sp.room:null,si=room?freeSeatIn(room):-1;
 if(si<0){room=null;for(const r of ROOMS){if(r.cap&&freeSeatIn(r.id)>=0&&(r.roles.includes(sp.slug)||r.roles.includes('*'))){room=r.id;break;}}
  if(!room)for(const r of ROOMS)if(r.cap&&freeSeatIn(r.id)>=0){room=r.id;break;}
  if(!room)return null;si=freeSeatIn(room);}
 const r=RM[room],seat=seatOf(r,si);
 return{id:uid++,slug:sp.slug||sp.role||('a'+uid),name:sp.name||sp.slug,role:sp.slug||sp.role,room,fl:r.fl||1,seatI:si,seat,skin:sp.skin||'#e8b48c',hair:sp.hair||'#3a2a20',acc:sp.acc||'none',hs:sp.hs||0,
  x:seat.x,y:seat.y,state:'sit',path:[],mx:0,my:1,ph:0,busy:false,sick:0,down:0,warn:false,st:'idle',vis:true,t0:rnd(8,30),tag:sp.tag||''};}
function find(s){return S.agents.find(a=>a.slug===s||a.name===s||a.id===s);}

function route(a,roomId,pt,goal){
 const nf=RM[roomId].fl||1;
 if((a.fl||1)!==nf){a.fl=nf;const o=doorOut(RM[roomId]);a.x=o.x;a.y=o.y;}
 useFl(a.fl);a.path=findPath({x:a.x,y:a.y},pt,a);a.state='walk';a.goal=goal;a.dest=roomId;}
function home(a){route(a,a.room,{x:a.seat.x,y:a.seat.y},'seat');}
function spotIn(roomId,a){const r=RM[roomId],sp=roomSpots(roomId);
 const used=S.agents.filter(o=>o!==a&&o.dest===roomId&&o.state!=='sit').map(o=>o.tgt);
 const free=sp.filter(p=>!used.includes(p));const p=(free.length?free:sp)[ri(0,(free.length||sp.length)-1)];
 return roomSpots(roomId).length===1&&!r.cap?{x:r.x0+2,y:r.y0+2.6}:p;}
function goRoom(a,roomId){const p=spotIn(roomId,a);a.tgt=p;route(a,roomId,p,'spot');}
function step(dt){
 for(const a of S.agents){
  if(a.state==='walk'){
   if(!a.path.length){arrive(a);continue;}
   useFl(a.fl);const t=a.path[0],dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy),st=1.8*(opts.speed||1)*dt;a.ph+=Math.min(d,st)*5;
   if(d<=st){a.x=t.x;a.y=t.y;a.path.shift();if(!a.path.length)arrive(a);}else{a.x+=dx/d*st;a.y+=dy/d*st;a.mx=dx;a.my=dy;}
  }else if(a.state==='sit'){a.busy=a.st==='work'&&a.sick<=0;
   if(opts.ambient&&a.st==='idle'&&(a.t0-=dt)<=0){a.t0=rnd(25,60);const cf=ROOMS.find(r=>r.kind==='cafe'&&r.fl===a.fl)||RM.cafe;a.restT=rnd(6,12);goRoom(a,cf.id);}
  }else if(a.state==='break'||a.state==='rest'||a.state==='stand'){if((a.restT-=dt)<=0)home(a);}
 }}
function arrive(a){
 if(a.goal==='seat'){a.state='sit';a.x=a.seat.x;a.y=a.seat.y;a.mx=0;a.my=1;}
 else{a.state=RM[a.dest].kind==='lounge'?'rest':RM[a.dest].kind==='cafe'?'break':'stand';a.restT=a.restT||rnd(5,10);}}

/* ---------- API ---------- */
function setStatus(s,st){const a=find(s);if(!a)return;a.st=st;a.sick=st==='sick'?1:0;a.vis=st!=='away';
 if(st==='away'){a.state='sit';a.path=[];}
 else if(st==='break'){const cf=ROOMS.find(r=>r.kind==='cafe'&&r.fl===a.fl)||RM.cafe;a.restT=rnd(8,16);goRoom(a,cf.id);}
 else if(a.state!=='sit'||a.x!==a.seat.x)home(a);
 a.warn=st==='sick';refreshPanel();}
function setAgents(list){S.agents.length=0;uid=1;for(const sp of list){const a=mkAgent(sp);if(a)S.agents.push(a);}refreshPanel();}
function moveTo(s,roomId){const a=find(s);if(!a||!RM[roomId])return;a.restT=rnd(6,12);goRoom(a,roomId);}
function setFloor(n){n=clamp(n|0,1,5);if(n===CURFL&&stage.dataset.ready)return;CURFL=n;useFl(n);buildScene();stage.dataset.ready=1;stage.classList.remove('swap');void stage.offsetWidth;stage.classList.add('swap');tabsEl&&[...tabsEl.children].forEach((b,i)=>b.classList.toggle('on',i+1===n));fit(false);}
function focusRoom(id){const r=RM[id];if(!r)return;setFloor(r.fl);const[px,py]=P(r.x0+2,r.y0+2);Z=Math.max(Z,2.5);resize();camX=px-VW/2;camY=py-VH/2+10;clampCam();}
function setRoomState(id,o){const r=RM[id];if(!r)return;Object.assign(r,o||{});if(o&&o.open!==undefined)S.open[id]=!!o.open;buildScene();}
const fmtT=n=>n>=1e6?(n/1e6).toFixed(1)+' M':n>=1e3?(n/1e3).toFixed(n>=1e4?0:1)+' k':String(n|0);
let seen=null,bubbles=[];
function bubble(a,txt,ms){bubbles=bubbles.filter(b=>b.a!==a);bubbles.push({a,txt,until:performance.now()+(ms||4500)});}
function syncFromJournal(recs,now){
 now=now||Date.now();const STALE=6*3600e3,agg={},d0=new Date(now).setHours(0,0,0,0);recs=recs||[];
 for(const r of recs){const k=r.agent,t=+new Date(r.at||r.ts||0);const g=agg[k]||(agg[k]={t:-1,tok:0,n:0,msg:''});
  if(t>=d0){g.tok+=+r.tokens||0;if(r.t==='start')g.n++;}if(t>=g.t){g.t=t;g.r=r;g.msg=r.msg||g.msg;}}
 for(const a of S.agents){const g=agg[a.slug];a.info=g?{tok:g.tok,n:g.n,msg:g.msg,t:g.t}:null;
  const on=!!(g&&g.r.t==='start'&&now-g.t<STALE);
  if(on&&a.st!=='work'){setStatus(a.slug,'work');if(seen)bubble(a,'démarre');}
  else if(!on&&a.st==='work'){setStatus(a.slug,'idle');if(seen)bubble(a,'terminé'+(g&&g.tok?' · '+fmtT(g.tok)+' tokens':''),6000);}}
 seen=true;refreshPanel();}
/* lecture automatique de la dashboard : aucune requête, aucun token — on relit juste le journal déjà chargé */
let bindT=0,bindSig='';
function bind(getter,every){clearInterval(bindT);const tick=()=>{let j;try{j=getter();}catch(e){return;}if(!Array.isArray(j))return;
  const l=j[j.length-1]||{};const sig=j.length+'|'+(l.at||'')+'|'+(l.t||'');if(sig!==bindSig){bindSig=sig;syncFromJournal(j);}};
 tick();bindT=setInterval(tick,every||2500);return api;}

/* ---------- vue ---------- */
function clampCam(){const mx=Math.max(0,WW-VW),my=Math.max(0,WH-VH),px=Math.max(0,VW-WW)/2,py=Math.max(0,VH-WH)/2;
 camX=VW>=WW?-px:clamp(camX,-40,mx+40);camY=VH>=WH?-py:clamp(camY,-40,my+40);}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;VW=Math.ceil(w/Z);VH=Math.ceil(h/Z);cv.width=VW;cv.height=VH;cv.style.width=VW*Z+'px';cv.style.height=VH*Z+'px';cx.imageSmoothingEnabled=false;}
function fit(keep){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const f=Math.min(w/CB.w,h/CB.h);Z=zoomUser||Math.max(.75,Math.floor(f*8)/8);resize();if(!keep){camX=CB.x+CB.w/2-VW/2;camY=CB.y+CB.h/2-VH/2;}clampCam();}
function zoom(f,ax,ay){const wx=camX+ax/Z,wy=camY+ay/Z;zoomUser=Z=clamp(Math.round(Z*f*4)/4,.75,4);resize();camX=wx-ax/Z;camY=wy-ay/Z;clampCam();}
function toWorld(ev){const b=cv.getBoundingClientRect(),sx=(ev.clientX-b.left)/Z+camX,sy=(ev.clientY-b.top)/Z+camY;return{sx,sy};}
function pick(ev){const{sx,sy}=toWorld(ev);let best=null,bd=14;
 for(const a of S.agents){if(!mv_ok(a))continue;const[px,py]=a.state==='sit'?P(a.seat.x,a.seat.y):P(a.x,a.y);const d=Math.hypot(px-sx,py-14-sy);if(d<bd){bd=d;best=a;}}
 if(best)return{agent:best};
 const aa=(sx-OX)/HW,bb=(sy-OY)/HH,x=(aa+bb)/2,y=(bb-aa)/2;const r=FLR[CURFL].find(r=>x>=r.x0-.2&&x<=r.x1+.2&&y>=r.y0-.2&&y<=r.y1+.2);return{room:r||null};}

/* ---------- libellés (DOM) ---------- */
function labels(){
 if(!opts.labels){labelsEl.style.display='none';return;}labelsEl.style.display='';
 const ox=-Math.round(camX),oy=-Math.round(camY);let k='';const els=labelsEl.children;let i=0;
 const put=(cls,html,x,y,key)=>{let e=els[i];if(!e){e=$$('div');labelsEl.appendChild(e);}
  if(e._k!==key){e.className=cls;e.innerHTML=html;e._k=key;}e.style.transform=`translate(${Math.round(x*Z)}px,${Math.round(y*Z)}px) translate(-50%,-100%)`;e.style.display='';i++;};
 for(const r of FLR[CURFL]){const[px,py]=P(r.x0+2,r.y0+.15,26);const full=Z>=1.5;put('lb room'+(sel&&sel.room===r.id?' on':''),`<i>${typeof ic==='function'?ic(r.ic):''}</i>${full?r.name:''}`,px+ox,py+oy,'r'+r.id+r.name+full+(sel&&sel.room===r.id));}
 for(const a of S.agents){if(!mv_ok(a))continue;if(!(opts.names==='all'||hover===a||(sel&&sel.agent===a)))continue;
  const[px,py]=a.state==='sit'?P(a.seat.x,a.seat.y,5):P(a.x,a.y);put('lb ag',`<b style="background:${SCOL[a.st]}"></b>${a.name}`,px+ox,py+oy-(a.state==='sit'?27:30)-(a.seatI||0)*13,'a'+a.id+a.st+a.name);}
 const nw=performance.now();bubbles=bubbles.filter(b=>b.until>nw);
 for(const b of bubbles){const a=b.a;if(!mv_ok(a))continue;const[px,py]=a.state==='sit'?P(a.seat.x,a.seat.y,5):P(a.x,a.y);put('lb pop',b.txt,px+ox,py+oy-(a.state==='sit'?44:47)-(a.seatI||0)*13,'p'+a.id+b.txt);}
 for(;i<els.length;i++)els[i].style.display='none';}
function refreshPanel(){if(!panelEl)return;
 panelEl.innerHTML='<h4>Équipe <span>'+S.agents.length+'</span></h4>'+S.agents.map(a=>`<button data-id="${a.id}" class="${sel&&sel.agent===a?'on':''}"><b style="background:${SCOL[a.st]}"></b><span>${a.name}<small>${(ROLES[a.slug]||{}).lab||a.role||''} · ${RM[a.room].name}</small></span><em>${STATUS[a.st]}${a.info&&a.info.tok?'<br>'+(typeof ic==='function'?ic('bolt'):'')+' '+fmtT(a.info.tok):''}</em></button>`).join('');}

function frame(ts){raf=requestAnimationFrame(frame);if(!visible)return;const t=ts/1000,dt=Math.min(.05,t-last||.016);last=t;step(dt);render(t);labels();}

function css(){if(document.getElementById('qgo-css'))return;const s=$$('style');s.id='qgo-css';s.textContent=QGO_CSS;document.head.appendChild(s);}
function mount(el,o){
 opts=Object.assign({floors:5,labels:true,names:'hover',panel:true,tabs:true,ambient:true,speed:1,agents:START.map(a=>Object.assign({slug:a.role},a))},o||{});
 css();root=typeof el==='string'?document.querySelector(el):el;root.classList.add('qgo');root.innerHTML='';
 tabsEl=$$('div','qgo-tabs');for(let f=1;f<=5;f++){const b=$$('button','',`<i>${typeof ic==='function'?ic(FLOORS[f].ic):''}</i><span>${f===1?'RDC':'É'+f}</span>`);b.title=FLOORS[f].n;b.disabled=f>opts.floors;b.onclick=()=>{setFloor(f);emit('office:floor',{floor:f});};tabsEl.appendChild(b);}
 stage=$$('div','qgo-stage');stage.appendChild(cv);labelsEl=$$('div','qgo-labels');stage.appendChild(labelsEl);tipEl=$$('div','qgo-hint','Molette : zoom · Glisser : déplacer · Clic : salle / agent');stage.appendChild(tipEl);
 const zb=$$('div','qgo-zoom','<button data-z="1.25">+</button><button data-z="0.8">−</button><button data-z="0" aria-label="Recadrer">'+(typeof ic==='function'?ic('expand'):'fit')+'</button>');zb.onclick=e=>{const z=e.target.dataset.z;if(z==null)return;if(z==='0'){zoomUser=0;fit(false);}else zoom(+z,stage.clientWidth/2,stage.clientHeight/2);};stage.appendChild(zb);
 if(opts.tabs)root.appendChild(tabsEl);root.appendChild(stage);
 if(opts.panel){panelEl=$$('div','qgo-panel');root.appendChild(panelEl);panelEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=S.agents.find(x=>x.id==b.dataset.id);if(!a)return;setFloor(a.fl);sel={agent:a};refreshPanel();emit('office:agent-click',{agent:a.slug,name:a.name,status:a.st,room:a.room});};}
 S.agents.length=0;for(const r of ROOMS)S.open[r.id]=true;for(const sp of opts.agents){const a=mkAgent(sp);if(a)S.agents.push(a);}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:camX,cy:camY,m:false};};
 cv.onpointermove=e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.m=true;if(drag.m){camX=drag.cx-dx/Z;camY=drag.cy-dy/Z;clampCam();cv.style.cursor='grabbing';}}
  else{const p=pick(e);hover=p.agent||null;cv.style.cursor=p.agent||p.room?'pointer':'default';}};
 cv.onpointerup=e=>{const m=drag&&drag.m;drag=null;cv.style.cursor='';if(m)return;const p=pick(e);
  if(p.agent){sel={agent:p.agent};emit('office:agent-click',{agent:p.agent.slug,name:p.agent.name,status:p.agent.st,room:p.agent.room});}
  else if(p.room){sel={room:p.room.id};emit('office:room-click',{room:p.room.id,name:p.room.name,floor:p.room.fl});}else sel=null;refreshPanel();};
 cv.onpointerleave=()=>{hover=null;};
 cv.addEventListener('wheel',e=>{e.preventDefault();const b=cv.getBoundingClientRect();zoom(e.deltaY<0?1.25:.8,e.clientX-b.left,e.clientY-b.top);},{passive:false});
 new ResizeObserver(()=>fit(true)).observe(stage);
 new IntersectionObserver(en=>{visible=en[0].isIntersecting;}).observe(root);
 setFloor(1);refreshPanel();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
 return api;}
const api={say:(s,txt,ms)=>{const a=find(s);a&&bubble(a,txt,ms);},presets:()=>START.map(a=>Object.assign({slug:a.role},a)),bind,mount,setAgents,setStatus,moveTo,home:s=>{const a=find(s);a&&home(a);},setFloor,focusRoom,setRoomState,syncFromJournal,
 getAgents:()=>S.agents.map(a=>({slug:a.slug,name:a.name,room:a.room,floor:a.fl,status:a.st})),rooms:()=>ROOMS.map(r=>({id:r.id,name:r.name,floor:r.fl,kind:r.kind})),
 setOptions:o=>{Object.assign(opts,o);},destroy:()=>{clearInterval(bindT);cancelAnimationFrame(raf);root&&(root.innerHTML='');},_S:()=>S};
return api;})();
window.QGOffice=QGOffice;
})();
