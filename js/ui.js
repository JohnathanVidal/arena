// Renderizado y eventos de la app (vistas, acciones, listeners). El estado vive aquí; la persistencia en db.js.
import {last,fm,need,nextMatch,rname,stats,lastMain,podium,sh,needDraw,pct,rankMap,fstats,topOp,champOf,build,ty,CATS,mkEv,rows,seasonM,scopeM,rankX,seed,boxRes,fbRes,fixtures,chk,adv,holders,tt,cupPod,fstatsX,lastOf,jorn,victim,rival,zones} from './tournament.js?v=13';
import {sync} from './db.js?v=11';
import {COUNTRIES,countryName,norm} from './countries.js?v=11';
import {parsePeople,downloadTemplate} from './excel.js?v=11';
import {uploadFighterImage,uploadShieldBlob} from './cloudinary.js?v=11';
import {cropShield} from './crop.js?v=11';
import {logout as signOutUser} from './auth.js?v=11';
let S={series:[],trash:[]},USER={name:''};export const setData=d=>{S=d};export const getData=()=>S;export const setUser=u=>{USER=u};
const save=()=>sync(()=>S).then(ch=>{if(ch)render()});
// Banderas (flagsapi.com); si una bandera no carga se quita sola. Sin país = sin bandera.
const flagImg=c=>`<img class='flag' src='https://flagsapi.com/${c}/flat/32.png' alt='' loading='lazy' onerror='this.remove()'>`;
const flag=f=>f&&f.country?flagImg(f.country):'';
let stT;export function status(kind,msg){const e=$('#status');clearTimeout(stT);e.hidden=false;e.className='st '+kind;e.textContent=kind=='saving'?(msg||'Guardando…'):kind=='saved'?'✓ Guardado':'⚠ '+msg;if(kind=='saved')stT=setTimeout(()=>e.hidden=true,1800)}
export function resetView(){Object.assign(V,{page:'home',sid:null,tab:'t',fight:null,sel:null,low:0,stat:null,cmp:null,sx:false,bk:null,hs:null,rv:null})}
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let MED={};let V={page:'home',sid:null,tab:'t',fight:null,sel:null,low:0};
const cur=()=>S.series.find(x=>x.id===V.sid);
// ---------- Vistas ----------
const av0=(f,c='')=>f&&f.img?`<img class="av ${c}" src="${f.img}" alt="${esc(f.name)}">`:`<div class="av ${c}">${esc((f&&f.name||'?')[0]||'?').toUpperCase()}</div>`;
const av=(f,c='',nom)=>{const m=!nom&&f&&MED[f.id],h=av0(f,c);return m?`<span class="mw ${m}">${h}</span>`:h};
// Nombre clicable -> estadísticas
const lk=(f,h)=>`<span class='nl' data-act='stat' data-id='${f.id}'>${h}</span>`;
// Boxeo: cinturones ganados en la temporada que se está viendo, superpuestos sobre el avatar
const vq=s=>{if(V.tab!='h')return last(s);const ps=s.seasons.filter(q=>q.lg||Object.keys(q.evs||{}).length);return ps.find(q=>q.n==V.hs)||ps[ps.length-1]||last(s)};
const belts=(s,f,h,q=vq(s))=>{if(ty(s)!='boxing')return h;const e=q.evs||{},c=CATS.find(k=>e[k]&&e[k].champ==f.id),w=e.f16&&e.f16.champ==f.id;
 return `<span class='bw'>${h}${c||w?`<span class='bts'>${c?belt(CC[c]):''}${w?belt():''}</span>`:''}</span>`};
// Historial: resultados de cualquier temporada ya jugada
function histTable(s,q){const st=stats(s,q),ids=new Set();q.bracket.forEach(rd=>rd.forEach(m=>{ids.add(m.a);ids.add(m.b)}));
 const r=s.fighters.filter(f=>ids.has(f.id)).map(f=>({f,w:st[f.id].w,l:st[f.id].l})).sort((a,b)=>b.w-a.w||(b.w-b.l)-(a.w-a.l));
 return `<table><tr><th>#</th><th>Peleador</th><th>Pts</th><th>Rounds perdidos</th><th>Dif.</th></tr>${r.map((x,i)=>`<tr><td>${i+1}</td><td>${lk(x.f,flag(x.f)+esc(x.f.name||'—'))} ${x.f.id==q.champ?'<span class="badge">👑 Campeón</span>':''}</td><td><b>${x.w}</b></td><td>${x.l}</td><td>${x.w-x.l}</td></tr>`).join('')}</table>`}
function hist(s){if(!isM(s))return histX(s);const ps=s.seasons.filter(q=>q.bracket);if(!ps.length)return '<p class="mut">Aún no hay temporadas jugadas.</p>';
 const q=ps.find(x=>x.n==V.hs)||ps[ps.length-1],c=fm(s,q.champ);
 return `<div class="row" style="margin-bottom:10px">${ps.map(x=>`<button class="${x.n==q.n?'':'g'}" data-act="hs" data-n="${x.n}">Temporada ${x.n}</button>`).join('')}</div>
<div class="card"><h3>Temporada ${q.n}${q.champ?'':' (en curso)'}</h3>${c?`<div class="row">${av(c,'sm',1)}<div><span class="badge">👑 Campeón</span> <b>${flag(c)}${esc(c.name)}</b></div></div>`:'<p class="mut">Sin campeón todavía.</p>'}</div>
<div class="card"><h3>Llaves</h3>${bracket(s,q)}</div><div class="card"><h3>Tabla final</h3>${histTable(s,q)}</div>`}
// ---------- Estadísticas de peleadores, comparador y papelera ----------
const rs=p=>p.res.slice().sort((a,b)=>a.k-b.k).map(x=>`<span style='color:${x.dr?'#8a94b2':x.win?'#3ddc84':'#ff4d4d'}'>${x.t}</span>`).join(' · ');
function opc(s,p,t){const f=fm(s,p.id);return f?`<div class='card row' data-act='stat' data-id='${f.id}' style='cursor:pointer'>${ty(s)=='football'?shield(f,'md'):belts(s,f,av(f,'md',1))}<div>${t?`<div class='mut'>${t}</div>`:''}<div class='fn' style='font-size:24px'>${flag(f)}${esc(f.name)}</div><div>${p.w}-${p.l} en ${p.res.length} pelea(s) · ${rs(p)}</div></div></div>`:''}
const ring=(w,l)=>{const p=w+l?100*w/(w+l):0;return `<div class='ring' style='background:${w+l?`conic-gradient(#3ddc84 0 ${p}%,#ff4d4d 0)`:'#2a3350'}'><i><b>${w+l?Math.round(p)+'%':'–'}</b></i></div>`};
function detail(s,f,X,RK){const bw=victim(s,X.op),bl=rival(s,X.op),ops=Object.values(X.op).filter(p=>fm(s,p.id)).sort((a,b)=>(b.w+b.l)-(a.w+a.l)||Math.max(b.kw,b.kl)-Math.max(a.kw,a.kl));
 return `<div class='row'>${av(f,'md',1)}<div><h2 style='margin:0'>${flag(f)}${esc(f.name)}</h2><div class='sty fn'>${esc(f.style||'Sin estilo')}</div><div class='mut'>Posición en la tabla general: <b>${RK[f.id]}</b></div></div></div>
<div class='row' style='margin:14px 0'>${ring(X.rw,X.rl)}<div><div><b>${X.f}</b> peleas (con play-offs): <span style='color:#3ddc84'>${X.w} G</span> · <span style='color:#ff4d4d'>${X.l} P</span> (${pct(X.w,X.l)}% victorias)</div><div>Rounds: <span style='color:#3ddc84'>${X.rw} ganados</span> · <span style='color:#ff4d4d'>${X.rl} perdidos</span></div></div></div>
${bw?opc(s,bw,'Víctima favorita'):''}${bl?opc(s,bl,'Mayor rival'):''}
<h3>Rivales enfrentados</h3>${ops.length?ops.map(p=>opc(s,p,'')).join(''):'<p class="mut">Aún sin peleas.</p>'}
<div class='card row'><select id='cs' style='flex:1'>${s.fighters.filter(x=>x.id!=f.id).map(x=>`<option value='${x.id}'>${esc(x.name)}</option>`).join('')}</select><button data-act='cmp'>Comparar</button></div>`}
// Comparador: tasa de victorias y de rounds (suavizadas) + ventaja directa
function cmpView(s,a,b){const A=fstats(s,a.id),B=fstats(s,b.id),n=need(s),h=A.op[b.id]||{w:0,l:0},hf=h.w+h.l;
 const m=X=>({wr:(X.w+1)/(X.f+2),rr:(X.rw+1)/(X.rw+X.rl+2),dp:X.f?(X.rw-X.rl)/X.f:0}),ma=m(A),mb=m(B);
 const ra=.5*ma.wr+.5*ma.rr,rb=.5*mb.wr+.5*mb.rr;let p=ra/(ra+rb);if(hf)p=.7*p+.3*((h.w+1)/(hf+2));
 const w=p>=.5?a:b,pw=Math.max(p,1-p),lo=Math.min(n-1,Math.round(n*(1-pw)/pw)),conf=pw<.55?'muy parejo':pw<.65?'ligera ventaja':'favorito claro',why=[];
 if(A.f+B.f==0)why.push('ninguno tiene historial: 50/50');else{
  if(ma.wr!=mb.wr)why.push(`${esc((ma.wr>mb.wr?a:b).name)} tiene mejor % de victorias (${pct(A.w,A.l)}% vs ${pct(B.w,B.l)}%)`);
  if(ma.dp!=mb.dp)why.push(`${esc((ma.dp>mb.dp?a:b).name)} tiene mejor diferencia de rounds por pelea`);
  why.push(hf?`cara a cara: ${h.w}-${h.l} para ${esc(a.name)}`:'nunca se han enfrentado: pesa solo su historial general')}
 const row=(l,x,y)=>`<tr><td>${x}</td><th style='text-align:center'>${l}</th><td style='text-align:right'>${y}</td></tr>`,dp=X=>(X.f?(X.rw-X.rl)/X.f:0).toFixed(1);
 return `<button class='g' data-act='cmpOff'>← Volver</button>
<div class='stage' style='margin:8px 0'><div class='side'>${av(a,'md',1)}<span class='fn'>${flag(a)}${esc(a.name)}</span></div><div class='vs'>VS</div><div class='side'>${av(b,'md',1)}<span class='fn'>${flag(b)}${esc(b.name)}</span></div></div>
<table>${row('Peleas',A.f,B.f)}${row('% victorias',pct(A.w,A.l)+'%',pct(B.w,B.l)+'%')}${row('Rounds G/P',A.rw+'/'+A.rl,B.rw+'/'+B.rl)}${row('Dif. por pelea',dp(A),dp(B))}${row('Cara a cara',h.w,h.l)}</table>
<div class='card' style='margin-top:12px;border-left:4px solid var(--gold)'><h3 style='margin:0'>🏆 ${A.f+B.f?esc(w.name)+' ('+Math.round(pw*100)+'%, '+conf+')':'Sin favorito'}</h3>${A.f+B.f?`<p>Resultado probable: <b>${n}-${lo}</b> a favor de ${esc(w.name)}.</p>`:''}<ul>${why.map(x=>`<li>${x}</li>`).join('')}</ul></div>`}
function modal(s){const f=fm(s,V.stat);if(!f)return '';const ev=V.tab=='t'&&V.ev?V.ev:f.cat,sc=ty(s)=='boxing'?(ev=='f16'?'all':'cat:'+ev):'fb';const o=V.cmp&&fm(s,V.cmp)?(isM(s)?cmpView:cmpViewX)(s,f,fm(s,V.cmp)):(isM(s)?detail:detailX)(s,f,fstats(s,f.id),rankMap(s,last(s),sc),ev);
 return `<div class='ov'><div class='bg' data-act='xs'></div><div class='mod'><button class='g' data-act='xs' style='float:right'>✕</button>${o}</div></div>`}
function trashHtml(){const t=S.trash||[];return t.length?`<h3 style='margin-top:22px'>🗑 Papelera</h3>${t.map(x=>`<div class='card row'><div style='flex:1'><b>${esc(x.name)}</b> <span class='mut'>${x.fighters.length} peleadores · eliminada ${new Date(x.del).toLocaleDateString()}</span></div><button data-act='restore' data-id='${x.id}'>Restaurar</button><button class='g' data-act='purge' data-id='${x.id}'>Eliminar definitivamente</button></div>`).join('')}`:''}
// Copia de seguridad: mostrar los datos como texto (copiar/pegar) o importarlos en otra copia de la app
function backupHtml(){return `<div class='card' style='margin-top:22px'><h3>Copia de seguridad</h3><div class='row'><button class='g' data-act='bkOut'>Exportar todo</button><button class='g' data-act='bkIn'>Importar datos</button></div>${V.bk=='out'?`<textarea id='bk' rows='5' readonly onclick='this.select()'>${esc(JSON.stringify(S))}</textarea><button data-act='allDl'>Descargar .json</button><p class='mut'>Copia todo el texto y pégalo en "Importar datos" de la otra copia (o guárdalo en un .json).</p>`:V.bk=='in'?`<input type='file' accept='.json,application/json' data-imp='1'><textarea id='bk' rows='5' placeholder='O pega aquí el texto exportado (una serie o una copia completa)'></textarea><button data-act='bkGo' style='margin-top:8px'>Importar</button>`:''}</div>`}
// Exportar / importar una serie (JSON). Descargar funciona al abrir la app en local; copiar texto funciona siempre.
function dl(o,n){const b=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()}
function sxHtml(s){return `<div class='card'><h3>Exportar «${esc(s.name)}»</h3><textarea id='sxt' rows='4' readonly onclick='this.select()'>${esc(JSON.stringify({arena:'serie',v:1,serie:s}))}</textarea><div class='row' style='margin-top:8px'><button data-act='sxDl'>Descargar .json</button><button class='g' data-act='sxCp'>Copiar texto</button></div><p class='mut'>Incluye peleadores (con imágenes), temporadas, llaves y resultados. Para importarla: en el inicio, Copia de seguridad → Importar datos.</p></div>`}
function home(){return homeX()+`
${S.series.length?S.series.map(seriesCard).join(''):'<p class="mut">Aún no tienes series. Crea la primera arriba.</p>'}${trashHtml()}${backupHtml()}`}
function ser(){const s=cur(),tabs=[['t','Torneo'],['f',{martial:'Peleadores',boxing:'Boxeadores',football:'Equipos'}[ty(s)]],['x','Tablas'],['h','Historial']];
 return `<div class="row"><button class="g" data-act="home">← Series</button><h2 style="margin:0">${esc(s.name)}</h2>${isM(s)?`<label class="fbtn" style="margin-left:auto" title="Columnas: Personaje, Arte marcial / Estilo, País, Resumen breve">Importar peleadores<input type="file" accept=".xlsx,.xls,.csv" hidden data-xls="1"></label>`:''}<button class="g" data-act="sx" ${isM(s)?'':'style="margin-left:auto"'}>Exportar serie</button></div>${V.sx?sxHtml(s):''}
<div class="tabs">${tabs.map(([k,n])=>`<div class="tab ${V.tab==k?'on':''}" data-act="tab" data-k="${k}">${n}</div>`).join('')}</div>${V.tab=='f'?fighters(s):V.tab=='x'?tables(s):V.tab=='h'?hist(s):tourney(s)}`}
function fighters(s){if(!isM(s))return fightersX(s);const se=last(s),lock=!!se.bracket;
 return `<div class="card row"><label>Nombre <input data-s="name" value="${esc(s.name)}"></label><label>Rounds por pelea <select data-s="rounds">${[1,3,5,7].map(n=>`<option value="${n}" ${s.rounds==n?'selected':''}>${n}</option>`).join('')}</select></label></div>
<datalist id="st">${['Agresivo','Defensivo','Equilibrado','Contraataque','Presión','Técnico'].map(x=>`<option>${x}</option>`).join('')}</datalist>
${s.fighters.map(f=>`<div class="card frow"><label style="cursor:pointer">${av(f)}<input type="file" accept="image/*" hidden data-img="${f.id}"></label><div class="f"><input data-f="name" data-id="${f.id}" placeholder="Nombre" value="${esc(f.name)}"><div class='cb'>${flag(f)}<input class='cb-in' data-id='${f.id}' placeholder='País (escribe para filtrar)' value='${esc(countryName(f.country))}' autocomplete='off'><div class='cb-list' hidden></div></div><input data-f="style" data-id="${f.id}" list="st" placeholder="Estilo de pelea" value="${esc(f.style)}"><textarea data-f="desc" data-id="${f.id}" rows="2" placeholder="Descripción / contexto">${esc(f.desc)}</textarea>${lock?'':`<button class="g" data-act="delF" data-id="${f.id}">Quitar</button>`}</div></div>`).join('')}
${lock?'<p class="mut">La temporada ya empezó: puedes editar datos, no la cantidad de peleadores.</p>':`<div class="row"><label class="fbtn" title="Columnas: Personaje, Arte marcial / Estilo, País, Resumen breve">Importar desde Excel<input type="file" accept=".xlsx,.xls,.csv" hidden data-xls="1"></label><button class="g" data-act="tpl">Descargar plantilla</button><button data-act="addF" data-n="1">+ Peleador</button><button class="g" data-act="addF" data-n="4">+4</button><span class="mut">${s.fighters.length} (mínimo 3; si no son 4, 8, 16, 32… se juegan play-offs)</span></div>`}`}
function tourney(s){if(!isM(s))return tourneyX(s);const se=last(s);
 if(!se.bracket){const n=s.fighters.length,ok=n>=3&&s.fighters.every(f=>f.name);let P=1;while(P*2<=n)P*=2;return `<div class="card"><h3>Temporada ${se.n}</h3><p>${ok?(n>P?`${n} peleadores: ${n-P} play-off(s) entre los ${2*(n-P)} peor ubicados en la tabla general; cuadro principal de ${P} (la primera ronda se sortea al terminar los play-offs).`:`Cuadro de ${P} con emparejamiento aleatorio.`):'Necesitas al menos 3 peleadores, todos con nombre.'}</p><button data-act="start" ${ok?'':'disabled'}>Iniciar torneo</button></div>`}
 if(V.fight)return fight(s,se);const nm=nextMatch(se),c=se.champ&&fm(s,se.champ);
 return (c?`<div class="card champ"><div class="crown">👑</div>${av(c,'',1)}<h2>${flag(c)}${esc(c.name)}</h2><p>Campeón de la temporada ${se.n}</p><button data-act="seq">Crear secuela</button></div>`:needDraw(se)?`<button data-act="draw" style="margin-bottom:12px" ${V.rv!=null?'disabled':''}>🎲 Sortear primera ronda</button>`:`<button data-act="go" style="margin-bottom:12px" ${V.rv!=null?'disabled':''}>Siguiente pelea</button>`)+bracket(s,se)}
function bracket(s,se){const sq=s.seasons.find(q=>Object.values(q.evs||{}).includes(se))||last(s);return `<div class="br">${se.bracket.map((rd,r)=>`<div class="col"><h4>${rname(r,se)}</h4>${rd.map((m,mi)=>`<div class="m ${V.rv!=null&&se.po&&r==1&&mi==V.rv-1?'new':''}">${[['a','sa'],['b','sb']].map(([k,sc])=>{const f=V.rv!=null&&se.po&&r==1&&mi>=V.rv?null:fm(s,m[k]);return `<div class="${m.w&&m.w==m[k]?'w':''}">${f?(ty(s)=='football'?shield(f,'sm'):belts(s,f,av(f,'sm'),sq)):''}<span class="n">${f?lk(f,flag(f)+esc(f.name)):'—'}</span><span>${m.w?m[sc]:''}</span></div>`}).join('')}</div>`).join('')}</div>`).join('')}</div>`}
function fight(s,se){const RK=rankMap(s,se),m=se.bracket[V.fight.r][V.fight.i],A=fm(s,m.a),B=fm(s,m.b),n=need(s);
 const side=(f,k)=>`<div class="side ${V.sel==k?'win':''}" data-act="pick" data-k="${k}"><div class="pw">${av(f,'xl')}<span class="pos" data-act="stat" data-id="${f.id}" title="Ver estadísticas">${RK[f.id]}</span></div><span class="fn">${flag(f)}${esc(f.name)}</span></div>`;
 const pn=f=>`<div class="card"><div class="fn sty">${esc(f.style||'Sin estilo')}</div><p>${esc(f.desc||'Sin descripción.')}</p></div>`;
 return `<div class="row"><button class="g" data-act="back">← Llaves</button><h3 style="margin:0">${rname(V.fight.r,se)} · a ${n} rounds</h3></div>
<div class="stage" key="${V.fight.r}-${V.fight.i}">${side(A,'a')}<div class="vs">VS</div>${side(B,'b')}</div>
${V.sel?`<div class="info"><div><h4>${esc(A.name)}</h4>${pn(A)}</div><div><h4>${esc(B.name)}</h4>${pn(B)}</div></div>
<div class="card row"><span>Rounds del perdedor:</span>${Array.from({length:n},(_,i)=>`<button class="${V.low==i?'':'g'}" data-act="low" data-n="${i}">${i}</button>`).join('')}<button data-act="ok" style="margin-left:auto">Confirmar ganador</button></div>`:'<p class="mut" style="text-align:center">Toca a quien gana la pelea.</p>'}`}
export function render(){MED=V.page=='s'&&V.tab!='f'&&V.tab!='h'?podium(cur()):{};let h;if(V.page=='home')h=home();else h=ser();$('#app').innerHTML=`<header><h1 data-act="home">Arena</h1><span class="mut who">${esc(USER.name)} · v11</span><button class="g" data-act="logout">Salir</button></header>`+h+(V.stat&&V.page=='s'&&cur()?modal(cur()):'');
 // Tabla de temporada: añadir columnas de rounds
 }
function tables(s){if(!isM(s))return tablesX(s);const se=last(s),ch=champOf(s),st=stats(s,se);
 const sr=s.fighters.map(f=>({f,w:st[f.id].w,l:st[f.id].l,p:st[f.id].w,d:st[f.id].w-st[f.id].l})).sort((a,b)=>b.p-a.p||b.d-a.d||b.w-a.w);
 const gen=s.fighters.map(f=>{let t=0,p=0,d=0;s.seasons.forEach(q=>{const x=stats(s,q)[f.id];t+=x.t;p+=x.w;d+=x.w-x.l});return{f,t,p,d}}).sort((a,b)=>b.p-a.p||b.d-a.d||b.t-a.t);
 const lm=lastMain(se),ps=stats(s,se,lm),
 prS=s.fighters.map(f=>({f,w:ps[f.id].w,p:ps[f.id].w,d:ps[f.id].w-ps[f.id].l})).sort((a,b)=>b.p-a.p||b.d-a.d||b.w-a.w).map(r=>r.f.id),
 prG=s.fighters.map(f=>{let t=0,p=0,d=0;s.seasons.forEach(q=>{const x=stats(s,q,q===se?lm:null)[f.id];t+=x.t;p+=x.w;d+=x.w-x.l});return{f,t,p,d}}).sort((a,b)=>b.p-a.p||b.d-a.d||b.t-a.t).map(r=>r.f.id),
 mv=(id,i,pr)=>{const j=pr.indexOf(id);return !lm||j==i?'<span style="color:#8a94b2">–</span>':j>i?'<span style="color:#3ddc84">▲</span>':'<span style="color:#ff4d4d">▼</span>'};
 const nm=f=>`${lk(f,flag(f)+esc(f.name||'—'))} ${f.id==ch?'<span class="badge">👑 Campeón</span>':''}`;
 return `<div class="card"><h3>Temporada ${se.n}</h3>${se.bracket?`<table><tr><th>#</th><th>Peleador</th><th>Pts</th><th>Rounds perdidos</th><th>Dif.</th></tr>${sr.map((r,i)=>`<tr><td>${i+1} ${mv(r.f.id,i,prS)}</td><td>${nm(r.f)}</td><td><b>${r.p}</b></td><td>${r.l}</td><td>${r.d}</td></tr>`).join('')}</table>`:'<p class="mut">Aún no empieza.</p>'}</div>
<div class="card"><h3>Tabla general</h3><table><tr><th>#</th><th>Peleador</th><th>Pts</th><th>Títulos</th><th>Dif. total</th></tr>${gen.map((r,i)=>`<tr><td>${i+1} ${mv(r.f.id,i,prG)}</td><td>${nm(r.f)}</td><td><b>${r.p}</b></td><td>${r.t}</td><td>${r.d}</td></tr>`).join('')}</table></div>`}
// ---------- Acciones ----------
const keep=()=>{const q=()=>document.querySelectorAll('.br'),p=[...q()].map(e=>e.scrollLeft);render();q().forEach((e,i)=>e.scrollLeft=p[i]||0)};
const A={
 logout(){signOutUser()},
 pickC(t){const f=fm(cur(),t.dataset.id);if(f){f.country=t.dataset.code;save();render()}},
 home(){V.page='home';V.fight=null;V.stat=null;V.cmp=null;render()},
 newS(){const n=$('#ns').value.trim();if(!n)return $('#ns').focus();const t=V.nt||'martial',s={id:uid(),ts:Date.now(),name:n,type:t,fighters:[],seasons:[{n:1,bracket:null,champ:null}]};
  if(t=='martial')s.rounds=+$('#nr').value;else{s.seasons=[{n:1,evs:{}}];if(t=='football'){const f=$('#nf').value;s.fmt=f=='cup'?'cup':'league';s.legs=f=='league2'?2:1}}
  V.nn='';S.series.push(s);save();render()},
 open(t){V.sid=t.dataset.id;V.sx=false;V.stat=null;V.cmp=null;V.page='s';V.tab='t';V.fight=null;render()},
delS(t){if(confirm('¿Mover esta serie a la papelera?')){const x=S.series.find(q=>q.id==t.dataset.id);S.series=S.series.filter(q=>q!==x);x.del=Date.now();S.trash.unshift(x);save();render()}},
 restore(t){const x=S.trash.find(q=>q.id==t.dataset.id);S.trash=S.trash.filter(q=>q!==x);delete x.del;S.series.push(x);save();render()},
 purge(t){if(confirm('Se eliminará para siempre. ¿Continuar?')){S.trash=S.trash.filter(q=>q.id!=t.dataset.id);save();render()}},
 stat(t){V.stat=t.dataset.id;V.cmp=null;keep()},
 xs(){V.stat=null;V.cmp=null;keep()},
 cmp(){V.cmp=$('#cs').value;render()},
 cmpOff(){V.cmp=null;render()},
 bkOut(){V.bk=V.bk=='out'?null:'out';render()},
 bkIn(){V.bk=V.bk=='in'?null:'in';render()},
 sx(){V.sx=!V.sx;render()},
 sxDl(){const s=cur();dl({arena:'serie',v:1,serie:s},(s.name.replace(/[^\w-]+/g,'_')||'serie')+'.json')},
 sxCp(){const t=$('#sxt');t.select();try{navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}},
 allDl(){dl(S,'arena-copia-completa.json')},
 bkGo(){try{const d=JSON.parse($('#bk').value);
  if(d.arena=='serie'&&d.serie&&d.serie.fighters&&d.serie.seasons){const x=d.serie;if(S.series.some(q=>q.id==x.id)||S.trash.some(q=>q.id==x.id)){x.id=uid();x.name+=' (importada)'}delete x.del;S.series.push(x);alert('Serie importada: '+x.name)}
  else if(d.series){if(!confirm('Esto reemplaza TODOS los datos actuales. ¿Continuar?'))return;S=d;S.trash=S.trash||[]}
  else throw 0;save();V.bk=null;render()}catch(e){alert('Datos no válidos')}},
 tab(t){V.tab=t.dataset.k;V.fight=null;render()},
 addF(t){const s=cur();for(let i=0;i<+t.dataset.n;i++)s.fighters.push({id:uid(),name:'',img:'',desc:'',style:'',country:''});save();render()},
 tpl(){const s=cur();if(isM(s)?last(s).bracket:started(s))return;downloadTemplate(ty(s)).catch(e=>{console.error(e);status('error','No se pudo generar la plantilla: '+e.message)})},
 delF(t){const s=cur();s.fighters=s.fighters.filter(f=>f.id!=t.dataset.id);save();render()},
 start(){build(cur());save();render()},
 go(){V.fv={};V.fight=nextMatch(cev(cur()));V.sel=null;V.low=0;render()},
 back(){V.fight=null;render()},
 pick(t){V.sel=t.dataset.k;render()},
 low(t){V.low=+t.dataset.n;render()},
 ok(){const s=cur(),se=last(s),{r,i}=V.fight,m=se.bracket[r][i],n=need(s);
  m.n=(se.cnt=(se.cnt||0)+1);m.w=V.sel=='a'?m.a:m.b;m.sa=V.sel=='a'?n:V.low;m.sb=V.sel=='b'?n:V.low;
  if(m.to)se.bracket[r+1][m.to[0]][m.to[1]]=m.w;else if(se.po&&r==0){}else if(r+1<se.bracket.length){const nx=se.bracket[r+1][i>>1];nx[i%2?'b':'a']=m.w}else se.champ=m.w;
  V.fight=null;V.sel=null;save();render()},
 draw(){const s=cur(),se=cev(s),r1=se.bracket[1],pool=new Set(se.direct||[]);
  r1.forEach(m=>{if(m.a)pool.add(m.a);if(m.b)pool.add(m.b)});se.bracket[0].forEach(m=>{if(!m.to)pool.add(m.w)});
  const ids=sh([...pool]);r1.forEach((m,i)=>{m.a=ids[2*i];m.b=ids[2*i+1]});se.drawn=true;save();
  V.rv=0;render();const tm=setInterval(()=>{V.rv++;if(V.rv>r1.length){clearInterval(tm);V.rv=null}render()},1100)},
 hs(t){V.hs=+t.dataset.n;render()},
 seq(){const s=cur();s.seasons.push(isM(s)?{n:s.seasons.length+1,bracket:null,champ:null}:{n:s.seasons.length+1,evs:{}});V.ev=null;V.tab='t';save();render()}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&A[t.dataset.act])A[t.dataset.act](t)});
document.addEventListener('change',e=>{const t=e.target,s=V.sid&&cur();
 if(t.dataset.nt){V.nn=$('#ns').value;V.nt=t.value;render()}
 else if(t.dataset.fv){(V.fv=V.fv||{})[t.dataset.fv]=t.value}
 else if(t.dataset.f){fm(s,t.dataset.id)[t.dataset.f]=t.value;save()}
 else if(t.dataset.s){s[t.dataset.s]=t.dataset.s=='rounds'?+t.value:t.value;save()}
 else if(t.dataset.xls&&t.files[0]){importXls(s,t.files[0]);t.value=''}else if(t.dataset.imp&&t.files[0]){const r=new FileReader();r.onload=()=>{$('#bk').value=r.result};r.readAsText(t.files[0])}else if(t.dataset.img&&t.files[0]){const f=fm(s,t.dataset.img),file=t.files[0],up=u=>{f.img=u;save();render()};
  if(ty(s)=='football'){t.value='';cropShield(file).then(b=>{if(!b)return;status('saving','Subiendo imagen…');return uploadShieldBlob(b).then(up)}).catch(e=>status('error',e.message))}
  else{status('saving','Subiendo imagen…');uploadFighterImage(file).then(up).catch(e=>status('error',e.message))}}});

// ---- Importar peleadores desde Excel (omite nombres repetidos; país desconocido = sin bandera; categoría inválida = vacía) ----
async function importXls(s,file){const type=ty(s);if(isM(s)?last(s).bracket:started(s)){alert('La temporada ya empezó: importa participantes antes de iniciar el torneo (o crea una secuela).');return}status('saving','Leyendo Excel…');
 try{const rows=await parsePeople(file,type),have=new Set(s.fighters.map(f=>norm(f.name)));let add=0,dup=0,unk=0,bad=0;
  rows.forEach(r=>{if(have.has(norm(r.name))){dup++;return}have.add(norm(r.name));if(type!='football'&&!r.country)unk++;if(type=='boxing'&&!r.cat)bad++;s.fighters.push({id:uid(),img:'',...r});add++});
  save();render();alert(`Importados ${add} ${{martial:'peleadores',boxing:'boxeadores',football:'equipos'}[type]}`+(dup?`; ${dup} omitidos por nombre repetido`:'')+(unk?`; ${unk} sin país reconocido (sin bandera)`:'')+(bad?`; ${bad} sin categoría válida`:'')+'.')}
 catch(e){console.error(e);status('error','No se pudo leer el Excel: '+e.message)}}
// ---- Desplegable de país con filtrado mientras se escribe ----
function cbOpen(inp,filter){const l=inp.parentElement.querySelector('.cb-list'),q=filter?norm(inp.value):'',id=inp.dataset.id,o=(c,n,f)=>`<div class='cb-o' data-act='pickC' data-id='${id}' data-code='${c}'>${f}${esc(n)}</div>`;
 const items=COUNTRIES.filter(c=>!q||norm(c.name).includes(q)).map(c=>o(c.code,c.name,flagImg(c.code)));
 l.innerHTML=(!q||'desconocido'.includes(q)?o('','Desconocido (sin bandera)',''):'')+(items.join('')||(q&&!'desconocido'.includes(q)?"<div class='cb-o mut'>Sin resultados</div>":''));l.hidden=false}
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('cb-in')){e.target.select();cbOpen(e.target,false)}});
document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('cb-in'))cbOpen(e.target,true)});
document.addEventListener('click',e=>{if(!e.target.closest('.cb'))document.querySelectorAll('.cb-list').forEach(l=>l.hidden=true)});

// ================== Boxeo y fútbol (type: 'boxing' | 'football') ==================
const isM=s=>ty(s)=='martial',ICON={martial:'🥋',boxing:'🥊',football:'⚽'},CC={Bitweight:'#4cc9f0',Byteweight:'#80ed99',Kiloweight:'#f9c74f',Megaweight:'#f8961e',Gigaweight:'#f94144'};
// Boxeo: cinturón de campeón en SVG (correa + placas). c = color de la joya/ribete, st = color de la correa. Escala con el tamaño de letra.
const belt=(c='#c8102e',st='#151515')=>`<svg viewBox='0 0 64 32' aria-hidden='true' style='width:2em;height:1em;display:inline-block;vertical-align:-.15em'><path d='M1 11Q16 7 32 9T63 11V21Q48 25 32 23T1 21Z' fill='${st}' stroke='#ffd84d' stroke-width='1'/><path d='M3 13.500H8M3 18.500H8M56 13.500H61M56 18.500H61' stroke='${c}' stroke-width='2'/><g fill='#ffd84d' stroke='#6b4700' stroke-width='1.200'><rect x='9' y='10' width='9' height='12' rx='3'/><rect x='46' y='10' width='9' height='12' rx='3'/><path d='M25 2H39L47 9V23L39 30H25L17 23V9Z'/></g><circle cx='32' cy='16' r='9' fill='${c}' stroke='#6b4700' stroke-width='1.500'/><path d='M32 9L34 13.500L39 14L35.200 17.300L36.400 22L32 19.500L27.600 22L28.800 17.300L25 14L30 13.500Z' fill='#fff3b0'/></svg>`;
const cev=s=>isM(s)?last(s):(last(s).evs||{})[V.ev];                       // evento (cuadro) que se está viendo
const SC=s=>ty(s)=='boxing'?(V.ev=='f16'?'all':'cat:'+V.ev):'fb';          // ámbito de la tabla general para la posición
const started=s=>{const q=last(s);return !!(q.lg||Object.keys(q.evs||{}).length)};
const evKeys=s=>{const q=last(s);return[...(q.lg?[['lg','⚽ Liga']]:[]),...Object.keys(q.evs||{}).map(k=>[k,k=='f16'?'👑 Torneo de los 16':k=='cup'?'🏅 Copa':k]),...(q.rel?[['rel','🔁 Ascenso/Descenso']]:[])]};
const sDone=s=>{const q=last(s),e=q.evs||{};if(ty(s)=='boxing')return e.f16&&e.f16.champ;if(!(e.cup&&e.cup.champ))return false;return q.lg&&q.lg.v==2?!!q.lg.champ&&(!q.rel||!!q.rel.done):true};
// Distintivos de títulos vigentes (el último campeón de cada título)
function bdg(s,id){const H=holders(s),o=[];
 if(ty(s)=='boxing'){const cs=CATS.filter(c=>H.cats[c]==id),w=H.world==id;
  if(w&&cs.length)o.push(`<span class='bx abs'>${belt('#c8102e','#8b0000')} Campeón Absoluto · Doble Campeón</span>`);else if(w)o.push(`<span class='bx world'>${belt()} Campeón Mundial</span>`);
  cs.forEach(c=>o.push(`<span class='bx cat' style='--c:${CC[c]}'>${belt(CC[c])} Campeón Mundial de ${c}</span>`))}
 else{if(H.league==id)o.push("<span class='bx lg'>⭐ Campeón de Liga</span>");if(H.cup==id)o.push(`<span class='bx cup'>🏆 Campeón de Copa de ${esc(s.name)}</span>`)}
 return o.join('')}
// Escudo tipo sticker (solo el escudo, sin recorte ni ajuste automático). Campeón de Liga = 1 estrella encima; Campeón de Copa = trofeo; medalla del podio anterior
const shield=(f,c='')=>f&&f.img?`<img class='shd ${c}' src='${f.img}' alt='${esc(f.name)}'>`:`<div class='shd ph ${c}'>${esc((f&&f.name||'?')[0]).toUpperCase()}</div>`;
const eq=(s,f,c='')=>{const H=holders(s),m=MED[f.id];return `<span class='stw'>${shield(f,c)}${H.league==f.id?`<span class='star1' title='Campeón de Liga'>⭐</span>`:''}${H.cup==f.id?`<span class='cupi' title='Campeón de Copa'>🏆</span>`:''}${m?`<span class='medal'>${{gold:'🥇',silver:'🥈',bronze:'🥉'}[m]}</span>`:''}</span>`};
const bxAv=(f,c)=>`<div class='av ${c}'>${esc((f.name||'?')[0]).toUpperCase()}</div>`;
const pic=(s,f,c)=>ty(s)=='boxing'?belts(s,f,bxAv(f,c)):eq(s,f,c);
const nameX=(s,f)=>`${ty(s)=='football'?eq(s,f,'sm'):belts(s,f,bxAv(f,'sm'))} ${lk(f,flag(f)+esc(f.name||'—'))} ${bdg(s,f.id)}`;
// Flechas de posición: ▲ subió / ▼ bajó / – igual, comparando con la tabla antes del último partido jugado (P = ids en orden previo; undefined = sin columna de flechas)
const mvA=(P,id,i)=>{const j=P?P.indexOf(id):-1;return j<0||j==i?'<span style="color:#8a94b2">–</span>':j>i?'<span style="color:#3ddc84">▲</span>':'<span style="color:#ff4d4d">▼</span>'};
const prv=(s,ms,flt)=>{const l=lastOf(s,ms);return l?flt(rows(s,ms.filter(m=>m!==l))).map(r=>r.f.id):null};
// Fútbol: detalle de los títulos ganados (cuál es y en qué temporadas)
function titles(s,id){const chip=(c,i,n,ts)=>ts.length?`<span class='bx ${c}'>${i} ${n}${ts.length>1?' ×'+ts.length:''} · ${ts.map(x=>'T'+x).join(', ')}</span>`:'';
 const lg=s.seasons.filter(q=>q.lg&&q.lg.champ==id).map(q=>q.n),cp=s.seasons.filter(q=>q.evs&&q.evs.cup&&q.evs.cup.champ==id).map(q=>q.n);
 return `<b>${tt(s,id)}</b>${lg.length+cp.length?'<div>'+chip('lg','⭐','Liga',lg)+chip('cup','🏆','Copa',cp)+'</div>':''}`}
// Boxeo: detalle de los títulos ganados (cada categoría y el Mundial, con sus temporadas)
function bxTitles(s,id){const chip=(k,cl,n,col)=>{const ts=s.seasons.filter(q=>q.evs&&q.evs[k]&&q.evs[k].champ==id).map(q=>q.n);return ts.length?`<span class='bx ${cl}'${col?` style='--c:${col}'`:''}>${belt(col)} ${n}${ts.length>1?' ×'+ts.length:''} · ${ts.map(x=>'T'+x).join(', ')}</span>`:''};
 const h=CATS.map(c=>chip(c,'cat',c,CC[c])).join('')+chip('f16','world','Mundial');
 return `<b>${tt(s,id)}</b>${h?'<div>'+h+'</div>':''}`}
function tbl(s,R,gen,P,zc){const bx=ty(s)=='boxing',h=bx?['Pts','PG','PP','KO','Dif.']:['PTS','PJ','G','E','P','GF','GC','DG'];
 return `<table class='lt' style='--n:${h.length}'><tr><th>#</th><th>${bx?'Boxeador':'Equipo'}</th>${h.map(x=>`<th>${x}</th>`).join('')}${gen?"<th class='ti'>Títulos</th>":''}</tr>${R.map((r,i)=>`<tr${zc&&zc(i)?` class='${zc(i)}'`:''}><td>${i+1}${P!==undefined?' '+mvA(P,r.f.id,i):''}</td><td class='eq'>${nameX(s,r.f)}</td>${(bx?[`<b>${r.p}</b>`,r.w,r.l,r.ko,r.gf-r.ga]:[`<b>${r.p}</b>`,r.g,r.w,r.dr,r.l,r.gf,r.ga,r.gf-r.ga]).map(x=>`<td>${x}</td>`).join('')}${gen?`<td class='ti'>${bx?bxTitles(s,r.f.id):titles(s,r.f.id)}</td>`:''}</tr>`).join('')}</table>`}
function homeX(){const t=V.nt||'martial';
 return `<div class="card"><h3>Nueva serie</h3><div class="row"><input id="ns" placeholder="Nombre de la serie" value="${esc(V.nn||'')}" style="flex:1;min-width:180px"><select id="nt" data-nt="1" style="width:auto"><option value="martial" ${t=='martial'?'selected':''}>🥋 Artes Marciales</option><option value="boxing" ${t=='boxing'?'selected':''}>🥊 Boxeo</option><option value="football" ${t=='football'?'selected':''}>⚽ Fútbol</option></select>${t=='martial'?`<select id="nr" style="width:auto"><option value="1">1 round</option><option value="3" selected>Mejor de 3</option><option value="5">Mejor de 5</option></select>`:t=='football'?`<select id="nf" style="width:auto"><option value="league2">Liga (ida y vuelta) + Copa</option><option value="league1">Liga (solo ida) + Copa</option><option value="cup">Solo Copa</option></select>`:''}<button data-act="newS">Crear</button></div></div>`}
function seriesCard(s){const c=isM(s)?champOf(s):(ty(s)=='boxing'?holders(s).world:holders(s).cup||holders(s).league),u={martial:'peleadores',boxing:'boxeadores',football:'equipos'}[ty(s)];
 return `<div class="card row"><div style="flex:1"><h3 style="margin:0">${ICON[ty(s)]} ${esc(s.name)}</h3><span class="mut">${s.fighters.length} ${u} · Temporada ${s.seasons.length}</span> ${c?`<span class="badge">${ty(s)=='boxing'?belt():'👑'} ${esc(fm(s,c)?.name)}</span>`:''}</div><button data-act="open" data-id="${s.id}">Abrir</button><button class="g" data-act="delS" data-id="${s.id}">Papelera</button></div>`}
function fightersX(s){const bx=ty(s)=='boxing',lock=started(s);
 return `<div class='card row'><label>Nombre <input data-s='name' value='${esc(s.name)}'></label></div>
${s.fighters.map(f=>`<div class='card frow'><label style='cursor:pointer'>${bx?belts(s,f,bxAv(f,'')):shield(f)}${bx?'':`<input type='file' accept='image/png,image/webp' hidden data-img='${f.id}'>`}</label><div class='f'><input data-f='name' data-id='${f.id}' placeholder='${bx?'Nombre del boxeador':'Nombre del equipo'}' value='${esc(f.name)}'>${bx?`<div class='cb'>${flag(f)}<input class='cb-in' data-id='${f.id}' placeholder='País (escribe para filtrar)' value='${esc(countryName(f.country))}' autocomplete='off'><div class='cb-list' hidden></div></div><select data-f='cat' data-id='${f.id}'><option value=''>Categoría…</option>${CATS.map(c=>`<option ${f.cat==c?'selected':''}>${c}</option>`).join('')}</select>`:''}${lock?'':`<button class='g' data-act='delF' data-id='${f.id}'>Quitar</button>`}</div></div>`).join('')}
${lock?'<p class="mut">La temporada ya empezó: puedes editar datos, no la cantidad.</p>':`<div class='row'><label class='fbtn' title='Columnas: ${bx?'Nombre, País, Categoría':'Nombre'}'>Importar desde Excel<input type='file' accept='.xlsx,.xls,.csv' hidden data-xls='1'></label><button class='g' data-act='tpl'>Descargar plantilla</button><button data-act='addF' data-n='1'>+ ${bx?'Boxeador':'Equipo'}</button><button class='g' data-act='addF' data-n='4'>+4</button><span class='mut'>${s.fighters.length}${bx?' · mínimo 2 por categoría para que juegue':' · mínimo 2'}</span></div>`}`}
function tourneyX(s){const q=last(s),bx=ty(s)=='boxing',ks=evKeys(s);if(q.lg&&jorn(s,q.lg))save();
 if(!ks.length){const n=s.fighters.length,ok=s.fighters.every(f=>f.name)&&(bx?s.fighters.every(f=>f.cat)&&CATS.some(c=>s.fighters.filter(f=>f.cat==c).length>1):n>1);
  return `<div class='card'><h3>Temporada ${q.n}</h3><p>${bx?CATS.map(c=>`${c}: ${s.fighters.filter(f=>f.cat==c).length}`).join(' · ')+'. Cada categoría con 2+ boxeadores juega su torneo; al terminar, los 16 mejores de la tabla global juegan el Torneo Mundial.':s.fmt=='league'?`Liga ${s.legs==2?'ida y vuelta':'solo ida'} entre ${n} equipos (fase 1, todos contra todos). 1-8: cuadrangulares de Liga (2 grupos al azar, el 1º de cada grupo a la Final) · 1-16: Copa · últimos 3: ascenso/descenso.`:`Copa de eliminación con ${n} equipos.`}</p>${ok?'':`<p class='err'>${bx?'Todos los boxeadores necesitan nombre y categoría, y alguna categoría debe tener 2+.':'Necesitas al menos 2 equipos con nombre.'}</p>`}<button data-act='startX' ${ok?'':'disabled'}>Iniciar temporada</button></div>`}
 if(!ks.some(x=>x[0]==V.ev))V.ev=ks[0][0];if(V.fight)return fightX(s);
 const pills=`<div class='row' style='margin-bottom:10px'>${ks.map(([k,n])=>`<div class='tab ${k==V.ev?'on':''}' data-act='evk' data-k='${k}'>${n}</div>`).join('')}</div>`;
 return pills+(V.ev=='lg'?leagueView(s):V.ev=='rel'?relView(s):eventView(s,cev(s)))+(sDone(s)?`<div class='card row'><span>Temporada ${q.n} terminada.</span><button data-act='seq'>Crear secuela</button></div>`:'')}
function champCard(s,e){const c=e.champ&&fm(s,e.champ);if(!c)return '';const bx=ty(s)=='boxing',w=V.ev=='f16',
 t=bx?(w?belt()+' Campeón Mundial':belt(CC[V.ev])+' Campeón Mundial de '+V.ev):'🏅 Campeón de Copa de '+esc(s.name);
 return `<div class='card champ ${w?'wc':''}'><div class='crown'>${bx?belt(w?undefined:CC[V.ev]):'🏆'}</div>${pic(s,c,'')}<h2>${flag(c)}${esc(c.name)}</h2><p>${t}</p>${bx&&w&&holders(s).cats[c.cat]==c.id?`<span class='bx abs'>Campeón Absoluto</span>`:''}${!bx?`<p>${cupPod(s,e).map((id,i)=>'🥇🥈🥉'.match(/./gu)[i]+' '+esc(fm(s,id).name)).join(' · ')}</p>`:''}</div>`}
function eventView(s,e){return (champCard(s,e)||(needDraw(e)?`<button data-act="draw" style="margin-bottom:12px" ${V.rv!=null?'disabled':''}>🎲 Sortear primera ronda</button>`:`<button data-act="go" style="margin-bottom:12px" ${V.rv!=null?'disabled':''}>Siguiente pelea</button>`))+bracket(s,e)}
// Zonas de la fase 1 (solo ligas v2): verde 1-8 Liga · amarillo 9-16 Copa · rojo últimos 3 (descenso)
const zcls=n=>{const z=zones(n);return i=>i<z.L?'zg':i<z.C?'zy':z.R&&i>=n-z.R?'zr':''};
const zleg=n=>{const z=zones(n);return `<p class='mut leg'>🟩 Cuadrangulares de Liga (1-${z.L})${z.C>z.L?` · 🟨 Copa (${z.L+1}-${z.C})`:''}${z.R?` · 🟥 Ascenso/Descenso (últimos ${z.R})`:''}</p>`};
const v2=q=>!!(q.lg&&q.lg.v==2);
const p1T=(s,q)=>{const ms=seasonM(s,q),n=q.lg&&q.lg.rk?q.lg.rk.length:s.fighters.length;return tbl(s,rows(s,ms),0,prv(s,ms,x=>x),v2(q)?zcls(n):null)+(v2(q)?zleg(n):'')};
const fixHtml=(s,fx)=>`<div style='max-height:260px;overflow:auto'>${fx.map((m,i)=>(i==0||fx[i-1].r!=m.r?`<h4 style='margin:10px 0 4px'>Jornada ${m.r}</h4>`:'')+`<div class='row'><span style='flex:1;text-align:right'>${esc(fm(s,m.a).name)}</span><b>${m.done?m.sa+' - '+m.sb:'vs'}</b><span style='flex:1'>${esc(fm(s,m.b).name)}</span></div>`).join('')}</div>`;
// Cuadrangulares: 1º de cada grupo (finalista) en verde
const grpHtml=(s,q,fx)=>{const l=q.lg;if(!l.gr)return '';return l.gr.map((g,j)=>`<div class='card'><h3>Liga · Cuadrangular ${'AB'[j]}</h3>${tbl(s,rows(s,g.fx.filter(m=>m.done),g.ids,null,l.rk),0,undefined,i=>i==0?'zg':'')}<p class='mut leg'>🟩 Pasa a la Final</p>${fx?fixHtml(s,g.fx):''}</div>`).join('')+finHtml(s,q)};
const finHtml=(s,q)=>{const f=q.lg.fin;if(!f)return '';const A=fm(s,f.a),B=fm(s,f.b);
 return `<div class='card'><h3>🏆 Final de Liga</h3><div class='row'><span style='flex:1;text-align:right'><span class='fz'>${nameX(s,A)}</span></span><b>${f.done?f.sa+' - '+f.sb+(f.sa==f.sb?' (pen.)':''):'vs'}</b><span style='flex:1'><span class='fz'>${nameX(s,B)}</span></span></div></div>`};
// Ascenso/descenso: 3 primeros ascienden (verde), 3 últimos descienden (rojo)
const relOn=q=>!!(q.rel&&q.rel.fx);
const relT=(s,q)=>{const r=q.rel,k=r.low.length;return tbl(s,rows(s,r.fx.filter(m=>m.done),r.ids,r.ext,r.ids),0,undefined,i=>i<k?'zg':i>=r.ids.length-k?'zr':'')+`<p class='mut leg'>🟩 Ascienden · 🟥 Descienden</p>`};
const nextL=lg=>{const i=lg.fx.findIndex(m=>!m.done);if(i>=0)return{k:'fx',i,t:'Jornada '+lg.fx[i].r};
 if(lg.gr){const c=lg.gr.map((g,j)=>({k:'g'+j,i:g.fx.findIndex(m=>!m.done),g})).filter(x=>x.i>=0).sort((a,b)=>a.g.fx[a.i].r-b.g.fx[b.i].r)[0];if(c)return{k:c.k,i:c.i,t:'Cuadrangular '+'AB'[+c.k[1]]+' · Jornada '+c.g.fx[c.i].r}}
 if(lg.fin&&!lg.fin.done)return{fin:1,t:'Final'};return null};
function leagueView(s){const q=last(s),lg=q.lg,nx=nextL(lg),c=lg.champ&&fm(s,lg.champ),all=[...lg.fx,...(lg.gr||[]).flatMap(g=>g.fx),...(lg.fin?[lg.fin]:[])],d=all.filter(m=>m.done).length;
 return (c?`<div class='card champ'><div class='crown'>🏆</div>${eq(s,c,'')}<h2>${flag(c)}${esc(c.name)}</h2><p>Campeón de Liga${lg.v==2?'':' · la Copa la juegan los 8 mejores'}</p></div>`:`<button data-act='goL' style='margin-bottom:12px'>Siguiente partido${nx?' · '+nx.t:''} (${d}/${all.length})</button>`)
 +`<div class='card'><h3>${lg.v==2?'Fase 1 · Todos contra todos':'Clasificación'}</h3>${p1T(s,q)}</div>${grpHtml(s,q,1)}<div class='card'><h3>Partidos${lg.v==2?' · fase 1':''}</h3>${fixHtml(s,lg.fx)}</div>`}
// Ascenso/Descenso: los últimos de la liga + equipos que se ingresan a mano
function relView(s){const q=last(s),r=q.rel,pv=[...new Set(s.seasons.flatMap(x=>x.rel?x.rel.ext.filter(e=>e.name).map(e=>e.name):[]))];
 if(!r.fx)return `<div class='card'><h3>🔁 Ascenso / Descenso</h3><p>Juegan los ${r.low.length} últimos de la liga y ${r.ext.length} equipos que ingresas a mano. Todos contra todos: los ${r.low.length} primeros ascienden y los ${r.low.length} últimos descienden.</p>
 <h4>Últimos de la liga</h4>${r.low.map(id=>{const f=fm(s,id);return `<div class='row'>${eq(s,f,'sm')}<span>${flag(f)}${esc(f.name)}</span></div>`}).join('')}
 <h4>Equipos a ingresar</h4><datalist id='pvx'>${pv.map(n=>`<option value='${esc(n)}'>`).join('')}</datalist>${r.ext.map(e=>`<div class='card frow'><label style='cursor:pointer'>${shield(e)}<input type='file' accept='image/png,image/webp' hidden data-img='${e.id}'></label><div class='f'><input data-f='name' data-id='${e.id}' list='pvx' placeholder='Nombre del equipo (escribe o elige uno anterior)' value='${esc(e.name)}'></div></div>`).join('')}
 <button data-act='startR'>Iniciar ascenso/descenso</button></div>`;
 const nx=r.fx.find(m=>!m.done),d=r.fx.filter(m=>m.done).length,lo=r.ids.slice().length,up=r.done?rows(s,r.fx,r.ids,r.ext,r.ids):0;
 return (r.done?`<div class='card'><h3>Resultado</h3><p>🟩 Ascienden: <b>${up.slice(0,r.low.length).map(x=>esc(x.f.name)).join(', ')}</b></p><p>🟥 Descienden: <b>${up.slice(-r.low.length).map(x=>esc(x.f.name)).join(', ')}</b></p><p class='mut'>Actualiza los equipos al crear la secuela de la temporada.</p></div>`:`<button data-act='goR' style='margin-bottom:12px'>Siguiente partido${nx?' · Jornada '+nx.r:''} (${d}/${r.fx.length})</button>`)
 +`<div class='card'><h3>🔁 Ascenso / Descenso</h3>${relT(s,q)}</div><div class='card'><h3>Partidos</h3>${fixHtml(s,r.fx)}</div>`}
// Partido en juego: fase 1 / cuadrangular / ascenso-descenso (empate permitido) o final y copa (sin empate: penales)
const refM=(s,q,f)=>{if(f.fin)return{m:q.lg.fin,ko:1,o:q.lg,t:'Liga · Final'};
 if(f.lg!=null){const k=f.k||'fx',m=(k=='rel'?q.rel.fx:k[0]=='g'?q.lg.gr[+k[1]].fx:q.lg.fx)[f.lg];return{m,ko:0,o:q.lg,t:(k=='rel'?'Ascenso/Descenso':k[0]=='g'?'Liga · Cuadrangular '+'AB'[+k[1]]:'Liga')+' · Jornada '+m.r}}
 const e=cev(s);return{m:e.bracket[f.r][f.i],ko:1,o:e,t:(V.ev=='f16'?'Torneo de los 16':ty(s)=='boxing'?V.ev:'Copa')+' · '+rname(f.r,e)}};
function fightX(s){const q=last(s),X=refM(s,q,V.fight),m=X.m,bx=ty(s)=='boxing',RK=rankX(s,bx?SC(s):'fb'),F=V.fv||{},A=fm(s,m.a),B=fm(s,m.b);
 const side=f=>`<div class='side'><div class='pw'>${pic(s,f,'xl')}<span class='pos' data-act='stat' data-id='${f.id}' title='Ver estadísticas'>${RK[f.id]??'–'}</span></div><span class='fn'>${flag(f)}${esc(f.name)}</span><div>${bdg(s,f.id)}</div></div>`;
 const inp=k=>`<input type='number' min='0' data-fv='${k}' placeholder='0' value='${F[k]??''}'>`,stp=(k,n)=>`<div class='stp'><button type='button' data-act='stp' data-k='${k}' data-d='1' aria-label='Sumar gol a ${esc(n)}'>▲</button>${inp(k)}<button type='button' data-act='stp' data-k='${k}' data-d='-1' aria-label='Restar gol a ${esc(n)}'>▼</button></div>`,opt=(k,v,t)=>`<option value='${v}' ${F[k]==v?'selected':''}>${t}</option>`;
 const head=`<div class='jg'><span></span><b>${esc(A.name)}</b><b>${esc(B.name)}</b>`;
 const form=bx?`${head}${[0,1,2].map(i=>`<span class='mut'>Juez ${i+1}</span>${inp('ja'+i)}${inp('jb'+i)}`).join('')}</div><label>Resultado <select data-fv='ko'>${opt('ko','','Decisión de los jueces')}${opt('ko','a','KO de '+esc(A.name))}${opt('ko','b','KO de '+esc(B.name))}</select></label>`
  :`<div class='jg gol'><span></span><b>${esc(A.name)}</b><b>${esc(B.name)}</b><span class='mut'>Goles</span>${stp('ga',A.name)}${stp('gb',B.name)}</div>${X.ko?`<label>Si hay empate, gana en penales <select data-fv='pen'>${opt('pen','','—')}${opt('pen','a',esc(A.name))}${opt('pen','b',esc(B.name))}</select></label>`:''}`;
 return `<div class='row'><button class='g' data-act='back'>← Volver</button><h3 style='margin:0'>${X.t}</h3></div>
<div class='stage'>${side(A)}<div class='vs'>VS</div>${side(B)}</div><div class='card'>${form}<button data-act='okX' style='margin-top:10px'>Confirmar resultado</button></div>${bx?`<p class='mut'>KO +5 · Unánime +3 · Dividida +2 · Derrota dividida +1 · Derrota unánime 0 · Derrota por KO −1</p>`:''}`}
function tablesX(s){const q=last(s);
 if(ty(s)=='football')return `<div class='card'><h3>Temporada ${q.n}</h3>${p1T(s,q)}</div>${grpHtml(s,q)}${relOn(q)?`<div class='card'><h3>🔁 Ascenso / Descenso</h3>${relT(s,q)}</div>`:''}<div class='card'><h3>Tabla general</h3>${tbl(s,rows(s,scopeM(s,'fb')),1,prv(s,scopeM(s,'fb'),x=>x))}</div>`;
 const c=V.tc||CATS[0],ofc=r=>r.filter(x=>x.f.cat==c);
 return `<div class='row' style='margin-bottom:10px'>${CATS.map(k=>`<div class='tab ${k==c?'on':''}' data-act='tcat' data-k='${k}'>${k}</div>`).join('')}</div>
<div class='card'><h3>${c} · temporada ${q.n}</h3>${tbl(s,ofc(rows(s,seasonM(s,q,'cat:'+c))),0,prv(s,seasonM(s,q,'cat:'+c),ofc))}</div><div class='card'><h3>${c} · tabla general</h3>${tbl(s,ofc(rows(s,scopeM(s,'cat:'+c))),1,prv(s,scopeM(s,'cat:'+c),ofc))}</div>
<div class='card'><h3>Tabla general global</h3>${tbl(s,rows(s,scopeM(s,'all')),1,prv(s,scopeM(s,'all'),x=>x))}</div>`}
function histX(s){const ps=s.seasons.filter(q=>q.lg||Object.keys(q.evs||{}).length);if(!ps.length)return '<p class="mut">Aún no hay temporadas jugadas.</p>';
 const q=ps.find(x=>x.n==V.hs)||ps[ps.length-1],evs=[...(q.lg?[['lg','Liga']]:[]),...Object.keys(q.evs).map(k=>[k,k=='f16'?'Torneo de los 16 (Campeón Mundial)':k=='cup'?'Copa':k]),...(q.rel?[['rel','Ascenso / Descenso']]:[])];
 return `<div class="row" style="margin-bottom:10px">${ps.map(x=>`<button class="${x.n==q.n?'':'g'}" data-act="hs" data-n="${x.n}">Temporada ${x.n}</button>`).join('')}</div>`+evs.map(([k,t])=>{const e=k=='lg'||k=='rel'?null:q.evs[k],c=k=='rel'?null:fm(s,k=='lg'?q.lg.champ:e.champ);
  return `<div class='card'><h3>${t}</h3>${c?`<div>${ty(s)=='boxing'?belt(CC[k]):'🏆'} <b>${flag(c)}${esc(c.name)}</b></div>`:k=='rel'?'':'<p class="mut">En curso</p>'}${e?bracket(s,e):k=='rel'?relOn(q)?relT(s,q):'<p class="mut">Sin jugar</p>':p1T(s,q)}</div>${k=='lg'?grpHtml(s,q):''}`}).join('')}
function detailX(s,f,X,RK,ev){const bx=ty(s)=='boxing',bw=victim(s,X.op),bl=rival(s,X.op),ops=Object.values(X.op).filter(p=>fm(s,p.id)).sort((a,b)=>b.res.length-a.res.length),c=(k,t)=>`<span style='color:${k}'>${t}</span>`;
 return `<div class='row'>${pic(s,f,'md')}<div><h2 style='margin:0'>${flag(f)}${esc(f.name)}</h2><div class='sty fn'>${bx?esc(f.cat||'Sin categoría'):''}</div><div>${bdg(s,f.id)}</div><div class='mut'>Posición en la tabla general${bx?(ev=='f16'?' global':' de '+esc(ev||'')):''}: <b>${RK[f.id]??'–'}</b></div></div></div>
<div class='row' style='margin:14px 0'>${ring(X.w,X.l)}<div><div><b>${X.f}</b> ${bx?'peleas':'partidos'}: ${c('#3ddc84',X.w+' G')}${bx?'':' · '+X.d+' E'} · ${c('#ff4d4d',X.l+' P')} (${pct(X.w,X.l)}% victorias)</div><div>Puntos: <b>${X.pts}</b>${bx?` · KO: <b>${X.ko}</b> · Tarjetas ${X.rw}-${X.rl}`:` · Goles ${X.rw}-${X.rl}`}</div></div></div>
${bw?opc(s,bw,'Víctima favorita'):''}${bl?opc(s,bl,'Mayor rival'):''}<h3>Rivales enfrentados</h3>${ops.length?ops.map(p=>opc(s,p,'')).join(''):'<p class="mut">Aún sin partidos.</p>'}
<div class='card row'><select id='cs' style='flex:1'>${s.fighters.filter(x=>x.id!=f.id).map(x=>`<option value='${x.id}'>${esc(x.name)}</option>`).join('')}</select><button data-act='cmp'>Comparar</button></div>`}
// Comparador: tasa de victorias y de puntos a favor (suavizadas) + ventaja directa
function cmpViewX(s,a,b){const A=fstatsX(s,a.id),B=fstatsX(s,b.id),bx=ty(s)=='boxing',h=A.op[b.id]||{w:0,l:0,res:[]},hf=h.res.length,
 m=X=>({wr:(X.w+X.d/2+1)/(X.f+2),rr:(X.rw+1)/(X.rw+X.rl+2)}),ma=m(A),mb=m(B),ra=.5*ma.wr+.5*ma.rr,rb=.5*mb.wr+.5*mb.rr;let p=ra/(ra+rb);if(hf)p=.7*p+.3*((h.w+1)/(h.w+h.l+2));
 const w=p>=.5?a:b,pw=Math.max(p,1-p),conf=pw<.55?'muy parejo':pw<.65?'ligera ventaja':'favorito claro',avg=(X,k)=>X.f?X[k]/X.f:0;
 const g=(X,Y)=>Math.max(0,Math.round((avg(X,'rw')+avg(Y,'rl'))/2)),ga=g(A,B),gb=g(B,A),gw=p>=.5?ga:gb,gl=p>=.5?gb:ga,
  res=bx?(pw>.75?'por KO o decisión unánime':pw>.6?'por decisión unánime':'por decisión dividida'):(gw>gl?`${gw}-${gl}`:`${gl+1}-${gl}`),why=[];
 if(A.f+B.f==0)why.push('ninguno tiene historial: 50/50');else{if(ma.wr!=mb.wr)why.push(`${esc((ma.wr>mb.wr?a:b).name)} tiene mejor % de victorias (${pct(A.w,A.l)}% vs ${pct(B.w,B.l)}%)`);why.push(hf?`cara a cara: ${h.w}-${h.l} para ${esc(a.name)}`:'nunca se han enfrentado: pesa solo su historial general')}
 const row=(l,x,y)=>`<tr><td>${x}</td><th style='text-align:center'>${l}</th><td style='text-align:right'>${y}</td></tr>`;
 return `<button class='g' data-act='cmpOff'>← Volver</button><div class='stage' style='margin:8px 0'><div class='side'>${pic(s,a,'md')}<span class='fn'>${flag(a)}${esc(a.name)}</span></div><div class='vs'>VS</div><div class='side'>${pic(s,b,'md')}<span class='fn'>${flag(b)}${esc(b.name)}</span></div></div>
<table>${row(bx?'Peleas':'Partidos',A.f,B.f)}${row('% victorias',pct(A.w,A.l)+'%',pct(B.w,B.l)+'%')}${row('Puntos',A.pts,B.pts)}${row(bx?'KO':'Goles',bx?A.ko:A.rw+'-'+A.rl,bx?B.ko:B.rw+'-'+B.rl)}${row('Cara a cara',h.w,h.l)}</table>
<div class='card' style='margin-top:12px;border-left:4px solid var(--gold)'><h3 style='margin:0'>🏆 ${A.f+B.f?esc(w.name)+' ('+Math.round(pw*100)+'%, '+conf+')':'Sin favorito'}</h3>${A.f+B.f?`<p>Resultado probable: <b>${res}</b> a favor de ${esc(w.name)}.</p>`:''}<ul>${why.map(x=>`<li>${x}</li>`).join('')}</ul></div>`}
Object.assign(A,{
 startX(){const s=cur(),q=last(s);q.evs=q.evs||{};
  if(ty(s)=='boxing'){CATS.forEach(c=>{const ids=s.fighters.filter(f=>f.cat==c).map(f=>f.id);if(ids.length>1)q.evs[c]=mkEv(seed(s,ids,'cat:'+c))})}
  else if(s.fmt=='league')q.lg={v:2,fx:fixtures(s.fighters.map(f=>f.id),s.legs),cnt:0};
  else q.evs.cup=mkEv(seed(s,s.fighters.map(f=>f.id),'fb'));
  V.ev=null;save();render()},
 evk(t){V.ev=t.dataset.k;V.fight=null;render()},tcat(t){V.tc=t.dataset.k;render()},
 goL(){const n=nextL(last(cur()).lg);if(n){V.fight=n.fin?{fin:1}:{lg:n.i,k:n.k};V.fv={};render()}},
  goR(){const i=last(cur()).rel.fx.findIndex(m=>!m.done);if(i>=0){V.fight={lg:i,k:'rel'};V.fv={};render()}},
  startR(){const s=cur(),q=last(s),r=q.rel;if(!r||r.fx)return;const nm=x=>norm(x.name||''),all=[...r.low.map(id=>fm(s,id)),...r.ext],ns=[...s.fighters,...r.ext].map(nm);
   if(r.ext.some(e=>!e.name.trim()))return alert('Escribe el nombre de los '+r.ext.length+' equipos que ingresan.');
   if(r.ext.some(e=>ns.filter(x=>x==nm(e)).length>1))return alert('Hay nombres repetidos: cada equipo debe tener un nombre distinto.');
   r.ext.forEach(e=>{if(e.img)return;const p=s.seasons.flatMap(x=>x.rel&&x.rel!==r?x.rel.ext:[]).find(x=>x.img&&norm(x.name)==norm(e.name));if(p)e.img=p.img});
   r.ids=all.map(f=>f.id);r.fx=fixtures(r.ids,s.legs);save();render()},
 stp(b){const i=document.querySelector(`input[data-fv='${b.dataset.k}']`),v=Math.max(0,(parseInt(i.value)||0)+ +b.dataset.d);i.value=v;(V.fv=V.fv||{})[b.dataset.k]=String(v)},
 okX(){const s=cur(),q=last(s),X=refM(s,q,V.fight),m=X.m,F=V.fv||{},n=k=>Math.max(0,parseInt(F[k])||0);
  if(ty(s)=='boxing'){const ja=[0,1,2].map(i=>n('ja'+i)),jb=[0,1,2].map(i=>n('jb'+i)),r=boxRes(ja,jb,F.ko||'');if(!r)return alert('Empate en las tarjetas: indica un KO o corrige las puntuaciones (la eliminación necesita ganador).');
   Object.assign(m,{ja,jb,sa:ja.reduce((x,y)=>x+y,0),sb:jb.reduce((x,y)=>x+y,0),w:m[r.w],k:r.k,pa:r.pa,pb:r.pb})}
  else{const ga=n('ga'),gb=n('gb'),r=fbRes(ga,gb,F.pen||'',!!X.ko);if(!r)return alert('Hay empate: elige quién gana en los penales.');
   Object.assign(m,{sa:ga,sb:gb,pa:r.pa,pb:r.pb,done:true});if(r.w)m.w=m[r.w]}
  const o=X.o;m.n=o.cnt=(o.cnt||0)+1;m.t=Date.now();if(o!==q.lg)adv(o,V.fight.r,V.fight.i,m);
  chk(s);V.fight=null;V.fv={};save();render()}
});
