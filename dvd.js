'use strict';
/* 타이틀바와 구분선: 본문에 넣는 꾸밈 블록(div.dvd[data-d]).
   꾸밈은 블록 크기에 맞춰 SVG로 그리고, 글자는 HTML이라 PDF에서도 벡터 글자로 나간다.
   같은 꾸밈을 로그의 판정 줄(.r)에도 씌울 수 있다(D.rdv). */
{
const FAM=[['sm','간단'],['cy','사이버'],['gd','황금 회로'],['cs','천체'],['ch','특수문자'],['or','동양·한국'],['tb','타이틀바'],['co','콜아웃']];
/* 글자 배치: c=가운데 구분선, l=왼쪽 제목, bar=막대 안, co=상자(본문 있음) / tc: ink=본문 색, on=꾸밈 색 위 글자 */
const DVS={
 'sm-line':{f:'sm',lb:'가는 선',lay:'c'},
 'sm-double':{f:'sm',lb:'두 줄',lay:'c'},
 'sm-dia':{f:'sm',lb:'마름모',lay:'c'},
 'sm-under':{f:'sm',lb:'밑줄 제목',lay:'l'},
 'sm-swash':{f:'sm',lb:'붓 곡선',lay:'c'},
 'sm-cap':{f:'sm',lb:'끝 마개 두 줄',lay:'c'},
 'sm-pill':{f:'sm',lb:'알약 막대',lay:'bar',tc:'on'},
 'sm-rail':{f:'sm',lb:'점 레일 막대',lay:'c',tc:'on'},
 'cy-hud':{f:'cy',lb:'HUD 괄호',lay:'c'},
 'cy-seg':{f:'cy',lb:'마디 막대',lay:'c'},
 'cy-notch':{f:'cy',lb:'육각 판',lay:'c'},
 'cy-plate':{f:'cy',lb:'아래 자막판',lay:'l',tc:'on'},
 'cy-tag':{f:'cy',lb:'로딩 화살',lay:'l',tc:'on'},
 'cs-moon':{f:'cs',lb:'초승달',lay:'c'},
 'cs-sun':{f:'cs',lb:'햇살',lay:'c'},
 'cs-star':{f:'cs',lb:'팔각 별',lay:'c'},
 'cs-arrow':{f:'cs',lb:'별과 화살',lay:'c'},
 'cs-orbit':{f:'cs',lb:'고리 점',lay:'c'},
 'ch':{f:'ch',lb:'특수문자',lay:'c'},
 'or-plaque':{f:'or',lb:'현판 액자',lay:'c'},
 'or-fret':{f:'or',lb:'회문 창살',lay:'c'},
 'or-dia':{f:'or',lb:'마름모 당초',lay:'c'},
 'kr-flower':{f:'or',lb:'꽃 문양',lay:'c'},
 'or-cloud':{f:'or',lb:'구름 반원',lay:'c'},
 'or-seal':{f:'or',lb:'둥근 문양',lay:'c'},
 'kr-dan':{f:'or',lb:'단청 띠',lay:'c'},
 'kr-knot':{f:'or',lb:'매듭',lay:'c'},
 'tb-num':{f:'tb',lb:'큰 번호',lay:'num'},
 'tb-chev':{f:'tb',lb:'화살표 번호',lay:'l'},
 'tb-block':{f:'tb',lb:'색 막대 끝',lay:'l'},
 'tb-bar':{f:'tb',lb:'제목 막대',lay:'bar',tc:'on'},
 'tb-win':{f:'tb',lb:'창 제목줄',lay:'bar',tc:'on'},
 'tb-tab':{f:'tb',lb:'탭',lay:'l'},
 'co-leader':{f:'co',lb:'점 지시선',lay:'co'},
 'co-ring':{f:'co',lb:'고리 지시선과 틀',lay:'co'},
 'co-plate':{f:'co',lb:'제목판 지시선',lay:'co',tc:'on'},
 'co-bracket':{f:'co',lb:'모서리 틀과 칩',lay:'co'},
 'co-vbar':{f:'co',lb:'세로 막대',lay:'co'},
 'co-left':{f:'co',lb:'왼쪽 막대',lay:'co'},
 'co-label':{f:'co',lb:'이름표 상자',lay:'co',tc:'on'}};
/* 갈래별 처음 색 */
const FC={sm:{c1:'#1f2226',c2:'#9aa3ad',glow:0,gr:0},cy:{c1:'#1aa7e0',c2:'#ff2bd6',glow:.5,gr:0},cs:{c1:'#b8913a',c2:'#e3c98a',glow:.2,gr:0},ch:{c1:'#3a3f47',c2:'#9aa3ad',glow:0,gr:0},
 or:{c1:'#a12a2a',c2:'#c9a24a',glow:0,gr:0},tb:{c1:'#27344d',c2:'#6b84b0',glow:0,gr:1},co:{c1:'#1f2226',c2:'#9aa3ad',glow:0,gr:0}};
const SC={'kr-dan':{c1:'#2f6b4f',c2:'#b23a2e'},'or-plaque':{c1:'#2f8f83',c2:'#c9a24a'},'kr-flower':{c1:'#6b4a3a',c2:'#c9a24a'},'or-seal':{c1:'#8a6a3c',c2:'#b23a2e'},'or-cloud':{c1:'#9b2226',c2:'#b23a2e'},'kr-knot':{c1:'#2f6b4f',c2:'#b23a2e'},'co-left':{c1:'#b23a2e',c2:'#f3e7d9'},'co-label':{c1:'#b23a2e',c2:'#f3e7d9'}}; /* 디자인별 처음 색 */
/* 추가 디자인(dvx.js) */
Object.assign(DVS,DVX.S);Object.assign(FC,DVX.FC);Object.assign(SC,DVX.SC);
/* 디자인의 처음 색. 판정 꾸미기의 사이버 갈래는 모두 같은 두 색을 쓴다 */
const ROLL_CY={c1:'#0d1c33',c2:'#00ffee'},ROLL_CY0=[,'#6ccee7','#006d71','#17acb1'];/* 전에 쓰던 색1. 자리 번호는 책에 적힌 cyv */
const colOf=(k,roll=mode==='roll')=>({...FC[DVS[k].f],...SC[k],...(roll&&DVS[k].f==='cy'?ROLL_CY:{})});
/* 전에 처음 색 그대로 쓰던 책은 한 번만 새 색으로 옮긴다. 직접 고른 색은 두고, 뒤에 다시 고른 색도 건드리지 않는다 */
window.rdvMig=d=>{const r=d.rdv;if(d.cyv===ROLL_CY0.length)return;const old=d.cyv?{...ROLL_CY,c1:ROLL_CY0[d.cyv]}:null;d.cyv=ROLL_CY0.length;if(!r||DVS[r.st]?.f!=='cy')return;const o=old||colOf(r.st,false);if(okHex(r.c1)===o.c1&&okHex(r.c2)===o.c2)Object.assign(r,ROLL_CY)};
/* 특수문자 장식(왼쪽, 오른쪽). 글이 없으면 둘을 이어 한 줄로 쓴다 */
/* 특수문자 구분선: [왼쪽, 오른쪽, 가운데]. 가운데는 제목이 없을 때만 나온다. 종류는 not-ai.tools/ko/text-divider의 문자 조합을 참고했다 */
const ORNG=[['장식',[['━━━━━━┓ ✠ ','┏━━━━━━'],['⊱ ──── {⋆','⋆} ──── ⊰'],['══✿══╡°˖✧','✧˖°╞══✿══'],['。☆✼★━━━━','━━━━★✼☆。'],['≿━━━━༺','༻━━━━≾'],['━─━─「','」─━─━'],
 ['◆:*:◇:*:','*:◇:*:◆'],['▬▬ι═════','═════ι▬▬'],['⋆｡˚ ☁︎ ˚｡⋆','⋆｡˚☽˚｡⋆'],['✦⋅.˳˳.⋅ॱ˙˙ॱ','ॱ˙˙ॱ⋅.˳˳.⋅✦'],['︵‿︵‿︵','︵‿︵‿︵'],['꒷꒦︶︶︶','︶︶︶꒷꒦'],['*꧁༺','༻꧂*'],['▰▱▰▱▰','▰▱▰▱▰'],['⫘⫘⫘⫘','⫘⫘⫘⫘'],['- - ┈┈∘┈˃̶','˂̶┈∘┈┈ - -']]],
['별과 반짝임',[['─── ⋆⋅','⋅⋆ ───','☆'],['✧･ﾟ: *✧･ﾟ:*','*:･ﾟ✧*:･ﾟ✧',' '],['★·.·´¯`·.·★','★·.·´¯`·.·★',' '],['✦•┈๑⋅⋯','⋯⋅๑┈•✦',' '],['｡･:*:･ﾟ★','｡･:*:･ﾟ☆',','],['⋆·˚ ༘ *','⋆·˚ ༘ *',' 🔭 ']]],
['선과 테두리',[['━━━━━━━','━━━━━━━'],['────────','────────'],['════════','════════'],['▬▬▬▬▬▬▬','▬▬▬▬▬▬▬'],['▔▔▔▔▔▔▔','▔▔▔▔▔▔▔'],['▁ ▂ ▄ ▅ ▆ ▇',' ▇ ▆ ▅ ▄ ▂ ▁',' █'],['┈┈┈┈┈┈┈','┈┈┈┈┈┈┈'],['┉┉┉┉┉┉┉','┉┉┉┉┉┉┉'],['╌╌╌╌╌╌╌','╌╌╌╌╌╌╌'],['╍╍╍╍╍╍╍','╍╍╍╍╍╍╍'],['╭──────','──────╮'],['╰──────','──────╯']]],
['하트',[['✧༺♥︎༻∞','∞༺♥︎༻✧',' '],['⋆｡‧˚ʚ','ɞ˚‧｡⋆','♡'],['♡ ～','～ ♡',"('▽^人)"],['♥︎ ♡ ♥︎','♥︎ ♡ ♥︎',' ♡ '],['✧༺','༻✧','❤︎'],['♡₊˚','・₊✧',' 🦢'],['𓆩','𓆪','♡']]],
['꽃과 자연',[['✿✼:*ﾟ:.｡.','.｡.:*･ﾟﾟ･*✿'],['｡･ﾟﾟ･','･ﾟﾟ･｡','🌸'],['❀ ❀ ❀','❀ ❀ ❀',' '],['✾ ✾ ✾','✾ ✾ ✾',' '],['🌿·˚ ༘ ┊͙',''],['✧˖°','✧˖°',' 🌷 '],['°•.•╔✿════','════✿╗•.•°','๏⊙๏']]],
['화살표',[['« »« ','»« »','»'],['» »» »','» »» »',' '],['→ → →','→ → →',' '],['⇢ ⇢ ⇢','⇢ ⇢ ⇢',' '],['➜ ➜ ➜','➜ ➜ ➜',' '],['⟢ ⟢ ⟢','⟢ ⟢ ⟢',' ']]],
['점과 원',[['• • • •','• • • •',' '],['· · · ·','· · · ·',' '],['∘ ∘ ∘','∘ ∘ ∘',' '],['◦ ◦ ◦','◦ ◦ ◦',' '],['⊹ ⊹ ⊹','⊹ ⊹ ⊹',' '],['˙ · ˙ ·','· ˙ · ˙',' ']]],
['혼합 기호',[['·:*¨༺','༻¨*:·',' ♱✮♱ '],['≪━─━─━─━─','─━─━─━─━≫','◈'],['◈ ━━━━━━━','━━━━━━━ ◈',' ◆ '],['꧁༒☬','☬༒꧂'],['▀▄▀▄▀▄','▄▀▄▀▄▀',' '],['⌇⌇⌇⌇⌇','⌇⌇⌇⌇⌇'],['⟐ ⟐ ⟐','⟐ ⟐ ⟐',' '],['⊱ ────── {⋆','⋆} ────── ⊰','⌘']]]],ORN=ORNG.flatMap(g=>g[1]);
const D0=()=>({st:'sm-line',t:'',s:'',b:'',n:'01',al:'c',mp:'t',...FC.sm,tc:'',th:1,fs:10,w:100,mt:4,mb:4,py:2,ol:ORN[0][0],om:'',or:ORN[0][1]});
/* 저장된 꾸밈 자료를 아는 값으로만 채운다: 디자인은 있는 것만, 숫자는 막대의 범위 안으로, 색은 헥스로, 글은 문자열로 */
const okDv=window.okDv=j=>{const o=D0();if(!j||typeof j!=='object')return o;if(typeof j.st==='string'&&Object.hasOwn(DVS,j.st))o.st=j.st;for(const k of['c1','c2'])if(k in j)o[k]=okHex(j[k]);o.tc=j.tc?okHex(j.tc):'';o.gr=j.gr?1:0;
 if(['l','c','r'].includes(j.al))o.al=j.al;if(['t','b','tb'].includes(j.mp))o.mp=j.mp;for(const[k,,a,b]of SL.flatMap(g=>g[1])){const v=+j[k];if(j[k]!=null&&isFinite(v))o[k]=Math.max(a,Math.min(b,v))}
 for(const[k,m]of[['t',500],['s',500],['b',5000],['n',12],['ol',120],['om',120],['or',120]])if(j[k]!=null)o[k]=String(j[k]).slice(0,m);return o};
const STY=['st','al','mp','c1','c2','tc','glow','gr','th','fs','w','mt','mb','py','ol','om','or'];
/* 글자 순서를 뒤집고, 짝이 있는 괄호와 화살표, 모서리는 반대쪽 모양으로 바꾼다. 붙어 있는 결합 문자와 이모지는 한 글자로 다룬다 */
const MIR=(()=>{const m={};for(const p of['()','[]','{}','<>','«»','‹›','≪≫','「」','『』','【】','《》','〈〉','（）','｛｝','［］','༺༻','⊱⊰','≿≾','꧁꧂','𓆩𓆪','ʚɞ','→←','⇢⇠','⇒⇐','➤◀','▶◀','▷◁','►◄','┏┓','┗┛','┌┐','└┘','╔╗','╚╝','╭╮','╰╯','╞╡','├┤','┣┫','╠╣','◜◝','◟◞','/\\','ｏｏ']){const[a,b]=[...p];m[a]??=b;m[b]??=a}return m})();
const mirror=t=>{const g=window.Intl?.Segmenter?[...new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(t)].map(x=>x.segment):[...t];return g.reverse().map(c=>MIR[c]||c).join('')};
const dStyle=d=>Object.fromEntries(STY.map(k=>[k,d[k]]));
const SL=[['크기',[['fs','글자 크기',6,24,.5,'pt'],['w','너비',30,100,1,'%'],['py','위아래 안쪽',0,8,.25,'mm'],['mt','위 간격',0,16,.5,'mm'],['mb','아래 간격',0,16,.5,'mm']]],
 ['효과',[['th','선 굵기',.5,4,.25,'px'],['glow','빛번짐',0,1,.05,'']]]];
const alOf=k=>DVS[k].al||(['c','m'].includes(DVS[k].lay)?'c':'l');
/* 그림이나 틀이 차지하는 안쪽 여백 */
/* 틀의 기준 너비(px). 블록이 이보다 좁으면 틀 장식과 여백이 같은 비율로 준다.
   판정 줄은 이름 칸이 따로 있어 틀을 0.6배로 쓰고, 작은 판형일수록 더 줄여 글자리를 남긴다 */
const BW=380,rkOf=()=>.6*Math.min(1,G.tw/BW)**2.2;
const padOf=(d,w,roll)=>{const s=DVS[d.st]||{};if(s.lay==='m'){const v=`calc(${+(s.h/5.6*w/100).toFixed(2)}% + 5px)`,m=d.mp||'t';return[m!=='b'?v:0,0,m!=='t'?v:0,0]}const q=rkOf();return s.pad?s.pad.map(x=>x?roll?+(x*q).toFixed(2)+'mm':`min(${x}mm,${+(x*3.78*w/BW).toFixed(2)}%)`:0):null};
window.dvCy=d=>!!d&&DVS[d.st]?.f==='cy';
window.dvPl=d=>!!(d&&DVS[d.st]?.pad);
const tcOf=window.dvTc=d=>d.tc?okHex(d.tc):DVS[d.st]?.tc==='on'?onC(okHex(d.c1)):'';

/* ── 블록 만들기 ── */
window.dvEl=dvEl;
function dvEl(d){const e=document.createElement('div'),s=DVS[d.st]||DVS['sm-line'];e.className=`dvd dv-${s.lay} st-${d.st} al-${d.al}`;e.dataset.d=JSON.stringify(d);e.contentEditable='false';
 e.style.cssText=dvVars(d);
 const t=d.t?`<span class="d1">${esc(d.t)}</span>`:'',sub=d.s?`<span class="d2">${esc(d.s)}</span>`:'';
 if(d.st==='ch'){const o=(x,c)=>x?`<span class="dvo dvo-${c}">${esc(x)}</span>`:'';e.innerHTML=`<div class="dvt">${t||sub?`<span class="dvr">${o(d.ol,'l')}${t}${o(d.or,'r')}</span>${sub}`:`<span class="dvr">${o(d.ol+(d.om||'')+d.or,'l')}</span>`}</div>`}
 else if(s.lay==='num'){const nn=String(d.n||'');e.innerHTML=`${nn?`<span class="dn"><span class="dn0">${esc(nn.slice(0,-1))}</span>${esc(nn.slice(-1))}</span>`:''}<div class="dvt">${t}${sub}</div>`}
 else if(s.nb){e.innerHTML=(d.n?`<span class="dn dn-${s.nb}${s.on?' dn-on':''}">${esc(d.n)}</span>`:'')+`<div class="dvt">${t}${sub}</div>`}
 else if(d.st==='tb-chev'){e.innerHTML=`<div class="dvt"><span class="dvr">${t}${d.n?`<span class="dn">${t?'<i>/</i>':''}${esc(d.n)}</span>`:''}</span>${sub}</div>`}
 else e.innerHTML=`<div class="dvt">${t}${sub}</div>`+(s.lay==='co'&&d.b?`<div class="dvb">${esc(d.b).replace(/\n/g,'<br>')}</div>`:'');
 return e}
const dvVars=window.dvVars=(d,p='dv')=>{const tc=tcOf(d),pd=padOf(d,p==='rv'?100:+d.w,p==='rv');return`--${p}c1:${okHex(d.c1)};--${p}c2:${okHex(d.c2)};--${p}fs:${+d.fs}pt;--${p}w:${+d.w}%;--${p}mt:${+d.mt}mm;--${p}mb:${+d.mb}mm;--${p}py:${+d.py}mm;--${p}g:${+d.glow};--${p}gc:${okHex(d.c1)}${tc?`;--${p}tc:${tc}`:''}${pd?['pt','pr','pb','pl'].map((k,i)=>pd[i]?`;--${p}${k}:${pd[i]}`:'').join(''):''}${p==='dv'?`;--dvon:${onC(okHex(d.c1))}`:''}`};

/* ── 그리기: 블록 크기(W×H)와 글 자리(tr)에 맞춰 SVG를 만든다 ── */
let uidn=0;
function art(d,W,H,tr){const s=DVS[d.st];if(!s||d.st==='ch')return'';const c1=okHex(d.c1),c2=okHex(d.c2),th=+d.th||1,u='dv'+(++uidn),cy=H/2,gp=8;
 const has=tr.w>0,x0=has?Math.max(0,tr.x-gp):W/2,x1=has?Math.min(W,tr.x+tr.w+gp):W/2,cx=has?tr.x+tr.w/2:W/2,ty=has?tr.y+tr.h/2:cy;
 const P=d.gr?`url(#${u}g)`:c1,PL=d.gr?`url(#${u}l)`:c1,n=v=>+v.toFixed(2);
 const L=(a,b,c,e,x='')=>c-a>.5||Math.abs(e-b)>.5?`<line x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(e)}" stroke="${P}" stroke-width="${th}" ${x}/>`:'';
 const sides=(y,a=0,b=W,x='')=>L(a,y,x0,y,x)+L(x1,y,b,y,x);
 const dia=(x,y,r,f=c1)=>`<path d="M${n(x)} ${n(y-r)}L${n(x+r)} ${n(y)}L${n(x)} ${n(y+r)}L${n(x-r)} ${n(y)}Z" fill="${f}"/>`;
 const spark=(x,y,r,f=c1)=>`<path d="M${n(x)} ${n(y-r)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+r)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-r)}Z" fill="${f}"/>`;
 const bx=Math.max(1,tr.x-12),by=Math.max(1,tr.y-4),bw=Math.min(W-2,tr.w+24),bh=Math.min(H-2,tr.h+8);
 /* 천체: 끝이 가는 선, 크기가 커지는 점, 초승달, 햇살, 팔각 별 */
 const tap=(a,b,y,t=th*1.6)=>{const l=a<b,xa=a,xb=b;return Math.abs(b-a)<2?'':`<path d="M${n(xa)} ${n(y)}L${n(xb)} ${n(y-t/2)}L${n(xb)} ${n(y+t/2)}Z" fill="${c1}"/>`};
 const dots=(a,b,y,k=5)=>{let o='';for(let i=0;i<k;i++){const f=i/(k-1),x=a+(b-a)*f;o+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(.5+f*1.6*Math.min(1.6,th))}" fill="${c1}"/>`}return o};
 const cres=(x,y,r,dir)=>`<path transform="translate(${n(x)} ${n(y)}) scale(${dir} 1)" d="M0 ${n(-r)}A${n(r)} ${n(r)} 0 1 0 0 ${n(r)}A${n(r*.72)} ${n(r*.9)} 0 1 1 0 ${n(-r)}Z" fill="${c1}"/>`;
 const s8=(x,y,r)=>spark(x,y,r)+`<path transform="rotate(45 ${n(x)} ${n(y)})" d="M${n(x)} ${n(y-r*.55)}L${n(x+r*.12)} ${n(y)}L${n(x)} ${n(y+r*.55)}L${n(x-r*.12)} ${n(y)}Z" fill="${c1}"/>`;
 const sun=(x,y,r)=>{let o=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c1}" stroke-width="${n(Math.max(.6,th*.6))}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r*.35)}" fill="${c1}"/>`;for(let i=0;i<16;i++){const a=i/16*6.283,l=r+(i%2?1.6:3.2);o+=`<line x1="${n(x+Math.cos(a)*(r+1))}" y1="${n(y+Math.sin(a)*(r+1))}" x2="${n(x+Math.cos(a)*l)}" y2="${n(y+Math.sin(a)*l)}" stroke="${c1}" stroke-width=".6"/>`}return o};
 const arr=(x,y,dir)=>`<path d="M${n(x)} ${n(y-3)}l${n(4*dir)} 3l${n(-4*dir)} 3M${n(x+3*dir)} ${n(y-3)}l${n(4*dir)} 3l${n(-4*dir)} 3" fill="none" stroke="${c1}" stroke-width=".8"/>`;
 let g='',gw=W;
 if(s.dr)g=s.lay==='m'?DVX.motif(s,d,W,H,tr,u,c1,c2,th):(()=>{if(!s.pad)return DVX.frame(s,d,W,H,tr,u,c1,c2,th,x0,x1);const k=d.roll?rkOf():Math.min(1,W/BW);gw=W/k;const t={x:tr.x/k,y:tr.y/k,w:tr.w/k,h:tr.h/k,b:tr.b&&tr.b/k},w=W/k;return`<g transform="scale(${n(k)})">${DVX.frame(s,d,w,H/k,t,u,c1,c2,th/Math.sqrt(k),Math.max(0,t.x-gp),Math.min(w,t.x+t.w+gp))}</g>`})();
 else switch(d.st){
 case'sm-line':g=sides(cy);break;
 case'sm-double':{const o=th+1.5;g=sides(cy-o)+sides(cy+o);break}
 case'sm-dia':{const r=2.5+th;g=L(r*2,cy,x0-r*2.4,cy)+L(x1+r*2.4,cy,W-r*2,cy)+dia(x0-r,cy,r)+dia(x1+r,cy,r)+dia(r*.7,cy,r*.6)+dia(W-r*.7,cy,r*.6);break}
 case'sm-under':{const y=Math.min(H-th*2,tr.y+tr.h+4);g=L(0,y,W,y,`opacity=".45"`)+`<rect x="${n(tr.x)}" y="${n(y-th*1.5)}" width="${n(Math.max(tr.w,24))}" height="${n(th*3)}" fill="${P}"/>`;break}
 case'sm-swash':{const sw=(a,b)=>{const m=(a+b)/2,t=th*3,dy=5;return`<path d="M${n(a)} ${n(cy+dy)}Q${n(m)} ${n(cy-dy-t)} ${n(b)} ${n(cy+dy*.4)}Q${n(m)} ${n(cy-dy+t*.4)} ${n(a)} ${n(cy+dy)}Z" fill="${P}"/>`};g=sw(4,x0)+sw(W-4,x1);break}
 case'sm-cap':{const o=th+1,cap=(x,dir)=>`<rect x="${n(dir>0?x:x-3)}" y="${n(cy-o-1.5)}" width="3" height="${n(o*2+3)}" fill="${c1}"/><rect x="${n(dir>0?x-3:x+1)}" y="${n(cy-1)}" width="2" height="2" fill="${c1}"/>`;
  g=L(6,cy-o,x0,cy-o)+L(6,cy+o,x0,cy+o)+L(x1,cy-o,W-6,cy-o)+L(x1,cy+o,W-6,cy+o)+cap(3,1)+cap(W-3,-1);break}
 case'sm-pill':{const r=H/2,pw=has?tr.w+tr.x+12:0;g=`<rect x="0" y="0" width="${W}" height="${H}" rx="${n(r)}" fill="${PL}"/>`+(has?`<rect x="2" y="2" width="${n(pw)}" height="${n(H-4)}" rx="${n(r-2)}" fill="${onC(c1)}"/><circle cx="${n(tr.x-6)}" cy="${n(H/2)}" r="2.2" fill="${c1}"/>`:'');break}
 case'sm-rail':{const r=H/2;g=`<rect x="0" y="0" width="${W}" height="${H}" rx="${n(r)}" fill="${PL}"/>`+`<line x1="${n(r)}" y1="${n(cy)}" x2="${n(x0)}" y2="${n(cy)}" stroke="${onC(c1)}" stroke-width="${n(th*.8)}"/><line x1="${n(x1)}" y1="${n(cy)}" x2="${n(W-r)}" y2="${n(cy)}" stroke="${onC(c1)}" stroke-width="${n(th*.8)}"/><circle cx="${n(r)}" cy="${n(cy)}" r="2.4" fill="${onC(c1)}"/><circle cx="${n(W-r)}" cy="${n(cy)}" r="2.4" fill="${onC(c1)}"/>`;break}
 case'cy-hud':{/* 원형 HUD: 글 양옆 원호 + 계단식 회로선 + 색 조각 */
  const r=Math.max(8,H/2-2),pp=`fill="none" stroke="${P}" stroke-width="${th}"`,pq=`fill="none" stroke="${c1}" stroke-width="${n(th*.6)}" opacity=".7"`;
  const arc=(x,dir)=>{const a1=-1.05,a2=1.05,p=(a)=>[x-dir*r+dir*r*Math.cos(a),cy+r*Math.sin(a)];const [sx,sy]=p(a1),[ex,ey]=p(a2);
   const [qx,qy]=p(-.35),[wx,wy]=p(.35);return`<path d="M${n(sx)} ${n(sy)}A${n(r)} ${n(r)} 0 0 ${dir>0?1:0} ${n(ex)} ${n(ey)}" ${pp}/><path d="M${n(qx)} ${n(qy)}A${n(r)} ${n(r)} 0 0 ${dir>0?1:0} ${n(wx)} ${n(wy)}" fill="none" stroke="${c2}" stroke-width="${n(th*2.4)}"/>`};
  const side=(o,D,dir)=>{if(D<40)return'';const a=o(r*.15),y1=cy-r*.55,y2=cy+r*.55,m=o(D*.42),e=o(D-4);
   return`<path d="M${n(a)} ${n(cy)}H${n(o(D*.3))}L${n(o(D*.3+6))} ${n(y1)}H${n(o(D*.75))}L${n(o(D*.75+6))} ${n(cy)}H${n(e)}" ${pp}/>`
   +`<path d="M${n(o(r*.3))} ${n(y2)}H${n(o(D*.22))}L${n(o(D*.22+5))} ${n(y2+4)}H${n(m)}" ${pq}/>`
   +`<path d="M${n(o(D*.34))} ${n(y1-1)}H${n(o(D*.52))}L${n(o(D*.52-4*1))} ${n(y1+3)}H${n(o(D*.34+4))}Z" fill="${c2}" transform=""/>`
   +[0,1,2].map(i=>`<rect x="${n(Math.min(o(D*.6+i*6),o(D*.6+i*6)+2*dir)-(dir<0?2:0))}" y="${n(y2+2)}" width="2" height="2" fill="${c1}"/>`).join('')
   +`<line x1="${n(e)}" y1="${n(cy-4)}" x2="${n(e)}" y2="${n(cy+4)}" stroke="${c1}" stroke-width="${n(th*1.4)}"/>`};
  g=(has?arc(x0-2,-1)+arc(x1+2,1):'')+side(v=>x0-2-r-v,x0-2-r,-1)+side(v=>x1+2+r+v,W-x1-2-r,1);break}
 case'cy-seg':{/* 마디 막대: 굵은 토막, 빗금, 가는 선, 끝 마개와 점 */
  const h=Math.max(3,th*2.6),sl=(x,dir)=>[0,1,2,3,4].map(i=>`<path d="M${n(x+i*4.5*dir)} ${n(cy+h/2)}l${n(2.6*dir)} ${n(-h)}h${n(2*dir)}l${n(-2.6*dir)} ${n(h)}Z" fill="${c1}"/>`).join('');
  const side=(o,D,dir)=>{if(D<50)return'';const lo=(a,b)=>Math.min(o(a),o(b)),wd=(a,b)=>Math.abs(o(b)-o(a));
   return`<rect x="${n(lo(4,4+D*.2))}" y="${n(cy-h/2)}" width="${n(wd(4,4+D*.2))}" height="${n(h)}" fill="${P}"/>`
   +sl(o(D*.2+12),dir)+L(lo(D*.2+38,D-26),cy,lo(D*.2+38,D-26)+wd(D*.2+38,D-26),cy)
   +`<rect x="${n(lo(D-22,D-10))}" y="${n(cy-1.2)}" width="${n(wd(D-22,D-10))}" height="2.4" fill="none" stroke="${c1}" stroke-width=".7"/>`
   +`<rect x="${n(lo(D-8,D))}" y="${n(cy-h/2-1)}" width="8" height="${n(h+2)}" fill="${P}"/>`
   +[0,1,2].map(i=>`<rect x="${n(lo(D*.5+i*5,D*.5+i*5+2))}" y="${n(cy+h/2+2)}" width="2" height="2" fill="${c2}"/>`).join('')};
  g=side(v=>x0-v,x0,-1)+side(v=>x1+v,W-x1,1);break}
 case'cy-notch':{/* 네온 계단 레일: 글 위를 덮는 사다리꼴, 아래 받침선, 빗금, 겹화살 */
  const Yt=Math.max(1,tr.y-3),Yb=Math.min(H-3,tr.y+tr.h+3),k=Math.max(6,(Yb-Yt)*.55),a=Math.max(k+30,x0-4),b=Math.min(W-k-30,x1+4),yr=Math.min(H-2,Yb+1);
  const pp=`fill="none" stroke="${P}" stroke-width="${th}" stroke-linejoin="round"`,ch=(x,dir)=>[0,1,2,3].map(i=>`<path d="M${n(x+i*4*dir)} ${n(cy-2.6)}l${n(2.6*dir)} 2.6l${n(-2.6*dir)} 2.6" fill="none" stroke="${c2}" stroke-width="1.1"/>`).join('');
  const s1=W*.04,s2=W*.1;
  g=`<path d="M0 ${n(yr-5)}H${n(s1)}L${n(s1+5)} ${n(yr)}H${n(a-k)}L${n(a)} ${n(Yt)}H${n(b)}L${n(b+k)} ${n(yr)}H${n(W-s1-5)}L${n(W-s1)} ${n(yr-5)}H${W}" ${pp}/>`
   +`<path d="M${n(a+k*.6)} ${n(Yb+3.5)}H${n(b-k*.6)}" stroke="${c1}" stroke-width="${n(th*.8)}" opacity=".8"/>`
   +`<path d="M${n(s2)} ${n(yr-4)}H${n(a-k-6)}L${n(a-k*.4)} ${n(Yt+1)}M${n(W-s2)} ${n(yr-4)}H${n(b+k+6)}L${n(b+k*.4)} ${n(Yt+1)}" fill="none" stroke="${c1}" stroke-width="${n(th*.6)}" opacity=".7"/>`
   +[0,1,2,3].map(i=>`<path d="M${n(s2+8+i*4)} ${n(yr+3)}l2 -3M${n(W-s2-8-i*4)} ${n(yr+3)}l-2 -3" stroke="${c1}" stroke-width=".9"/>`).join('')
   /* 겹화살은 글과 겹치지 않을 때만 */
   +(a-k-40>=s2+30?ch(a-k-40,1):'')+(b+k+40<=W-s2-30?ch(b+k+40,-1):'')
   +`<rect x="${n((a+b)/2-6)}" y="${n(Math.min(H-2,Yb+3))}" width="12" height="2" fill="${c2}"/>`;break}
 case'cy-plate':{/* 아래 자막판: 기운 검은 판 + 아래 밝은 조각 + 빗금 + 끝이 꺾인 가는 선 */
  const Y=Math.max(4,tr.y-3),B=Math.min(H-6,tr.y+tr.h+3),sk=(B-Y)*.55,X=Math.max(sk+14,tr.x-12),R=Math.min(W-24,tr.x+tr.w+14),k=(B-Y)*.45;
  g=`<path d="M${n(X-sk-10)} ${n(B+4)}L${n(X-4)} ${n(Y+3)}H${n(X+2)}L${n(X-sk+6)} ${n(B+4)}Z" fill="${c2}" opacity=".85"/>`
   +`<path d="M${n(X-sk)} ${n(B)}L${n(X)} ${n(Y)}H${n(R)}L${n(R+k)} ${n(Y+k)}V${n(B)}Z" fill="${PL}"/>`
   +[0,1,2,3,4,5,6,7].map(i=>`<path d="M${n(X+4+i*3.2)} ${n(Y-1.2)}l2 -3" stroke="${c1}" stroke-width=".8" opacity=".75"/>`).join('')
   +`<path d="M${n(X-sk-4)} ${n(B+3.2)}H${n(R+k+18)}L${n(R+k+24)} ${n(B-3)}" fill="none" stroke="${c1}" stroke-width="${n(th*.8)}"/>`
   +`<path d="M${n(R+k+6)} ${n(Y)}H${n(R+k+14)}L${n(R+k+20)} ${n(Y+6)}" fill="none" stroke="${c1}" stroke-width="${n(th*.6)}" opacity=".6"/>`;break}
 case'cy-tag':{/* 로딩 막대: 왼쪽 겹고리, 글이 얹힌 판, 빗금 채움, 겹화살, 바깥 테 */
  const r=Math.max(7,Math.min(H/2-2,tr.x>30?(tr.x-14)/2:H)),rx=Math.max(r+1,tr.x-r-13),Y=Math.max(2,tr.y-3),B=Math.min(H-2,tr.y+tr.h+3),R=Math.min(W-40,tr.x+tr.w+12),E=W-22;
  g=`<circle cx="${n(rx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${P}" stroke-width="${th}"/><circle cx="${n(rx)}" cy="${n(cy)}" r="${n(r-3)}" fill="none" stroke="${c1}" stroke-width=".6" stroke-dasharray="2 2"/>`
   +`<path d="M${n(rx+r*Math.cos(-.9))} ${n(cy+r*Math.sin(-.9))}A${n(r)} ${n(r)} 0 0 1 ${n(rx+r*Math.cos(.9))} ${n(cy+r*Math.sin(.9))}" fill="none" stroke="${c2}" stroke-width="${n(th*2.2)}"/>`
   +`<path d="M${n(rx+r+3)} ${n(Y-2)}H${n(E-4)}L${n(E+2)} ${n(cy)}L${n(E-4)} ${n(B+2)}H${n(rx+r+3)}" fill="none" stroke="${c1}" stroke-width=".7" opacity=".7"/>`
   +`<path d="M${n(rx+r+6)} ${n(Y)}H${n(R)}L${n(R+6)} ${n(cy)}L${n(R)} ${n(B)}H${n(rx+r+6)}Z" fill="${PL}"/>`
   +Array.from({length:Math.max(0,Math.floor((E-R-24)/5))},(_,i)=>`<path d="M${n(R+10+i*5)} ${n(B-1)}l${n((B-Y-2)*.5)} ${n(-(B-Y-2))}h2.2l${n(-(B-Y-2)*.5)} ${n(B-Y-2)}Z" fill="${c1}" opacity="${n(.95-i*.012)}"/>`).join('')
   +[0,1,2].map(i=>`<path d="M${n(E+4+i*5)} ${n(cy-4)}l4 4l-4 4" fill="none" stroke="${c1}" stroke-width="${n(th*1.2)}" opacity="${n(1-i*.25)}"/>`).join('');break}
 case'cs-orbit':{/* 고리 점: 끝이 가는 선, 겹고리, 점 줄, 작은 별 */
  const r=3.4+th,ring=(x)=>`<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${c1}" stroke-width="${n(Math.max(.6,th*.6))}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r*.38)}" fill="${c1}"/>`;
  const side=(o,D)=>D<r*14?'':ring(o(r*2.2))+`<circle cx="${n(o(r*4.2))}" cy="${n(cy)}" r="${n(r*.3)}" fill="${c1}"/>`+s8(o(r*6.4),cy,r*1.5)+`<circle cx="${n(o(r*8.6))}" cy="${n(cy)}" r="${n(r*.3)}" fill="${c1}"/>`+ring(o(r*10.6))+tap(o(D),o(r*13),cy);
  g=side(v=>x0-v,x0)+side(v=>x1+v,W-x1);break}
 case'cs-moon':{/* 달 위상: 보름달에서 초승달로, 점과 별, 끝이 가는 선 */
  const r=4.6+th,side=(o,D,dir)=>D<r*14?'':`<circle cx="${n(o(r*1.3))}" cy="${n(cy)}" r="${n(r*.78)}" fill="${c1}"/>`+cres(o(r*3.2),cy,r*.85,dir)+cres(o(r*5),cy,r*.7,dir)+`<circle cx="${n(o(r*6.5))}" cy="${n(cy)}" r="${n(r*.22)}" fill="${c1}"/>`+spark(o(r*8),cy,r*.9)+dots(o(r*9.5),o(r*12.5),cy,4)+tap(o(D),o(r*13.2),cy);
  g=side(v=>x0-v,x0,-1)+side(v=>x1+v,W-x1,1);break}
 case'cs-sun':{const r=3.6+th;
  g=sun(x0-r-6,cy,r)+sun(x1+r+6,cy,r)+dots(x0-r*2-34,x0-r*2-12,cy,4)+dots(x1+r*2+34,x1+r*2+12,cy,4)+tap(0,x0-r*2-38,cy)+tap(W,x1+r*2+38,cy)
   +[[-1,-.8],[1,.8]].map(([sd,o])=>`<circle cx="${n(sd<0?x0-r*2-46:x1+r*2+46)}" cy="${n(cy+o*4)}" r=".7" fill="${c1}"/>`).join('');break}
 case'cs-star':{const r=6+th*1.4;
  g=s8(x0-r,cy,r)+s8(x1+r,cy,r)+s8(x0-r*3.2,cy,r*.45)+s8(x1+r*3.2,cy,r*.45)+dots(x0-r*4.4-20,x0-r*4.4,cy,4)+dots(x1+r*4.4+20,x1+r*4.4,cy,4)
   +tap(0,x0-r*4.4-24,cy)+tap(W,x1+r*4.4+24,cy)+[[.3,-5],[.7,5],[.16,3],[.84,-3]].map(([f,o])=>`<circle cx="${n(W*f)}" cy="${n(cy+o)}" r=".7" fill="${c1}"/>`).join('');break}
 case'cs-arrow':{const r=3+th;
  g=spark(x0-r,cy,r)+spark(x1+r,cy,r)+arr(x0-r*2-12,cy,1)+arr(x1+r*2+12,cy,-1)+`<line x1="${n(W*.18)}" y1="${cy}" x2="${n(x0-r*2-14)}" y2="${cy}" stroke="${c1}" stroke-width=".7" stroke-dasharray="1 3"/><line x1="${n(x1+r*2+14)}" y1="${cy}" x2="${n(W*.82)}" y2="${cy}" stroke="${c1}" stroke-width=".7" stroke-dasharray="1 3"/>`
   +arr(W*.18-10,cy,-1)+arr(W*.82+10,cy,1)+tap(0,W*.18-12,cy,th)+tap(W,W*.82+12,cy,th)+spark(4,cy,2.2)+spark(W-4,cy,2.2);break}
 case'or-plaque':{const X=Math.max(8,tr.x-22),Rr=Math.min(W-8,tr.x+tr.w+22),Y=Math.max(1,tr.y-6),B=Math.min(H-1,tr.y+tr.h+6),k=Math.min(7,(B-Y)/3),
   pl=(x,y,r,b,k)=>`M${n(x+k)} ${n(y)}H${n(r-k)}A${n(k)} ${n(k)} 0 0 0 ${n(r)} ${n(y+k)}V${n(b-k)}A${n(k)} ${n(k)} 0 0 0 ${n(r-k)} ${n(b)}H${n(x+k)}A${n(k)} ${n(k)} 0 0 0 ${n(x)} ${n(b-k)}V${n(y+k)}A${n(k)} ${n(k)} 0 0 0 ${n(x+k)} ${n(y)}Z`;
  g=`<path d="${pl(X,Y,Rr,B,k)}" fill="${P}"/><path d="${pl(X+2.5,Y+2.5,Rr-2.5,B-2.5,Math.max(1,k-2))}" fill="#fbf6ea"/><path d="${pl(X+4,Y+4,Rr-4,B-4,Math.max(1,k-3))}" fill="none" stroke="${c2}" stroke-width=".7"/>`
   +dia(X-1,(Y+B)/2,4,c2)+dia(Rr+1,(Y+B)/2,4,c2)+dia((X+Rr)/2,Y,2.6,c2)+dia((X+Rr)/2,B,2.6,c2)
   +`<path d="M${n(X-6)} ${n((Y+B)/2)}c-4 -6 -12 -6 -12 0s7 5 8 1" fill="none" stroke="${P}" stroke-width="${th}"/><path d="M${n(Rr+6)} ${n((Y+B)/2)}c4 -6 12 -6 12 0s-7 5 -8 1" fill="none" stroke="${P}" stroke-width="${th}"/>`;break}
 case'or-fret':{const hk=(x,dir)=>`<path transform="translate(${n(x)} 0) scale(${dir} 1)" d="M16 ${n(cy)}H1V${n(cy-9)}H10V${n(cy-4)}H6" fill="none" stroke="${P}" stroke-width="${th}"/>`,
   lat=(x,dir)=>`<path transform="translate(${n(x)} 0) scale(${dir} 1)" d="M0 ${n(cy)}V${n(cy-6)}H-8V${n(cy-11)}H-20V${n(cy-6)}H-28V${n(cy)}M-12 ${n(cy-11)}V${n(cy-15)}H-24V${n(cy-11)}" fill="none" stroke="${P}" stroke-width="${th}"/>`;
  g=hk(2,1)+hk(W-2,-1)+L(16,cy,x0-30,cy)+L(x1+30,cy,W-16,cy)+lat(x0-2,1)+lat(x1+2,-1);break}
 case'or-dia':{const sc=(x,dir)=>`<path transform="translate(${n(x)} ${n(cy)}) scale(${dir} 1)" d="M0 0c-3 -6 -10 -6 -10 -1c0 4 6 4 6 0" fill="none" stroke="${c1}" stroke-width="${n(th*1.1)}" stroke-linecap="round"/>`,r=3.2+th;
  g=sc(x0-2,1)+sc(x1+2,-1)+dia(x0-16-r,cy,r)+dia(x0-18-r*3.2,cy,r)+dia(x1+16+r,cy,r)+dia(x1+18+r*3.2,cy,r)
   +dots(x0-r*4.6-40,x0-r*4.6-24,cy,3)+dots(x1+r*4.6+40,x1+r*4.6+24,cy,3)+tap(0,x0-r*4.6-44,cy)+tap(W,x1+r*4.6+44,cy);break}
 case'kr-flower':{const r=6+th*1.2,fl=(x)=>{let o='';for(let i=0;i<8;i++){const a=i/8*6.283;o+=`<circle cx="${n(x+Math.cos(a)*r*.55)}" cy="${n(cy+Math.sin(a)*r*.55)}" r="${n(r*.38)}" fill="none" stroke="${c1}" stroke-width=".8"/>`}return o+`<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r*.28)}" fill="${c2}" stroke="${c1}" stroke-width=".8"/>`},
   lk=(x,dir)=>`<circle cx="${n(x)}" cy="${n(cy)}" r="1.6" fill="none" stroke="${c1}" stroke-width=".8"/><circle cx="${n(x+3.6*dir)}" cy="${n(cy)}" r="1.6" fill="none" stroke="${c1}" stroke-width=".8"/>`;
  g=fl(x0-r-2)+fl(x1+r+2)+lk(x0-r*2-6,-1)+lk(x1+r*2+6,1)+L(0,cy,x0-r*2-12,cy)+L(x1+r*2+12,cy,W,cy);break}
 case'or-cloud':{/* 구름 반원: 선 위에 앉은 겹반원 */
  const r=Math.min(H/2-1,6+th*2),yl=Math.min(H-1.5,cy+r*.55),sw=n(Math.max(.7,th*.8)),dome=(x)=>[1,.68,.36].map(k=>`<path d="M${n(x-r*k)} ${n(yl)}A${n(r*k)} ${n(r*k)} 0 0 1 ${n(x+r*k)} ${n(yl)}" fill="none" stroke="${P}" stroke-width="${sw}"/>`).join('')
   +[-1,1].map(s=>`<path d="M${n(x+s*r*1.05)} ${n(yl)}a${n(r*.42)} ${n(r*.42)} 0 0 ${s>0?1:0} ${n(s*r*.84)} 0" fill="none" stroke="${P}" stroke-width="${sw}"/>`).join('');
  const side=(o,D)=>D<r*5?'':dome(o(r*2))+`<path d="M${n(o(r*4))} ${n(yl-th*.9)}L${n(o(D))} ${n(yl)}L${n(o(r*4))} ${n(yl+th*.9)}Z" fill="${P}"/>`;
  g=side(v=>x0-v,x0)+side(v=>x1+v,W-x1);break}
 case'or-seal':{/* 둥근 문양: 원 안 격자, 작은 고리, 가는 선 */
  const r=Math.min(H/2-1,6.5+th*1.6),sw=n(Math.max(.6,th*.7)),med=(x)=>{const q=r*.42;return`<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${P}" stroke-width="${n(sw*1.6)}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r*.78)}" fill="none" stroke="${P}" stroke-width="${sw}"/>`
   +`<path d="M${n(x-q)} ${n(cy-q)}h${n(q*2)}v${n(q*2)}h${n(-q*2)}ZM${n(x)} ${n(cy-r*.78)}V${n(cy+r*.78)}M${n(x-r*.78)} ${n(cy)}H${n(x+r*.78)}M${n(x-q*.5)} ${n(cy-q*.5)}h${n(q)}v${n(q)}h${n(-q)}Z" fill="none" stroke="${P}" stroke-width="${sw}"/>`};
  const ring=(x)=>`<circle cx="${n(x)}" cy="${n(cy)}" r="1.6" fill="none" stroke="${P}" stroke-width="${sw}"/>`;
  const side=(o,D)=>D<r*5?'':med(o(r+4))+ring(o(r*2+7))+L(Math.min(o(r*2+9),o(D)),cy,Math.max(o(r*2+9),o(D)),cy);
  g=side(v=>x0-v,x0)+side(v=>x1+v,W-x1);break}
 case'kr-dan':{const cs=[okHex(d.c1),okHex(d.c2),'#e7b53c','#f4efe3','#2b3a67'],h=4,yt=Math.max(0,tr.y-h-3),yb=Math.min(H-h,tr.y+tr.h+3),band=y=>{let s='';for(let x=0,i=0;x<W;x+=7,i++)s+=`<rect x="${x}" y="${n(y)}" width="${Math.min(7,W-x)}" height="${h}" fill="${cs[i%5]}"/>`;return s+`<rect x="0" y="${n(y-.6)}" width="${W}" height=".6" fill="${cs[0]}"/><rect x="0" y="${n(y+h)}" width="${W}" height=".6" fill="${cs[0]}"/>`};
  g=band(yt)+band(yb);break}
 case'kr-knot':{const r=4+th,k=(x)=>[-r*1.2,0,r*1.2].map(o=>`<path d="M${n(x+o)} ${n(cy-r)}L${n(x+o+r)} ${n(cy)}L${n(x+o)} ${n(cy+r)}L${n(x+o-r)} ${n(cy)}Z" fill="none" stroke="${P}" stroke-width="${n(th*.9)}"/>`).join('');
  g=k(x0-r*2.4)+k(x1+r*2.4)+L(0,cy,x0-r*4.8,cy)+L(x1+r*4.8,cy,W,cy);break}
 case'tb-num':{const y=H-th/2-.5,cw=Math.min(W*.28,Math.max(0,W-(tr.x+tr.w)-16)),ch=Math.max(5,th*4.5);g=L(0,y,W,y,`opacity=".5"`)+`<rect x="0" y="${n(y-th*1.2)}" width="${n(Math.max(24,tr.x-6))}" height="${n(th*2.4)}" fill="${P}"/>`+(cw>30?`<rect x="${n(W-cw)}" y="${n(y-ch+th/2)}" width="${n(cw)}" height="${n(ch)}" fill="${c2}"/>`:'');break}
 case'tb-chev':{const h=Math.max(8,Math.min(tr.h,16)),y=ty-h/2,w=h*.7,cv=x=>`<path d="M${n(x)} ${n(y)}L${n(x+w)} ${n(ty)}L${n(x)} ${n(y+h)}Z" fill="${P}"/>`;g=cv(2)+cv(2+w*.95)+L(x1+6,ty,W,ty,`opacity=".35"`);break}
 case'tb-block':{const h=Math.max(6,tr.h*.62),y=ty-h/2+1;g=`<rect x="${n(x1+2)}" y="${n(y)}" width="${n(Math.max(0,W-x1-2))}" height="${n(h)}" fill="${PL}"/>`;break}
 case'tb-bar':g=`<rect x="0" y="0" width="${W}" height="${H}" rx="2" fill="${PL}"/><rect x="0" y="0" width="4" height="${H}" rx="1" fill="${c2}"/>`;break;
 case'tb-win':{const r=3.2;g=`<rect x="${n(th/2)}" y="${n(th/2)}" width="${n(W-th)}" height="${n(H-th)}" rx="4" fill="${PL}" stroke="${c1}" stroke-width="${th}"/>`+[0,1,2].map(i=>`<circle cx="${n(W-10-i*11)}" cy="${n(H/2)}" r="${r}" fill="none" stroke="${onC(c1)}" stroke-opacity=".85" stroke-width="1"/>`).join('');break}
 case'tb-tab':{const X=Math.max(0,tr.x-12),R=Math.min(W,tr.x+tr.w+12),T=Math.max(1,tr.y-4),B=H-th/2;
  g=`<path d="M${n(X)} ${n(B)}V${n(T+4)}Q${n(X)} ${n(T)} ${n(X+4)} ${n(T)}H${n(R-4)}Q${n(R)} ${n(T)} ${n(R)} ${n(T+4)}V${n(B)}" fill="${c1}" fill-opacity=".12" stroke="${P}" stroke-width="${th}"/>`+L(0,B,X,B)+L(R,B,W,B);break}
 case'co-leader':{const ux=Math.max(28,tr.x-4),uy=Math.min(H-2,(tr.b||tr.y+tr.h)+2),r=2.6+th*.6;
  g=`<circle cx="${n(r+1)}" cy="${n(H-r-1)}" r="${n(r)}" fill="${c1}"/><path d="M${n(r+1)} ${n(H-r-1)}L${n(ux-10)} ${n(uy)}H${n(W)}" fill="none" stroke="${P}" stroke-width="${th}"/>`;break}
 case'co-ring':{const X=tr.x-5,Y=tr.y-3,Rr=tr.x+tr.w+6,B=tr.y+tr.h+3,r=3+th*.6;
  g=`<rect x="${n(X)}" y="${n(Y)}" width="${n(Rr-X)}" height="${n(B-Y)}" fill="none" stroke="${P}" stroke-width="${n(th*.8)}"/><circle cx="${n(r+2)}" cy="${n(r+2)}" r="${n(r)}" fill="none" stroke="${c1}" stroke-width="${th}"/><circle cx="${n(r+2)}" cy="${n(r+2)}" r="${n(r*.35)}" fill="${c1}"/>`
   +`<path d="M${n(r+2+r*.7)} ${n(r+2+r*.7)}L${n(X-8)} ${n(B)}H${n(X)}" fill="none" stroke="${P}" stroke-width="${n(th*.8)}"/>`+L(X,(tr.b||B)+2,W,(tr.b||B)+2,`opacity=".45"`);break}
 case'co-plate':{const X=tr.x-8-(tr.h*.35+4),Y=tr.y-2,Rr=tr.x+tr.w+8,B=tr.y+tr.h+2,sk=(B-Y)*.35;
  g=`<path d="M${n(X+sk)} ${n(Y)}H${n(Rr+sk)}L${n(Rr)} ${n(B)}H${n(X)}Z" fill="${PL}"/><rect x="3" y="${n((Y+B)/2-2.5)}" width="5" height="5" fill="${c1}"/>`+L(8,(Y+B)/2,X-2,(Y+B)/2)+L(X,(tr.b||B)+2.5,W,(tr.b||B)+2.5,`opacity=".45"`);break}
 case'co-bracket':{const X=tr.x-7,Y=tr.y-4,Rr=tr.x+tr.w+7,B=tr.y+tr.h+4,k=Math.min(14,(B-Y)*.8);
  g=`<path d="M${n(X+k*1.4)} ${n(Y)}H${n(X)}V${n(B)}H${n(X+k*.7)}M${n(Rr-k)} ${n(B)}H${n(Rr)}V${n(Y+(B-Y)*.45)}" fill="none" stroke="${P}" stroke-width="${n(th*1.4)}"/>`;break}
 case'co-vbar':{const Y=tr.y-1,B=tr.y+tr.h+1;g=`<rect x="${n(tr.x-9)}" y="${n(Y)}" width="${n(2+th*1.5)}" height="${n(B-Y)}" fill="${P}"/>`+L(tr.x-9,(Y+B)/2,0,(Y+B)/2,`opacity=".6"`)+`<circle cx="2.5" cy="${n((Y+B)/2)}" r="2.5" fill="${c1}"/>`+L(tr.x-9,(tr.b||B)+3,W*.85,(tr.b||B)+3,`opacity=".35"`);break}
 case'co-left':g=`<rect x="0" y="0" width="${W}" height="${H}" rx="2" fill="${c1}" fill-opacity=".08"/><rect x="0" y="0" width="${n(2+th*1.5)}" height="${H}" fill="${P}"/>`;break;
 case'co-label':{const yb=has?tr.y+tr.h/2:4;g=`<rect x="${n(th/2)}" y="${n(yb)}" width="${n(W-th)}" height="${n(H-yb-th/2)}" rx="4" fill="${c2}" fill-opacity=".35" stroke="${c1}" stroke-width="${th}"/>`
  +(has?`<rect x="${n(tr.x-8)}" y="${n(tr.y-2)}" width="${n(tr.w+16)}" height="${n(tr.h+4)}" rx="3" fill="${PL}"/>`:'');break}
 }
 const defs=`<defs><linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="0" x2="${n(gw)}"><stop offset="0" stop-color="${c2}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="${u}l" gradientUnits="userSpaceOnUse" x1="0" x2="${n(gw)}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
  +(d.glow>0?`<filter id="${u}f" filterUnits="userSpaceOnUse" x="-16" y="-16" width="${W+32}" height="${H+32}"><feGaussianBlur in="SourceGraphic" stdDeviation="${n(d.glow*4)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`:'')+'</defs>';
 return defs+(d.glow>0?`<g filter="url(#${u}f)">${g}</g>`:g)}

/* 요소 안의 글 자리: 글 묶음(.dvt, 판정 줄은 글자 범위) */
function textRect(el){const t=el.querySelector(':scope>.dvt');if(t){const r=t.querySelector('.d1')||t;if(el.classList.contains('dv-co')||el.classList.contains('dv-bar')){const d=t.querySelector('.d1');if(d)return{x:d.offsetLeft,y:d.offsetTop,w:d.offsetWidth,h:d.offsetHeight,b:t.offsetTop+t.offsetHeight}}
  return t.offsetWidth&&(t.textContent.trim())?{x:t.offsetLeft,y:t.offsetTop,w:t.offsetWidth,h:t.offsetHeight}:{x:0,y:0,w:0,h:0}}
 const rg=document.createRange();rg.selectNodeContents(el);const o=el.getBoundingClientRect(),z=o.width/el.offsetWidth||1;let a=1e9,b=1e9,c=-1e9,e=-1e9;
 for(const nd of el.childNodes){if(nd.classList?.contains('dvg'))continue;rg.selectNode(nd);for(const r of rg.getClientRects()){if(!r.width)continue;a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);e=Math.max(e,r.bottom)}}
 return c<a?{x:0,y:0,w:0,h:0}:{x:(a-o.left)/z,y:(b-o.top)/z,w:(c-a)/z,h:(e-b)/z}}
const dataOf=el=>{if(el.classList.contains('dvd'))try{return okDv(JSON.parse(el.dataset.d))}catch{return null}return D.rdv?{...okDv(D.rdv),t:'',s:'',roll:1}:null};
/* 판정 줄에 왼쪽 자리가 있는 틀을 씌우면 줄을 그만큼 밀고, 그림은 밀린 자리부터 그린다 */
const plOf=el=>{const d=dataOf(el);return d&&DVS[d.st]?.pad?Math.max(0,parseFloat(getComputedStyle(el).marginLeft)||0):0};
const artL=(d,W,H,tr,l)=>l?`<g transform="translate(${-l} 0)">${art(d,W+l,H,{...tr,x:tr.x+l},1)}</g>`:art(d,W,H,tr);
/* PDF용: 여백(M)을 둔 온전한 SVG */
window.dvSvgFor=el=>{const d=dataOf(el);if(!d||d.st==='ch')return null;const W=el.offsetWidth,H=el.offsetHeight;if(!W||!H)return null;const M=16,l=el.classList.contains('dvd')?0:plOf(el);if(l)return{W,H,M:M+l,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W+(M+l)*2}" height="${H+(M+l)*2}" viewBox="${-M-l} ${-M-l} ${W+(M+l)*2} ${H+(M+l)*2}">${artL(d,W,H,textRect(el),l)}</svg>`};
 return{W,H,M,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W+M*2}" height="${H+M*2}" viewBox="${-M} ${-M} ${W+M*2} ${H+M*2}">${art(d,W,H,textRect(el))}</svg>`}};
function paint(el){const d=dataOf(el);let s=el.querySelector(':scope>.dvg');if(!d||d.st==='ch'){s?.remove();return}const W=el.offsetWidth,H=el.offsetHeight;if(!W)return;
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','dvg');s.setAttribute('aria-hidden','true');el.prepend(s)}
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('width',W);s.setAttribute('height',H);s.innerHTML=artL(d,W,H,textRect(el),el.classList.contains('dvd')?0:plOf(el))}
const ro=new ResizeObserver(es=>{for(const e of es)if(e.target.isConnected)paint(e.target)});
window.dvHydrate=f=>{for(const e of f.querySelectorAll('.dvd')){e.contentEditable='false';paint(e);ro.observe(e)}
 for(const e of f.querySelectorAll('.r'))if(D.rdv){paint(e);ro.observe(e)}else{e.querySelector(':scope>.dvg')?.remove();ro.unobserve(e)}};

/* ── 편집 창 ── */
let ed=null,dd=null,mode='blk';
const $d=s=>document.querySelector('#d-dv '+s);
window.dvOpen=(el,m='blk')=>{mode=m;ed=el||null;
 if(m==='roll')dd={...D0(),...(D.rdv||{st:'tb-bar',...FC.tb})};
 else{try{dd=el?okDv(JSON.parse(el.dataset.d)):D0()}catch{dd=D0()}if(!el&&ui.dvl&&ui.dvp?.[ui.dvl])Object.assign(dd,ui.dvp[ui.dvl])}
 if(!el&&m==='blk'&&!dd.t){const f=lastR&&flowOf(lastR.startContainer);dd.t=f?.querySelector('h1')?.textContent.trim()||D.title||''}
 $d('h2').textContent=m==='roll'?'판정 꾸미기':'타이틀바와 구분선';$d('#dv-go').textContent=m==='roll'?'판정에 쓰기':el?'고치기':'넣기';$d('#dv-rm').hidden=m==='roll'?!D.rdv:!el;$d('#dv-rm').textContent=m==='roll'?'판정 꾸밈 끄기':'블록 지우기';
 $d('#dv-txt').hidden=m==='roll';ui_();document.getElementById('d-dv').showModal();pv();seeSt()};
/* 고른 디자인이 목록 안에 보이게 */
function seeSt(){const on=$d('#dv-st [aria-pressed=true]'),bx=$d('#dv-st');if(!on||!bx.clientHeight)return;const a=on.getBoundingClientRect(),b=bx.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)bx.scrollTop+=a.top-b.top-8}
function ui_(){const sc=$d('#dv-st').scrollTop;const d=dd,f=DVS[d.st]?.f;
 $d('#dv-fam').innerHTML=FAM.map(([k,l])=>`<button data-fam="${k}" aria-pressed="${f===k}">${l}</button>`).join('');
 $d('#dv-st').innerHTML=Object.entries(DVS).filter(([,v])=>v.f===f).map(([k,v])=>`<button data-st="${k}" aria-pressed="${d.st===k}">${thumb(k)}<span>${v.lb}</span></button>`).join('');
 $d('#dv-mp').hidden=DVS[d.st]?.lay!=='m';$d('#dv-mp').innerHTML=[['t','그림 위'],['b','그림 아래'],['tb','위아래']].map(([k,l])=>`<button data-mp="${k}" aria-pressed="${(d.mp||'t')===k}">${l}</button>`).join('');
 $d('#dv-st').scrollTop=sc;seeSt();
 $d('#dv-orn').hidden=d.st!=='ch';$d('#dv-ol').value=d.ol;$d('#dv-or').value=d.or;$d('#dv-om').value=d.om||'';
 if(!$d('#dv-ornl').children.length){let i=0;$d('#dv-ornl').innerHTML=ORNG.map(([g,L])=>`<h4>${g}</h4>`+L.map(([a,b])=>`<button data-orn="${i++}" title="${esc(a+' 글 '+b)}"><span>${esc(a)}</span><b>글</b><span>${esc(b)}</span></button>`).join('')).join('')}ornOn();
 $d('#dv-t').value=d.t;$d('#dv-s').value=d.s;$d('#dv-n').value=d.n||'';$d('#dv-nw').hidden=!(['tb-num','tb-chev'].includes(d.st)||DVS[d.st]?.nb);$d('#dv-b').value=d.b;$d('#dv-bw').hidden=DVS[d.st]?.lay!=='co';
 $d('#dv-al').innerHTML=[['l','왼쪽'],['c','가운데'],['r','오른쪽']].map(([k,l])=>`<button data-al="${k}" aria-pressed="${d.al===k}">${l}</button>`).join('');
 const chs=[...new Set(D.ch.map(c=>(c.html.match(/<h1[^>]*>(.*?)<\/h1>/)||[])[1]).filter(Boolean).map(h=>h.replace(/<[^>]+>/g,'').trim()))],nms=[...new Set(Object.values(D.sp).map(s=>s.n).filter(Boolean))];
 $d('#dv-q').innerHTML=`<option value="">골라서 제목에 넣기</option>${chs.length?`<optgroup label="장 제목">${chs.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`:''}${nms.length?`<optgroup label="캐릭터 이름">${nms.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`:''}${D.title?`<optgroup label="책 정보"><option>${esc(D.title)}</option>${D.sub?`<option>${esc(D.sub)}</option>`:''}</optgroup>`:''}`;
 $d('#dv-pal').innerHTML=PALS.map(([n,c],i)=>`<button data-pal="${i}" title="${esc(n)}" aria-label="배색 ${esc(n)}">${c.map(x=>`<b style="background:${x}"></b>`).join('')}</button>`).join('');
 col();
 $d('#dv-sl').innerHTML=SL.map(([g,rs])=>`<h4>${g}</h4>`+rs.map(([k,l,a,b,s,u])=>`<label class="ms"><span>${l}</span><input type="range" data-ds="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]}"><output>${d[k]}${u}</output></label>`).join('')).join('')
  +`<label class="mrow"><input type="checkbox" id="dv-gr" ${d.gr?'checked':''}>그라데이션 (색 1 → 색 2)</label>`;
 ps();pv()}
/* 디자인 고르기용 작은 그림 */
const TX={'cy-tag':50,'cy-plate':36,'co-leader':50,'co-ring':50,'co-plate':36,'co-vbar':40,'tb-num':36,'tb-chev':34,'tb-block':2,'tb-tab':20};
const ornOn=()=>dl_().querySelectorAll('[data-orn]').forEach(b=>{const[l,r,m='']=ORN[+b.dataset.orn];b.setAttribute('aria-pressed',l===dd.ol&&r===dd.or&&m===(dd.om||''))}),dl_=()=>document.getElementById('d-dv');
function thumb(k){const s=DVS[k];if(k==='ch')return'<i class="dvth">⊱ ─ 글 ─ ⊰</i>';const d={...D0(),...colOf(k),st:k,glow:0},m=s.lay==='m',co=s.lay==='co',W=co?220:260,H=m?Math.max(16,s.h*W/560+4):co?66:s.f==='or'&&s.lay==='fr'?44:34,pd=(s.pad||[0,0,0,0]).map(x=>x*3.78),w=60,al=alOf(k),x=al==='c'?(W-w)/2:al==='r'?W-(pd[1]||6)-w:s.pad?pd[3]:TX[k]??16,y=co?Math.max(8,pd[0]):(H-14)/2+(pd[0]-pd[2])/2,tr=m?{x:0,y:0,w:0,h:0}:{x,y,w,h:14,b:y+14},on=tcOf(d);
 return`<svg class="dvth" viewBox="-6 -4 ${W+12} ${H+8}" aria-hidden="true">${art(d,W,H,tr)}${m?'':`<text x="${x+w/2}" y="${y+12}" text-anchor="middle" font-size="13" font-weight="700" fill="${on||'#222'}">제목 글</text>`}${s.nb||k==='tb-num'?`<text x="${s.nb==='r'?W-24:s.nb==='l2'?46:20}" y="${H/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="${s.on?onC(okHex(d.c1)):okHex(d.c1)}">${k==='tb-solid'||s.nb==='l2'&&0?'1':'01'}</text>`:''}</svg>`}
function col(){const tc=dd.tc?okHex(dd.tc):'';$d('#dv-col').innerHTML=[['c1','색 1 (선, 바탕)'],['c2','색 2 (보조, 그라데이션 끝)']].map(([k,n])=>`<label class="mc"><span>${n}</span><input type="color" data-dc="${k}" value="${okHex(dd[k])}" aria-label="${n}"><input type="text" data-dh="${k}" value="${okHex(dd[k])}" maxlength="7" spellcheck="false" aria-label="${n} 헥스 코드"></label>`).join('')
 +`<label class="mc"><span>글자색</span><input type="color" data-dc="tc" value="${tc||okHex(tcOf(dd))||'#222222'}" aria-label="글자색"><button data-tca ${tc?'':'aria-pressed="true"'}>자동</button></label>`}
function ps(){const a=Object.keys(ui.dvp||{});$d('#dv-ps').innerHTML=a.length?a.map(n=>`<li><button data-dp="${esc(n)}" aria-pressed="${ui.dvl===n}">${esc(n)}</button><button data-dpd="${esc(n)}" aria-label="${esc(n)} 지우기" title="지우기">${icon('trash-2')}</button></li>`).join(''):'<li><small>저장한 스타일이 없습니다</small></li>'}
function pv(){const p=$d('#dv-pv');p.className='bk '+document.getElementById('stage').className.replace(/\bbk\b/,'')+(mode==='roll'?' rdv'+(tcOf(dd)?' rvon':'')+(dvPl(dd)?' rvp':'')+(dvCy(dd)?' rvcy':''):'');
 if(mode==='roll'){p.setAttribute('style',dvVars(dd,'rv'));p.innerHTML=`<div class="flow pvf"><p class="n">문을 밀자 오래된 경첩이 비명을 질렀다.</p><p class="r"><b class="nm">한도윤</b>CC&lt;=70 【관찰 및 탐색】<br>(1D100&lt;=70) <span class="ok">＞ 42 ＞ 성공</span></p><p class="r"><b class="nm">캐릭터</b>CC&lt;=55 【듣기】<br>(1D100&lt;=55) <span class="ng">＞ 88 ＞ 실패</span></p></div>`;
  fitPv();const sv=D.rdv;D.rdv=dd;p.querySelectorAll('.r').forEach(paint);D.rdv=sv;fitPv()}
 else{p.removeAttribute('style');const f=document.createElement('div');f.className='flow pvf';f.innerHTML='<p class="n">앞 문단의 마지막 줄입니다.</p>';const e=dvEl(dd);f.append(e);f.insertAdjacentHTML('beforeend','<p class="n">다음 문단이 이어집니다.</p>');p.replaceChildren(f);fitPv();paint(e)}}
function palDv(c){const s=[...c].sort((a,b)=>satOf(b)-satOf(a));Object.assign(dd,{c1:s[0],c2:s[1]||s[0],tc:''});}/* 미리보기는 실제 본문 너비로 조판하고, 화면이 좁으면 통째로 줄여 보여 준다(책과 줄바꿈이 같다) */
function fitPv(){const p=$d('#dv-pv'),b=p.parentElement,cs=getComputedStyle(b),av=b.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);p.style.width=G.tw+'px';if(!(av>0))return;const k=Math.min(1,av/G.tw);p.style.transform=k<1?`scale(${k})`:'';p.style.marginLeft=k<1?'0':'';p.style.marginBottom=k<1?-(1-k)*p.offsetHeight+'px':''}
{const dl=document.getElementById('d-dv');addEventListener('resize',()=>{if(dl.open)fitPv()});
 dl.addEventListener('input',e=>{const t=e.target,x=t.dataset;
  if(x.dc){dd[x.dc]=t.value;const h=dl.querySelector(`[data-dh="${x.dc}"]`);if(h)h.value=t.value;if(x.dc==='tc')dl.querySelector('[data-tca]')?.removeAttribute('aria-pressed')}
  else if(x.dh){if(!/^#[0-9a-f]{6}$/i.test(t.value))return;dd[x.dh]=t.value.toLowerCase();dl.querySelector(`[data-dc="${x.dh}"]`).value=dd[x.dh]}
  else if(x.ds){dd[x.ds]=+t.value;t.nextElementSibling.textContent=t.value+SL.flatMap(g=>g[1]).find(m=>m[0]===x.ds)[5]}
  else if(t.id==='dv-n')dd.n=t.value;else if(t.id==='dv-t')dd.t=t.value;else if(t.id==='dv-s')dd.s=t.value;else if(t.id==='dv-b')dd.b=t.value;else if(t.id==='dv-ol')dd.ol=t.value;else if(t.id==='dv-or')dd.or=t.value;else if(t.id==='dv-om')dd.om=t.value;
  else return;if(/^dv-o[lrm]$/.test(t.id))ornOn();pv()});
 dl.addEventListener('change',e=>{const t=e.target;if(t.id==='dv-gr')dd.gr=t.checked?1:0;else if(t.id==='dv-q'){if(!t.value)return;dd.t=t.value;$d('#dv-t').value=t.value;t.value=''}else return;pv()});
 dl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
  if(x.fam){const k=Object.keys(DVS).find(s=>DVS[s].f===x.fam);Object.assign(dd,{st:k,tc:''},colOf(k));dd.al=alOf(k);ui_()}
  else if(x.st){const pd=colOf(dd.st),same=dd.c1===pd.c1&&dd.c2===pd.c2,fw=DVS[x.st].f!==DVS[dd.st].f;dd.st=x.st;if(same||fw)Object.assign(dd,colOf(x.st));dd.al=alOf(x.st);ui_()}
  else if(x.mp){dd.mp=x.mp;ui_()}
  else if(x.orn!=null){[dd.ol,dd.or,dd.om='']=ORN[+x.orn];$d('#dv-ol').value=dd.ol;$d('#dv-or').value=dd.or;$d('#dv-om').value=dd.om;ornOn();pv()}
  else if(b.id==='dv-own'){dd.ol=dd.or=dd.om='';for(const k of['ol','or','om'])$d('#dv-'+k).value='';ornOn();pv();$d('#dv-ol').focus()}
  else if(b.id==='dv-mir'){dd.or=mirror(dd.ol);$d('#dv-or').value=dd.or;ornOn();pv()}
  else if(x.al){dd.al=x.al;ui_()}
  else if(x.pal!=null){palDv(PALS[+x.pal][1]);col();pv()}
  else if(x.tca!=null){dd.tc='';col();pv()}
  else if(b.id==='dv-sv'){const n=$d('#dv-pn').value.trim();if(!n)return toast('저장할 이름을 적어 주십시오');ui.dvp={...ui.dvp,[n]:dStyle(dd)};ui.dvl=n;$d('#dv-pn').value='';ps();saveSoon();toast(`'${n}' 스타일을 저장했습니다`)}
  else if(x.dp){const p=ui.dvp?.[x.dp];if(!p)return;Object.assign(dd,p);ui.dvl=x.dp;saveSoon();ui_()}
  else if(x.dpd){delete ui.dvp[x.dpd];if(ui.dvl===x.dpd)ui.dvl=null;saveSoon();ps()}
  else if(b.id==='dv-go')apply();
  else if(b.id==='dv-rm'){if(mode==='roll'){D.rdv=null;rollChanged();dl.close();toast('판정 꾸밈을 껐습니다');return}if(!ed)return;const f=flowOf(ed);ed.remove();sync(f);f._h=null;paginate();draw();toc();dl.close();toast('블록을 지웠습니다')}})}
function rollChanged(){relay();saveSoon();window.rdvUI?.()}
function apply(){const dl=document.getElementById('d-dv');
 if(mode==='roll'){D.rdv=dStyle(dd);rollChanged();dl.close();toast('판정 줄에 꾸밈을 씌웠습니다');return}
 const e=dvEl(dd);let f;
 if(ed&&ed.isConnected){f=flowOf(ed);ed.replaceWith(e)}else{f=lastR&&flowOf(lastR.startContainer);const b=f&&blockOf(lastR.startContainer);if(!f){const p=cur().map(g=>pages[g]).find(p=>p?.id&&p.id[0]!=='_');if(!p)return toast('본문이 있는 쪽을 먼저 열어 주십시오');f=flows.get(p.id)}if(b)b.after(e);else f.append(e)}
 sync(f);f._h=null;paginate();draw();toc();dl.close();toast(ed?'블록을 고쳤습니다':'블록을 넣었습니다. 누르면 다시 고칠 수 있습니다')}
document.getElementById('in').addEventListener('click',e=>{const m=e.target.closest('.dvd');if(m){hidePops();dvOpen(m)}});
document.getElementById('b-dv').onclick=()=>dvOpen();
/* 조판 패널의 '판정 꾸미기' */
window.rdvUI=()=>{const e=document.getElementById('rdvp');if(!e)return;const a=Object.keys(ui.dvp||{});
 e.innerHTML=`<p class="hint">로그의 주사위 판정 줄에 타이틀바·구분선 꾸밈을 똑같이 씌웁니다.</p><div class="ct w"><label for="rdv-s">꾸밈</label><select id="rdv-s"><option value="">없음</option>${a.map(n=>`<option value="p:${esc(n)}">${esc(n)}</option>`).join('')}${D.rdv?`<option value="cur" selected>지금 쓰는 꾸밈 (${esc(DVS[D.rdv.st]?.lb||'')})</option>`:''}</select></div><div class="rowx"><button id="rdv-e" class="line">${icon('sparkles')}꾸밈 고치기</button></div>`};
document.getElementById('ctl').addEventListener('change',e=>{if(e.target.id!=='rdv-s')return;e.stopPropagation();const v=e.target.value;if(!v)D.rdv=null;else if(v.startsWith('p:')){const p=ui.dvp?.[v.slice(2)];if(p)D.rdv={...dStyle({...D0(),...p})}}rollChanged()},true);
document.getElementById('ctl').addEventListener('click',e=>{if(e.target.closest('#rdv-e'))dvOpen(null,'roll')});
}
