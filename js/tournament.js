// Lógica pura de torneos: llaves, play-offs, tablas, estadísticas, podio y comparador (sin DOM ni red).
export const last=s=>s.seasons[s.seasons.length-1],fm=(s,id)=>s.fighters.find(f=>f.id===id)||xt(s).find(f=>f.id===id),xt=s=>s.seasons.flatMap(q=>q.rel?q.rel.ext:[]),uid=()=>Math.random().toString(36).slice(2,9);
// ---------- Lógica de torneo (eliminación simple, potencias de 2) ----------
export const need=s=>Math.ceil(s.rounds/2);
export const isPow2=n=>n>=2&&(n&(n-1))===0;
// Regla Score7: si hay más peleadores que el tamaño estándar (potencia de 2), los peor ubicados de la tabla general juegan play-offs
export function ranked(s){const t={};s.fighters.forEach(f=>t[f.id]={t:0,p:0,d:0,r:Math.random()});s.seasons.forEach(q=>{const x=stats(s,q);s.fighters.forEach(f=>{t[f.id].t+=x[f.id].t;t[f.id].p+=x[f.id].w;t[f.id].d+=x[f.id].w-x[f.id].l})});return s.fighters.map(f=>f.id).sort((a,b)=>t[b].p-t[a].p||t[b].d-t[a].d||t[b].r-t[a].r)}
export function build(s){const se=last(s),n=s.fighters.length;let P=1;while(P*2<=n)P*=2;const k=n-P,rk=ranked(s);
 const po=rk.slice(n-2*k),direct=rk.slice(0,n-2*k).sort(()=>Math.random()-.5);
 // Play-offs: mejor vs peor del grupo; el ganador de la pelea j ocupa el hueco j del primer round del cuadro principal
 const r0=Array.from({length:k},(_,j)=>({a:po[j],b:po[2*k-1-j]}));
 const r1=Array.from({length:P/2},()=>({}));se.drawn=false;if(k)se.direct=direct;else direct.forEach((id,q)=>{r1[q>>1][q%2?'b':'a']=id});
 const rs=[];if(k)rs.push(r0);rs.push(r1);for(let m=P/2;m>1;m/=2)rs.push(Array.from({length:m/2},()=>({})));se.po=k>0;se.bracket=rs}
export function nextMatch(se){for(let r=0;r<se.bracket.length;r++)for(let i=0;i<se.bracket[r].length;i++){const m=se.bracket[r][i];if(m.a&&m.b&&!m.w)return{r,i}}return null}
export function rname(r,se){if(se.po&&r==0)return 'Play-offs';const o=se.po?1:0,t=se.bracket.length-o,q=r-o,l=t-q;return l==1?'Final':l==2?'Semifinal':l==3?'Cuartos':l==4?'Octavos':'Ronda '+(q+1)}
export function stats(s,se,skip){const o={};s.fighters.forEach(f=>o[f.id]={w:0,l:0,t:0,p:0});
 (se.bracket||[]).forEach((rd,ri)=>rd.forEach(m=>{if(!m.w||m===skip||(se.po&&ri==0))return;if(o[m.w])o[m.w].p++;if(o[m.a]){o[m.a].w+=m.sa;o[m.a].l+=m.sb}if(o[m.b]){o[m.b].w+=m.sb;o[m.b].l+=m.sa}}));
 if(se.champ&&!skip&&o[se.champ])o[se.champ].t=1;return o}
// Última pelea del cuadro principal (los play-offs no mueven la tabla)
export function lastMain(se){let b=null;(se.bracket||[]).forEach((rd,ri)=>rd.forEach(m=>{if(m.w&&m.n&&(!b||m.n>b.m.n))b={m,ri}}));return b&&!(se.po&&b.ri==0)?b.m:null}
// Podio de la temporada pasada: campeón (oro), finalista (plata) y mejor de la tabla entre el resto (bronce)
export function podium(s){if(ty(s)!='martial')return podiumX(s);const q=s.seasons[s.seasons.length-2],o={};if(!q||!q.champ||!q.bracket)return o;
 const fin=q.bracket[q.bracket.length-1][0],ru=fin.a==q.champ?fin.b:fin.a,st=stats(s,q);
 const th=s.fighters.map(f=>f.id).filter(id=>id!=q.champ&&id!=ru).sort((a,b)=>st[b].w-st[a].w||(st[b].w-st[b].l)-(st[a].w-st[a].l))[0];
 o[q.champ]='gold';o[ru]='silver';if(th)o[th]='bronze';return o}
// Sorteo: mezcla Fisher-Yates y comprobación de si toca sortear la primera ronda tras los play-offs
export const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const needDraw=se=>se.po&&!se.drawn&&se.bracket[0].every(m=>m.w)&&!se.bracket[1].some(m=>m.w);
export const pct=(a,b)=>a+b?Math.round(100*a/(a+b)):0;
// Posición en la tabla GENERAL (puntos y diferencia acumulados de todas las temporadas; títulos desempatan)
export function rankMap(s,se,sc){if(ty(s)!='martial')return rankX(s,sc);const o={};s.fighters.map(f=>{let p=0,d=0,t=0,g=0;s.seasons.forEach(q=>{const x=stats(s,q)[f.id];p+=x.w;d+=x.w-x.l;t+=x.t;g+=x.w+x.l});return{id:f.id,p,d,t,g}}).sort((a,b)=>b.p-a.p||b.d-a.d||b.t-a.t).forEach((r,i)=>o[r.id]=r.g?i+1:'–');return o}
// Historial completo de un peleador (todas las temporadas, play-offs incluidos)
export function fstats(s,id){if(ty(s)!='martial')return fstatsX(s,id);const o={f:0,w:0,l:0,rw:0,rl:0,op:{}};
 s.seasons.forEach(q=>(q.bracket||[]).forEach((rd,ri)=>rd.forEach((m,mi)=>{if(!m.w||(m.a!=id&&m.b!=id))return;
  const me=m.a==id,r=me?m.sa:m.sb,x=me?m.sb:m.sa,e=me?m.b:m.a,win=m.w==id,k=q.n*1e5+(m.n||ri*100+mi),po=q.po&&ri==0;
  o.f++;win?o.w++:o.l++;o.rw+=r;o.rl+=x;
  const p=o.op[e]=o.op[e]||{id:e,w:0,l:0,kw:0,kl:0,rw:0,rl:0,mw:0,ml:0,res:[]};p.rw+=r;p.rl+=x;
  if(win){p.w++;p.kw=Math.max(p.kw,k)}else{p.l++;p.kl=Math.max(p.kl,k)}p.res.push({t:r+'-'+x+(po?'*':''),win,k})})));return o}
// Más ganado / mayor rival: el de más veces; si hay empate, el más reciente
export function topOp(op,k,kk){const a=Object.values(op).filter(p=>p[k]>0).sort((x,y)=>y[kk]-x[kk]);if(!a.length)return null;const mx=Math.max(...a.map(p=>p[k])),t=a.filter(p=>p[k]==mx);return t.length==1?t[0]:a[0]}
// Víctima favorita / mayor rival (todos los deportes). p.rw/p.rl = rounds (o tarjetas / goles) a favor y en contra frente a ese rival; mw/ml = mayor goleada a favor / en contra.
const by=(...f)=>(a,b)=>{for(const g of f){const d=g(a)-g(b);if(d)return d}return 0};
// Artes marciales y boxeo -> Víctima: más victorias; empate: menos rounds en contra (ideal 0). Rival: más derrotas; empate: menos rounds a favor (más humillante).
// Fútbol -> Víctima: más victorias; empate: mayor goleada y menos goles en contra. Rival: más derrotas; empate: mayor diferencia de goles en contra.
export function victim(s,op){const fb=ty(s)=='football',a=Object.values(op).filter(p=>p.w>0).sort(fb?by(p=>-p.w,p=>-p.mw,p=>p.rl,p=>-p.kw):by(p=>-p.w,p=>p.rl,p=>-p.kw));return a[0]||null}
export function rival(s,op){const fb=ty(s)=='football',a=Object.values(op).filter(p=>p.l>0).sort(fb?by(p=>-p.l,p=>-(p.rl-p.rw),p=>-p.ml,p=>-p.kl):by(p=>-p.l,p=>p.rw,p=>-p.kl));return a[0]||null}
export const champOf=s=>{const x=[...s.seasons].reverse().find(q=>q.champ);return x&&x.champ};

// ======== Boxeo y fútbol (type: 'boxing' | 'football'). Artes marciales = type ausente o 'martial' (sin cambios) ========
export const ty=s=>s.type||'martial';
export const CATS=['Bitweight','Byteweight','Kiloweight','Megaweight','Gigaweight'];
// Un "evento" es un cuadro con play-offs (igual que una temporada de artes marciales). rk = ids de mejor a peor en la tabla.
export function mkEv(rk){const n=rk.length;let P=1;while(P*2<=n)P*=2;const k=n-P,po=rk.slice(n-2*k),direct=sh(rk.slice(0,n-2*k)),r1=Array.from({length:P/2},()=>({})),rs=[];
 if(k)rs.push(Array.from({length:k},(_,j)=>({a:po[j],b:po[2*k-1-j]})));else direct.forEach((id,q)=>{r1[q>>1][q%2?'b':'a']=id});
 rs.push(r1);for(let m=P/2;m>1;m/=2)rs.push(Array.from({length:m/2},()=>({})));
 return k?{bracket:rs,po:true,direct,drawn:false,cnt:0}:{bracket:rs,po:false,drawn:false,cnt:0}}
// Avanza al ganador de la pelea (r,i) en el cuadro del evento (los play-offs no avanzan: se sortea la primera ronda)
export function adv(e,r,i,m){if(e.po&&r==0)return;if(r+1<e.bracket.length)e.bracket[r+1][i>>1][i%2?'b':'a']=m.w;else e.champ=m.w}
// Partidos jugados de un evento (sin play-offs, que no puntúan) / de una temporada / acumulados.
// Ámbitos: 'cat:Bitweight' | 'all' (boxeo, sin el torneo de los 16) | 'fb' (fútbol: liga si la hay, si no copa)
export const evM=(e,skipPO=true)=>((e&&e.bracket)||[]).flatMap((rd,i)=>skipPO&&e.po&&i==0?[]:rd.filter(m=>m.w));
export const seasonM=(s,q,sc)=>ty(s)=='football'?(q.lg?q.lg.fx.filter(m=>m.done):evM(q.evs&&q.evs.cup)):CATS.filter(c=>sc=='all'||sc=='cat:'+c).flatMap(c=>evM(q.evs&&q.evs[c]));
// Tabla general de fútbol: TODOS los partidos jugados (liga fase 1, cuadrangulares, final, ascenso/descenso y copa con sus play-offs)
export const scopeM=(s,sc)=>s.seasons.flatMap(q=>ty(s)=='football'?[...lgAll(q).filter(m=>m.done),...evM(q.evs&&q.evs.cup,false)]:seasonM(s,q,sc));
// Tabla genérica: p = puntos, gf/ga = a favor/en contra (goles o puntos de tarjetas), g = partidos, w/dr/l, ko
export const cmpX=(a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
export function gst(s,ms,ext){const o={};s.fighters.concat(ext||[]).forEach(f=>o[f.id]={p:0,gf:0,ga:0,g:0,w:0,dr:0,l:0,ko:0});
 ms.forEach(m=>[['a','b'],['b','a']].forEach(([x,y])=>{const r=o[m[x]];if(!r)return;r.p+=m['p'+x];r.gf+=m['s'+x];r.ga+=m['s'+y];r.g++;
  if(!m.w)r.dr++;else if(m.w==m[x]){r.w++;if(m.k=='KO')r.ko++}else r.l++}));return o}
export const rows=(s,ms,ids,ext,tb)=>{const g=gst(s,ms,ext);return s.fighters.concat(ext||[]).filter(f=>!ids||ids.includes(f.id)).map(f=>({f,...g[f.id]})).sort((a,b)=>cmpX(a,b)||(tb?tb.indexOf(a.f.id)-tb.indexOf(b.f.id):0))};
export const seed=(s,ids,sc)=>{const g=gst(s,scopeM(s,sc)),r={};ids.forEach(i=>r[i]=Math.random());return ids.slice().sort((a,b)=>cmpX(g[a],g[b])||r[a]-r[b])};
export function rankX(s,sc){const o={};rows(s,scopeM(s,sc)).forEach((r,i)=>o[r.f.id]=r.g?i+1:'–');return o}
// Títulos vigentes (último campeón de cada título) y estrellas de copa acumuladas
export function holders(s){const o={cats:{},world:null,league:null,cup:null,stars:{}};
 s.seasons.forEach(q=>{const e=q.evs||{};if(ty(s)=='boxing'){CATS.forEach(c=>{if(e[c]&&e[c].champ)o.cats[c]=e[c].champ});if(e.f16&&e.f16.champ)o.world=e.f16.champ}
  else{if(q.lg&&q.lg.champ)o.league=q.lg.champ;if(e.cup&&e.cup.champ){o.cup=e.cup.champ;o.stars[e.cup.champ]=(o.stars[e.cup.champ]||0)+1}}});return o}
export const tt=(s,id)=>s.seasons.reduce((n,q)=>{const e=q.evs||{};return n+CATS.filter(c=>e[c]&&e[c].champ==id).length+!!(e.f16&&e.f16.champ==id)+!!(q.lg&&q.lg.champ==id)+!!(e.cup&&e.cup.champ==id)},0);
// Boxeo: tarjetas de 3 jueces (ja/jb) + KO ('a'|'b'|'') -> ganador, tipo (KO/UD/SD) y puntos; null si hay empate
export function boxRes(ja,jb,ko){const v=ja.map((x,i)=>Math.sign(x-jb[i])),A=v.filter(x=>x>0).length,B=v.filter(x=>x<0).length;let w,k;
 if(ko){w=ko;k='KO'}else if(A==B)return null;else{w=A>B?'a':'b';k=Math.max(A,B)==3?'UD':'SD'}
 const W={KO:5,UD:3,SD:2}[k],L={KO:-1,UD:0,SD:1}[k];return{w,k,pa:w=='a'?W:L,pb:w=='b'?W:L}}
// Fútbol: copa = sin empates (penales); liga = 3/1/0
export function fbRes(ga,gb,pen,cup){if(cup){const w=ga>gb?'a':gb>ga?'b':pen;return w?{w,pa:w=='a'?3:0,pb:w=='b'?3:0}:null}
 return{w:ga>gb?'a':gb>ga?'b':'',pa:ga>gb?3:ga==gb?1:0,pb:gb>ga?3:ga==gb?1:0}}
// Calendario de liga por jornadas (método del círculo): cada equipo juega una vez por jornada. Con 'ida y vuelta', la vuelta repite las jornadas con la localía invertida.
export function sched(ids,legs){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,R=[];
 for(let r=0;r<n-1;r++){const p=[];for(let i=0;i<n/2;i++){let x=a[i],y=a[n-1-i];if(!x||!y)continue;if(i==0&&r%2)[x,y]=[y,x];p.push({a:x,b:y,r:r+1})}R.push(p);a.splice(1,0,a.pop())}
 const f=R.flat();if(legs==2)R.forEach(p=>p.forEach(m=>f.push({a:m.b,b:m.a,r:m.r+n-1})));return f}
export const fixtures=(ids,legs)=>sched(sh(ids),legs);
// Ligas antiguas (partidos en orden aleatorio, sin jornada): asigna cada partido a su jornada y reordena; los resultados ya jugados se conservan. Devuelve true si cambió algo.
export function jorn(s,lg){if(!lg||lg.fx.every(m=>m.r!=null))return false;const ids=s.fighters.map(f=>f.id),ix=id=>ids.indexOf(id),g=sched(ids,s.legs==2?2:1);
 lg.fx.forEach(m=>{const c=g.filter(x=>(x.a==m.a&&x.b==m.b)||(x.a==m.b&&x.b==m.a)).sort((x,y)=>x.r-y.r);m.r=c.length?(ix(m.a)<ix(m.b)||c.length<2?c[0].r:c[1].r):1});
 lg.fx.sort((x,y)=>x.r-y.r||(x.n||1e9)-(y.n||1e9));return true}
// Último partido jugado de una lista (por marca de tiempo; en datos antiguos sin marca, por temporada y número de partido)
export function lastOf(s,ms){const sn=new Map();s.seasons.forEach(q=>[...lgAll(q),...Object.values(q.evs||{}).flatMap(e=>(e.bracket||[]).flat())].forEach(m=>sn.set(m,q.n)));
 let b=null,bk=-1;ms.forEach(m=>{const k=m.t||(sn.get(m)||0)*1e5+(m.n||0);if(k>bk){bk=k;b=m}});return b}
// Liga v2: fase 1 (todos contra todos) -> 1-8 cuadrangulares de Liga (2 grupos al azar, 1º de cada grupo a la Final), 1-16 Copa (llaves directas), últimos 3 ascenso/descenso.
// Todos los partidos de la liga (fase 1, cuadrangulares, final, ascenso/descenso)
export const lgAll=q=>{const l=q.lg;return l?[...l.fx,...(l.gr||[]).flatMap(g=>g.fx),...(l.fin?[l.fin]:[]),...(q.rel&&q.rel.fx?q.rel.fx:[])]:[]};
// Zonas de la tabla de la fase 1: L = clasifican a Liga (verde), C = hasta aquí juegan Copa (amarillo), R = últimos que juegan ascenso/descenso (rojo)
export const zones=n=>{const R=Math.max(0,Math.min(3,n-8));return{L:Math.min(8,n),C:Math.min(16,n-R),R}};
// Torneo de los 16: top 3 de cada categoría en la tabla de ESTA temporada + el mejor 4º puesto
export function f16Ids(s,q){const T=CATS.filter(c=>q.evs[c]).map(c=>rows(s,seasonM(s,q,'cat:'+c)).filter(r=>r.f.cat==c));
 const w=T.flatMap(t=>t[3]?[t[3]]:[]).sort(cmpX)[0];return T.flatMap(t=>t.slice(0,3)).concat(w||[]).sort(cmpX).map(r=>r.f.id)}
// Encadena fases automáticas: boxeo -> torneo de los 16 al cerrar las categorías; fútbol -> fases de la liga
export function chk(s){const q=last(s);
 if(ty(s)=='boxing'&&q.evs){const cs=CATS.filter(c=>q.evs[c]);if(cs.length&&cs.every(c=>q.evs[c].champ)&&!q.evs.f16){const rk=f16Ids(s,q);if(rk.length>1)q.evs.f16=mkEv(rk)}}
 if(ty(s)=='football'&&q.lg){const l=q.lg;
  if(!l.v){if(!l.champ&&l.fx.every(m=>m.done)){const rk=rows(s,seasonM(s,q)).map(r=>r.f.id);l.champ=rk[0];q.evs.cup=mkEv(rk.slice(0,8))}return}   // ligas antiguas: sin cambios
  if(!l.p2&&l.fx.every(m=>m.done)){const rk=rows(s,seasonM(s,q)).map(r=>r.f.id),n=rk.length,z=zones(n);l.p2=1;l.rk=rk;
   if(z.L>=4){const g=sh(rk.slice(0,z.L)),h=Math.ceil(g.length/2);l.gr=[g.slice(0,h),g.slice(h)].map(ids=>({ids,fx:fixtures(ids,s.legs)}))}else l.champ=rk[0];
   q.evs.cup=mkEv(rk.slice(0,z.C));
   if(z.R)q.rel={low:rk.slice(n-z.R),ext:Array.from({length:z.R},()=>({id:uid(),name:'',img:''})),fx:null}}
  if(l.gr&&!l.fin&&l.gr.every(g=>g.fx.every(m=>m.done))){const top=g=>rows(s,g.fx,g.ids,null,l.rk)[0].f.id;l.fin={a:top(l.gr[0]),b:top(l.gr[1])}}
  if(l.fin&&l.fin.done&&!l.champ)l.champ=l.fin.w;
  if(q.rel&&q.rel.fx&&!q.rel.done&&q.rel.fx.every(m=>m.done))q.rel.done=true}}
// Podio de una copa: campeón, subcampeón y mejor semifinalista
export function cupPod(s,e){if(!e||!e.champ)return[];const fin=e.bracket[e.bracket.length-1][0],ru=fin.a==e.champ?fin.b:fin.a,g=gst(s,evM(e)),
 sf=(e.bracket[e.bracket.length-2]||[]).filter(m=>m.w).map(m=>m.a==m.w?m.b:m.a).filter(id=>g[id]).sort((a,b)=>cmpX(g[a],g[b]));return[e.champ,ru,sf[0]].filter(Boolean)}
const podiumX=s=>{const q=s.seasons[s.seasons.length-2],o={};if(ty(s)=='football'&&q&&q.evs&&q.evs.cup)cupPod(s,q.evs.cup).forEach((id,i)=>o[id]=['gold','silver','bronze'][i]);return o};
// Historial completo de un participante (todas las temporadas, play-offs y torneo de los 16 incluidos)
export function fstatsX(s,id){const o={f:0,w:0,l:0,d:0,rw:0,rl:0,pts:0,ko:0,op:{}};
 s.seasons.forEach(q=>{const L=[...lgAll(q).filter(m=>m.done).map(m=>[m,0]),...Object.values(q.evs||{}).flatMap(e=>e.bracket.flatMap((rd,ri)=>rd.filter(m=>m.w).map(m=>[m,e.po&&ri==0])))];
  L.forEach(([m,po])=>{if(m.a!=id&&m.b!=id)return;const me=m.a==id?'a':'b',ot=me=='a'?'b':'a',r=m['s'+me],x=m['s'+ot],win=m.w==id,dr=!m.w,e=m[ot],k=q.n*1e5+(m.n||0);
   o.f++;o.rw+=r;o.rl+=x;o.pts+=m['p'+me];if(dr)o.d++;else if(win){o.w++;if(m.k=='KO')o.ko++}else o.l++;
   const p=o.op[e]=o.op[e]||{id:e,w:0,l:0,kw:0,kl:0,rw:0,rl:0,mw:0,ml:0,res:[]};p.rw+=r;p.rl+=x;if(win){p.w++;p.kw=Math.max(p.kw,k);p.mw=Math.max(p.mw,r-x)}else if(!dr){p.l++;p.kl=Math.max(p.kl,k);p.ml=Math.max(p.ml,x-r)}
   p.res.push({t:r+'-'+x+(po?'*':''),win,dr,k})})});return o}
