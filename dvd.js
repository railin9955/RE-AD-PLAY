'use strict';
/* 타이틀바와 구분선: 본문에 넣는 꾸밈 블록(div.dvd[data-d]).
   꾸밈은 블록 크기에 맞춰 SVG로 그리고, 글자는 HTML이라 PDF에서도 벡터 글자로 나간다.
   같은 꾸밈을 로그의 판정 줄(.r)에도 씌울 수 있다(D.rdv). */
{
const FAM=[['sm','간단'],['cy','사이버'],['cs','천체'],['ch','특수문자'],['or','동양·한국'],['tb','타이틀바'],['co','콜아웃']];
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
 'cs-orbit':{f:'cs',lb:'궤도',lay:'c'},
 'ch':{f:'ch',lb:'특수문자',lay:'c'},
 'or-plaque':{f:'or',lb:'현판 액자',lay:'c'},
 'or-fret':{f:'or',lb:'회문 창살',lay:'c'},
 'or-dia':{f:'or',lb:'마름모 당초',lay:'c'},
 'kr-flower':{f:'or',lb:'꽃 문양',lay:'c'},
 'or-cloud':{f:'or',lb:'구름무늬',lay:'c'},
 'or-seal':{f:'or',lb:'붓선과 낙관',lay:'c'},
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
const SC={'kr-dan':{c1:'#2f6b4f',c2:'#b23a2e'},'or-plaque':{c1:'#2f8f83',c2:'#c9a24a'},'kr-flower':{c1:'#6b4a3a',c2:'#c9a24a'},'or-seal':{c1:'#2b2b2b',c2:'#b23a2e'},'or-cloud':{c1:'#2b2b2b',c2:'#b23a2e'},'kr-knot':{c1:'#2f6b4f',c2:'#b23a2e'},'co-left':{c1:'#b23a2e',c2:'#f3e7d9'},'co-label':{c1:'#b23a2e',c2:'#f3e7d9'}}; /* 디자인별 처음 색 */
/* 특수문자 장식(왼쪽, 오른쪽). 글이 없으면 둘을 이어 한 줄로 쓴다 */
const ORN=[['━━━━━━┓ ✠ ','┏━━━━━━'],['⊱ ──── {⋆','⋆} ──── ⊰'],['══✿══╡°˖✧','✧˖°╞══✿══'],['。☆✼★━━━━','━━━━★✼☆。'],['≿━━━━༺','༻━━━━≾'],['━─━─「','」─━─━'],
 ['◆:*:◇:*:','*:◇:*:◆'],['▬▬ι═════','═════ι▬▬'],['⋆｡˚ ☁︎ ˚｡⋆','⋆｡˚☽˚｡⋆'],['✦⋅.˳˳.⋅ॱ˙˙ॱ','ॱ˙˙ॱ⋅.˳˳.⋅✦'],['︵‿︵‿︵','︵‿︵‿︵'],['꒷꒦︶︶︶','︶︶︶꒷꒦'],['*꧁༺','༻꧂*'],['▰▱▰▱▰','▰▱▰▱▰'],['⫘⫘⫘⫘','⫘⫘⫘⫘'],['- - ┈┈∘┈˃̶','˂̶┈∘┈┈ - -']];
const D0=()=>({st:'sm-line',t:'',s:'',b:'',n:'01',al:'c',...FC.sm,tc:'',th:1,fs:10,w:100,mt:4,mb:4,py:2,ol:ORN[0][0],or:ORN[0][1]});
const STY=['st','al','c1','c2','tc','glow','gr','th','fs','w','mt','mb','py','ol','or'];
const dStyle=d=>Object.fromEntries(STY.map(k=>[k,d[k]]));
const SL=[['크기',[['fs','글자 크기',6,24,.5,'pt'],['w','너비',30,100,1,'%'],['py','위아래 안쪽',0,8,.25,'mm'],['mt','위 간격',0,16,.5,'mm'],['mb','아래 간격',0,16,.5,'mm']]],
 ['효과',[['th','선 굵기',.5,4,.25,'px'],['glow','빛번짐',0,1,.05,'']]]];
const tcOf=window.dvTc=d=>d.tc?okHex(d.tc):DVS[d.st]?.tc==='on'?onC(okHex(d.c1)):'';

/* ── 블록 만들기 ── */
function dvEl(d){const e=document.createElement('div'),s=DVS[d.st]||DVS['sm-line'];e.className=`dvd dv-${s.lay} st-${d.st} al-${d.al}`;e.dataset.d=JSON.stringify(d);e.contentEditable='false';
 e.style.cssText=dvVars(d);
 const t=d.t?`<span class="d1">${esc(d.t)}</span>`:'',sub=d.s?`<span class="d2">${esc(d.s)}</span>`:'';
 if(d.st==='ch'){const o=(x,c)=>x?`<span class="dvo dvo-${c}">${esc(x)}</span>`:'';e.innerHTML=`<div class="dvt">${t||sub?`<span class="dvr">${o(d.ol,'l')}${t}${o(d.or,'r')}</span>${sub}`:`<span class="dvr">${o(d.ol+d.or,'l')}</span>`}</div>`}
 else if(s.lay==='num'){const nn=String(d.n||'');e.innerHTML=`${nn?`<span class="dn"><span class="dn0">${esc(nn.slice(0,-1))}</span>${esc(nn.slice(-1))}</span>`:''}<div class="dvt">${t}${sub}</div>`}
 else if(d.st==='tb-chev'){e.innerHTML=`<div class="dvt"><span class="dvr">${t}${d.n?`<span class="dn">${t?'<i>/</i>':''}${esc(d.n)}</span>`:''}</span>${sub}</div>`}
 else e.innerHTML=`<div class="dvt">${t}${sub}</div>`+(s.lay==='co'&&d.b?`<div class="dvb">${esc(d.b).replace(/\n/g,'<br>')}</div>`:'');
 return e}
const dvVars=window.dvVars=(d,p='dv')=>{const tc=tcOf(d);return`--${p}c1:${okHex(d.c1)};--${p}c2:${okHex(d.c2)};--${p}fs:${+d.fs}pt;--${p}w:${+d.w}%;--${p}mt:${+d.mt}mm;--${p}mb:${+d.mb}mm;--${p}py:${+d.py}mm;--${p}g:${+d.glow};--${p}gc:${okHex(d.c1)}${tc?`;--${p}tc:${tc}`:''}`};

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
 let g='';
 switch(d.st){
 case'sm-line':g=sides(cy);break;
 case'sm-double':{const o=th+1.5;g=sides(cy-o)+sides(cy+o);break}
 case'sm-dia':{const r=2.5+th;g=L(r*2,cy,x0-r*2.4,cy)+L(x1+r*2.4,cy,W-r*2,cy)+dia(x0-r,cy,r)+dia(x1+r,cy,r)+dia(r*.7,cy,r*.6)+dia(W-r*.7,cy,r*.6);break}
 case'sm-under':{const y=Math.min(H-th*2,tr.y+tr.h+4);g=L(0,y,W,y,`opacity=".45"`)+`<rect x="${n(tr.x)}" y="${n(y-th*1.5)}" width="${n(Math.max(tr.w,24))}" height="${n(th*3)}" fill="${P}"/>`;break}
 case'sm-swash':{const sw=(a,b)=>{const m=(a+b)/2,t=th*3,dy=5;return`<path d="M${n(a)} ${n(cy+dy)}Q${n(m)} ${n(cy-dy-t)} ${n(b)} ${n(cy+dy*.4)}Q${n(m)} ${n(cy-dy+t*.4)} ${n(a)} ${n(cy+dy)}Z" fill="${P}"/>`};g=sw(4,x0)+sw(W-4,x1);break}
 case'sm-cap':{const o=th+1,cap=(x,dir)=>`<rect x="${n(dir>0?x:x-3)}" y="${n(cy-o-1.5)}" width="3" height="${n(o*2+3)}" fill="${c1}"/><rect x="${n(dir>0?x-3:x+1)}" y="${n(cy-1)}" width="2" height="2" fill="${c1}"/>`;
  g=L(6,cy-o,x0,cy-o)+L(6,cy+o,x0,cy+o)+L(x1,cy-o,W-6,cy-o)+L(x1,cy+o,W-6,cy+o)+cap(3,1)+cap(W-3,-1);break}
 case'sm-pill':{const r=H/2,pw=has?tr.w+tr.x+12:0;g=`<rect x="0" y="0" width="${W}" height="${H}" rx="${n(r)}" fill="${PL}"/>`+(has?`<rect x="2" y="2" width="${n(pw)}" height="${n(H-4)}" rx="${n(r-2)}" fill="${onC(c1)}"/><circle cx="${n(tr.x-6)}" cy="${n(H/2)}" r="2.2" fill="${c1}"/>`:'');break}
 case'sm-rail':{const r=H/2;g=`<rect x="0" y="0" width="${W}" height="${H}" rx="${n(r)}" fill="${PL}"/>`+`<line x1="${n(r)}" y1="${n(cy)}" x2="${n(x0)}" y2="${n(cy)}" stroke="${onC(c1)}" stroke-width="${n(th*.8)}"/><line x1="${n(x1)}" y1="${n(cy)}" x2="${n(W-r)}" y2="${n(cy)}" stroke="${onC(c1)}" stroke-width="${n(th*.8)}"/><circle cx="${n(r)}" cy="${n(cy)}" r="2.4" fill="${onC(c1)}"/><circle cx="${n(W-r)}" cy="${n(cy)}" r="2.4" fill="${onC(c1)}"/>`;break}
 case'cy-hud':{const k=8,X=bx,Y=by,R=bx+bw,B=by+bh,pp=`fill="none" stroke="${P}" stroke-width="${th}"`;
  g=`<path d="M${X} ${Y+k}V${Y}H${X+k}M${R-k} ${Y}H${R}V${Y+k}M${R} ${B-k}V${B}H${R-k}M${X+k} ${B}H${X}V${B-k}" ${pp}/>`
   +L(0,cy,X-10,cy)+L(R+10,cy,W,cy)+`<path d="M${X-10} ${cy}l4 -4h4M${R+10} ${cy}l-4 4h-4" ${pp}/>`
   +[0,6,12].map(o=>`<rect x="${o}" y="${n(cy-6)}" width="3" height="3" fill="${c2}"/><rect x="${n(W-3-o)}" y="${n(cy+3)}" width="3" height="3" fill="${c2}"/>`).join('')
   +L(18,cy+5,Math.max(18,X-24),cy+5,`stroke-dasharray="1 3" opacity=".7"`);break}
 case'cy-seg':{const h=Math.max(4,th*3),sl=(x,dir)=>[0,1,2,3].map(i=>`<path d="M${n(x+i*5*dir)} ${n(cy+h/2)}l${n(3*dir)} ${n(-h)}h${n(2.4*dir)}l${n(-3*dir)} ${n(h)}Z" fill="${c1}"/>`).join('');
  g=`<rect x="0" y="${n(cy-h/2)}" width="12" height="${n(h)}" fill="${P}"/><rect x="${n(W-12)}" y="${n(cy-h/2)}" width="12" height="${n(h)}" fill="${P}"/>`
   +`<rect x="12" y="${n(cy-th/2-1)}" width="7" height="${n(th+2)}" fill="none" stroke="${c1}" stroke-width=".8"/><rect x="${n(W-19)}" y="${n(cy-th/2-1)}" width="7" height="${n(th+2)}" fill="none" stroke="${c1}" stroke-width=".8"/>`
   +L(22,cy,x0-30,cy)+L(x1+30,cy,W-22,cy)+sl(x0-26,1)+sl(x1+26,-1)
   +(has?`<rect x="${n(tr.x)}" y="${n(Math.min(H-2,tr.y+tr.h+2))}" width="${n(tr.w)}" height="2" fill="${c2}"/>`:'');break}
 case'cy-notch':{const X=Math.max(10,tr.x-10),R=Math.min(W-10,tr.x+tr.w+10),Y=Math.max(1,tr.y-3),B=Math.min(H-1,tr.y+tr.h+3),k=Math.min(10,(B-Y)/2+2),
   ch=(x,dir)=>[0,1,2].map(i=>`<path d="M${n(x+i*5*dir)} ${n(cy-3)}l${n(3*dir)} 3l${n(-3*dir)} 3" fill="none" stroke="${c2}" stroke-width="1.2"/>`).join('');
  g=`<path d="M${n(X-k)} ${n(cy)}L${n(X)} ${n(Y)}H${n(R)}L${n(R+k)} ${n(cy)}L${n(R)} ${n(B)}H${n(X)}Z" fill="${c1}" fill-opacity=".12" stroke="${P}" stroke-width="${th}"/>`
   +L(0,cy,X-k-2,cy)+L(R+k+2,cy,W,cy)
   +`<path d="M${n(W*.06)} ${n(cy+5)}H${n(X-k-14)}l5 -5M${n(W*.94)} ${n(cy+5)}H${n(R+k+14)}l-5 -5" fill="none" stroke="${c2}" stroke-width="${n(th*.8)}"/>`
   +ch(X-k-30,1)+ch(R+k+30,-1)+`<rect x="${n(X+4)}" y="${n(Y-2.5)}" width="${n(Math.max(6,(R-X)*.3))}" height="2" fill="${c1}"/><rect x="${n(R-4-Math.max(6,(R-X)*.3))}" y="${n(B+.5)}" width="${n(Math.max(6,(R-X)*.3))}" height="2" fill="${c1}"/>`;break}
 case'cy-plate':{const X=Math.max(0,tr.x-10),R=Math.min(W-40,tr.x+tr.w+16),Y=Math.max(2,tr.y-3),B=Math.min(H-4,tr.y+tr.h+3),sk=(B-Y)*.6;
  g=`<path d="M${n(X)} ${n(Y)}H${n(R)}L${n(R+sk)} ${n(B)}H${n(X)}Z" fill="${PL}"/>`
   +`<path d="M${n(X+6)} ${n(Y-2.5)}H${n(R+sk+12)}L${n(R+sk+22)} ${n(B-2)}H${n(W*.96)}" fill="none" stroke="${c1}" stroke-width="${n(th*.7)}" opacity=".7"/>`
   +[0,1,2,3,4].map(i=>`<path d="M${n(R+sk+28+i*5)} ${n(B+2)}l3 -4h2l-3 4Z" fill="${c2}" opacity=".8"/>`).join('')
   +`<path d="M${n(X)} ${n(B+3)}H${n(R)}l3 3H${n(X+20)}Z" fill="${c1}" opacity=".55"/>`;break}
 case'cy-tag':{const X=Math.max(1,tr.x-10),Y=Math.max(1,tr.y-3),R=Math.min(W-30,tr.x+tr.w+12),B=Math.min(H-1,tr.y+tr.h+3),k=7;g+=[0,1,2,3,4,5,6,7].map(i=>`<path d="M${n(R+10+i*7)} ${n(cy+3)}l3 -6h3l-3 6Z" fill="${c1}" opacity="${n(.9-i*.09)}"/>`).join('');
  g+=`<path d="M${n(X+k)} ${n(Y)}H${n(R)}V${n(B-k)}L${n(R-k)} ${n(B)}H${n(X)}V${n(Y+k)}Z" fill="${PL}"/>`+L(R+66,cy,W-16,cy)+`<line x1="${n(R+6)}" y1="${n(B+2)}" x2="${n(W-16)}" y2="${n(B+2)}" stroke="${c1}" stroke-width=".7" stroke-dasharray="2 2"/>`
   +`<path d="M${n(W-14)} ${n(cy-4)}l4 4l-4 4M${n(W-8)} ${n(cy-4)}l4 4l-4 4" fill="none" stroke="${c1}" stroke-width="${th}"/>`
   +`<rect x="${n(R-k-14)}" y="${n(B-2)}" width="14" height="2" fill="${c2}"/>`;break}
 case'cs-orbit':{const rx=Math.max(24,tr.w/2+18),ry=Math.max(8,Math.min(H/2-1,tr.h/2+6)),a=-.5,px=cx+rx*Math.cos(a),py=ty+ry*Math.sin(a);
  g=`<ellipse cx="${n(cx)}" cy="${n(ty)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="${P}" stroke-width="${n(th*.8)}"/><circle cx="${n(px)}" cy="${n(py)}" r="${n(2+th)}" fill="${c2}"/>`
   +L(0,cy,cx-rx-6,cy)+L(cx+rx+6,cy,W,cy)+[[.18,-5],[.3,4],[.7,-4],[.83,5],[.06,3],[.94,-3]].map(([f,o])=>`<circle cx="${n(W*f)}" cy="${n(cy+o)}" r="${n(.6+th*.3)}" fill="${c1}"/>`).join('');break}
 case'cs-moon':{const r=5+th;
  g=cres(x0-r*1.1,cy,r,-1)+cres(x0-r*3.3,cy,r*.8,-1)+cres(x1+r*1.1,cy,r,1)+cres(x1+r*3.3,cy,r*.8,1)+dots(x0-r*5.2-28,x0-r*5.2,cy)+dots(x1+r*5.2+28,x1+r*5.2,cy)
   +tap(0,x0-r*5.2-32,cy)+tap(W,x1+r*5.2+32,cy)+spark(x0-r*2.2,cy-r*1.6,1.6,c2)+spark(x1+r*2.2,cy+r*1.6,1.6,c2);break}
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
 case'or-cloud':{const sw=(x,y,m)=>`<path transform="translate(${n(x)} ${n(y)}) scale(${m} 1)" d="M0 0a5 5 0 1 1 5 5a2.6 2.6 0 1 1 -2.6 -2.6M5 5c4 0 6 -3 10 -3" fill="none" stroke="${P}" stroke-width="${th}" stroke-linecap="round"/>`;
  g=sw(x0-6,cy-4,-1)+sw(x1+6,cy-4,1)+L(0,cy-2,x0-24,cy-2)+L(x1+24,cy-2,W,cy-2);break}
 case'or-seal':{const z=Math.min(H-2,Math.max(12,tr.h+4)),sx=x0-z-2,sy=ty-z/2,br=(a,b,dir)=>{const t1=th*2.4,t0=th*.4,y=cy;return dir>0?`<path d="M${n(a)} ${n(y-t1/2)}C${n((a+b)/2)} ${n(y-t1/2)} ${n((a+b)/2)} ${n(y-t0/2)} ${n(b)} ${n(y)}C${n((a+b)/2)} ${n(y+t0/2)} ${n((a+b)/2)} ${n(y+t1/2)} ${n(a)} ${n(y+t1/2)}Z" fill="${P}"/>`:`<path d="M${n(b)} ${n(y-t1/2)}C${n((a+b)/2)} ${n(y-t1/2)} ${n((a+b)/2)} ${n(y-t0/2)} ${n(a)} ${n(y)}C${n((a+b)/2)} ${n(y+t0/2)} ${n((a+b)/2)} ${n(y+t1/2)} ${n(b)} ${n(y+t1/2)}Z" fill="${P}"/>`};
  g=`<rect x="${n(sx)}" y="${n(sy)}" width="${n(z)}" height="${n(z)}" rx="1.5" fill="${c2}"/><rect x="${n(sx+2)}" y="${n(sy+2)}" width="${n(z-4)}" height="${n(z-4)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>`
   +br(0,sx-4,-1)+br(x1+2,W,1);break}
 case'kr-dan':{const cs=[okHex(d.c1),okHex(d.c2),'#e7b53c','#f4efe3','#2b3a67'],h=4,yt=Math.max(0,tr.y-h-3),yb=Math.min(H-h,tr.y+tr.h+3),band=y=>{let s='';for(let x=0,i=0;x<W;x+=7,i++)s+=`<rect x="${x}" y="${n(y)}" width="${Math.min(7,W-x)}" height="${h}" fill="${cs[i%5]}"/>`;return s+`<rect x="0" y="${n(y-.6)}" width="${W}" height=".6" fill="${cs[0]}"/><rect x="0" y="${n(y+h)}" width="${W}" height=".6" fill="${cs[0]}"/>`};
  g=band(yt)+band(yb);break}
 case'kr-knot':{const r=4+th,k=(x)=>[-r*1.2,0,r*1.2].map(o=>`<path d="M${n(x+o)} ${n(cy-r)}L${n(x+o+r)} ${n(cy)}L${n(x+o)} ${n(cy+r)}L${n(x+o-r)} ${n(cy)}Z" fill="none" stroke="${P}" stroke-width="${n(th*.9)}"/>`).join('');
  g=k(x0-r*2.4)+k(x1+r*2.4)+L(0,cy,x0-r*4.8,cy)+L(x1+r*4.8,cy,W,cy);break}
 case'tb-num':{const y=H-th/2-.5;g=L(0,y,W,y,`opacity=".5"`)+`<rect x="0" y="${n(y-th*1.2)}" width="${n(Math.max(24,tr.x-6))}" height="${n(th*2.4)}" fill="${P}"/>`;break}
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
 const defs=`<defs><linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="0" x2="${W}"><stop offset="0" stop-color="${c2}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="${u}l" gradientUnits="userSpaceOnUse" x1="0" x2="${W}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
  +(d.glow>0?`<filter id="${u}f" filterUnits="userSpaceOnUse" x="-16" y="-16" width="${W+32}" height="${H+32}"><feGaussianBlur in="SourceGraphic" stdDeviation="${n(d.glow*4)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`:'')+'</defs>';
 return defs+(d.glow>0?`<g filter="url(#${u}f)">${g}</g>`:g)}

/* 요소 안의 글 자리: 글 묶음(.dvt, 판정 줄은 글자 범위) */
function textRect(el){const t=el.querySelector(':scope>.dvt');if(t){const r=t.querySelector('.d1')||t;if(el.classList.contains('dv-co')||el.classList.contains('dv-bar')){const d=t.querySelector('.d1');if(d)return{x:d.offsetLeft,y:d.offsetTop,w:d.offsetWidth,h:d.offsetHeight,b:t.offsetTop+t.offsetHeight}}
  return t.offsetWidth&&(t.textContent.trim())?{x:t.offsetLeft,y:t.offsetTop,w:t.offsetWidth,h:t.offsetHeight}:{x:0,y:0,w:0,h:0}}
 const rg=document.createRange();rg.selectNodeContents(el);const o=el.getBoundingClientRect(),z=o.width/el.offsetWidth||1;let a=1e9,b=1e9,c=-1e9,e=-1e9;
 for(const nd of el.childNodes){if(nd.classList?.contains('dvg'))continue;rg.selectNode(nd);for(const r of rg.getClientRects()){if(!r.width)continue;a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);e=Math.max(e,r.bottom)}}
 return c<a?{x:0,y:0,w:0,h:0}:{x:(a-o.left)/z,y:(b-o.top)/z,w:(c-a)/z,h:(e-b)/z}}
const dataOf=el=>{if(el.classList.contains('dvd'))try{return{...D0(),...JSON.parse(el.dataset.d)}}catch{return null}return D.rdv?{...D0(),...D.rdv,t:'',s:''}:null};
/* PDF용: 여백(M)을 둔 온전한 SVG */
window.dvSvgFor=el=>{const d=dataOf(el);if(!d||d.st==='ch')return null;const W=el.offsetWidth,H=el.offsetHeight;if(!W||!H)return null;const M=16;
 return{W,H,M,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W+M*2}" height="${H+M*2}" viewBox="${-M} ${-M} ${W+M*2} ${H+M*2}">${art(d,W,H,textRect(el))}</svg>`}};
function paint(el){const d=dataOf(el);let s=el.querySelector(':scope>.dvg');if(!d||d.st==='ch'){s?.remove();return}const W=el.offsetWidth,H=el.offsetHeight;if(!W)return;
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','dvg');s.setAttribute('aria-hidden','true');el.prepend(s)}
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('width',W);s.setAttribute('height',H);s.innerHTML=art(d,W,H,textRect(el))}
const ro=new ResizeObserver(es=>{for(const e of es)if(e.target.isConnected)paint(e.target)});
window.dvHydrate=f=>{for(const e of f.querySelectorAll('.dvd')){e.contentEditable='false';paint(e);ro.observe(e)}
 for(const e of f.querySelectorAll('.r'))if(D.rdv){paint(e);ro.observe(e)}else{e.querySelector(':scope>.dvg')?.remove();ro.unobserve(e)}};

/* ── 편집 창 ── */
let ed=null,dd=null,mode='blk';
const $d=s=>document.querySelector('#d-dv '+s);
window.dvOpen=(el,m='blk')=>{mode=m;ed=el||null;
 if(m==='roll')dd={...D0(),...(D.rdv||{st:'tb-bar',...FC.tb})};
 else{try{dd=el?{...D0(),...JSON.parse(el.dataset.d)}:D0()}catch{dd=D0()}if(!el&&ui.dvl&&ui.dvp?.[ui.dvl])Object.assign(dd,ui.dvp[ui.dvl])}
 if(!el&&m==='blk'&&!dd.t){const f=lastR&&flowOf(lastR.startContainer);dd.t=f?.querySelector('h1')?.textContent.trim()||D.title||''}
 $d('h2').textContent=m==='roll'?'판정 꾸미기':'타이틀바와 구분선';$d('#dv-go').textContent=m==='roll'?'판정에 쓰기':el?'고치기':'넣기';$d('#dv-rm').hidden=m==='roll'?!D.rdv:!el;$d('#dv-rm').textContent=m==='roll'?'판정 꾸밈 끄기':'블록 지우기';
 $d('#dv-txt').hidden=m==='roll';ui_();document.getElementById('d-dv').showModal()};
function ui_(){const d=dd,f=DVS[d.st]?.f;
 $d('#dv-fam').innerHTML=FAM.map(([k,l])=>`<button data-fam="${k}" aria-pressed="${f===k}">${l}</button>`).join('');
 $d('#dv-st').innerHTML=Object.entries(DVS).filter(([,v])=>v.f===f).map(([k,v])=>`<button data-st="${k}" aria-pressed="${d.st===k}">${v.lb}</button>`).join('');
 $d('#dv-orn').hidden=d.st!=='ch';$d('#dv-ol').value=d.ol;$d('#dv-or').value=d.or;
 $d('#dv-ornl').innerHTML=ORN.map(([a,b],i)=>`<button data-orn="${i}" title="${esc(a+'글'+b)}">${esc(a.trim().slice(-4))}…${esc(b.trim().slice(0,4))}</button>`).join('');
 $d('#dv-t').value=d.t;$d('#dv-s').value=d.s;$d('#dv-n').value=d.n||'';$d('#dv-nw').hidden=!['tb-num','tb-chev'].includes(d.st);$d('#dv-b').value=d.b;$d('#dv-bw').hidden=DVS[d.st]?.lay!=='co';
 $d('#dv-al').innerHTML=[['l','왼쪽'],['c','가운데'],['r','오른쪽']].map(([k,l])=>`<button data-al="${k}" aria-pressed="${d.al===k}">${l}</button>`).join('');
 const chs=[...new Set(D.ch.map(c=>(c.html.match(/<h1[^>]*>(.*?)<\/h1>/)||[])[1]).filter(Boolean).map(h=>h.replace(/<[^>]+>/g,'').trim()))],nms=[...new Set(Object.values(D.sp).map(s=>s.n).filter(Boolean))];
 $d('#dv-q').innerHTML=`<option value="">골라서 제목에 넣기</option>${chs.length?`<optgroup label="장 제목">${chs.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`:''}${nms.length?`<optgroup label="캐릭터 이름">${nms.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`:''}${D.title?`<optgroup label="책 정보"><option>${esc(D.title)}</option>${D.sub?`<option>${esc(D.sub)}</option>`:''}</optgroup>`:''}`;
 $d('#dv-pal').innerHTML=PALS.map(([n,c],i)=>`<button data-pal="${i}" title="${esc(n)}" aria-label="배색 ${esc(n)}">${c.map(x=>`<b style="background:${x}"></b>`).join('')}</button>`).join('');
 col();
 $d('#dv-sl').innerHTML=SL.map(([g,rs])=>`<h4>${g}</h4>`+rs.map(([k,l,a,b,s,u])=>`<label class="ms"><span>${l}</span><input type="range" data-ds="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]}"><output>${d[k]}${u}</output></label>`).join('')).join('')
  +`<label class="mrow"><input type="checkbox" id="dv-gr" ${d.gr?'checked':''}>그라데이션 (색 1 → 색 2)</label>`;
 ps();pv()}
function col(){const tc=dd.tc?okHex(dd.tc):'';$d('#dv-col').innerHTML=[['c1','색 1 (선, 바탕)'],['c2','색 2 (보조, 그라데이션 끝)']].map(([k,n])=>`<label class="mc"><span>${n}</span><input type="color" data-dc="${k}" value="${okHex(dd[k])}" aria-label="${n}"><input type="text" data-dh="${k}" value="${okHex(dd[k])}" maxlength="7" spellcheck="false" aria-label="${n} 헥스 코드"></label>`).join('')
 +`<label class="mc"><span>글자색</span><input type="color" data-dc="tc" value="${tc||okHex(tcOf(dd))||'#222222'}" aria-label="글자색"><button data-tca ${tc?'':'aria-pressed="true"'}>자동</button></label>`}
function ps(){const a=Object.keys(ui.dvp||{});$d('#dv-ps').innerHTML=a.length?a.map(n=>`<li><button data-dp="${esc(n)}" aria-pressed="${ui.dvl===n}">${esc(n)}</button><button data-dpd="${esc(n)}" aria-label="${esc(n)} 지우기" title="지우기">${icon('trash-2')}</button></li>`).join(''):'<li><small>저장한 스타일이 없습니다</small></li>'}
function pv(){const p=$d('#dv-pv');p.className='bk '+document.getElementById('stage').className.replace(/\bbk\b/,'')+(mode==='roll'?' rdv'+(tcOf(dd)?' rvon':''):'');
 if(mode==='roll'){p.setAttribute('style',dvVars(dd,'rv'));p.innerHTML=`<div class="flow pvf"><p class="n">문을 밀자 오래된 경첩이 비명을 질렀다.</p><p class="r"><b class="nm">한도윤</b>CC&lt;=70 【관찰 및 탐색】<br>(1D100&lt;=70) <span class="ok">＞ 42 ＞ 성공</span></p><p class="r"><b class="nm">서이안</b>CC&lt;=55 【듣기】<br>(1D100&lt;=55) <span class="ng">＞ 88 ＞ 실패</span></p></div>`;
  const sv=D.rdv;D.rdv=dd;p.querySelectorAll('.r').forEach(paint);D.rdv=sv}
 else{p.removeAttribute('style');const f=document.createElement('div');f.className='flow pvf';f.innerHTML='<p class="n">앞 문단의 마지막 줄입니다.</p>';const e=dvEl(dd);f.append(e);f.insertAdjacentHTML('beforeend','<p class="n">다음 문단이 이어집니다.</p>');p.replaceChildren(f);paint(e)}}
function palDv(c){const s=[...c].sort((a,b)=>satOf(b)-satOf(a));Object.assign(dd,{c1:s[0],c2:s[1]||s[0],tc:''});}
{const dl=document.getElementById('d-dv');
 dl.addEventListener('input',e=>{const t=e.target,x=t.dataset;
  if(x.dc){dd[x.dc]=t.value;const h=dl.querySelector(`[data-dh="${x.dc}"]`);if(h)h.value=t.value;if(x.dc==='tc')dl.querySelector('[data-tca]')?.removeAttribute('aria-pressed')}
  else if(x.dh){if(!/^#[0-9a-f]{6}$/i.test(t.value))return;dd[x.dh]=t.value.toLowerCase();dl.querySelector(`[data-dc="${x.dh}"]`).value=dd[x.dh]}
  else if(x.ds){dd[x.ds]=+t.value;t.nextElementSibling.textContent=t.value+SL.flatMap(g=>g[1]).find(m=>m[0]===x.ds)[5]}
  else if(t.id==='dv-n')dd.n=t.value;else if(t.id==='dv-t')dd.t=t.value;else if(t.id==='dv-s')dd.s=t.value;else if(t.id==='dv-b')dd.b=t.value;else if(t.id==='dv-ol')dd.ol=t.value;else if(t.id==='dv-or')dd.or=t.value;
  else return;pv()});
 dl.addEventListener('change',e=>{const t=e.target;if(t.id==='dv-gr')dd.gr=t.checked?1:0;else if(t.id==='dv-q'){if(!t.value)return;dd.t=t.value;$d('#dv-t').value=t.value;t.value=''}else return;pv()});
 dl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
  if(x.fam){const k=Object.keys(DVS).find(s=>DVS[s].f===x.fam);Object.assign(dd,{st:k,...FC[x.fam],tc:''},SC[k]||{});dd.al=DVS[k].lay==='l'||DVS[k].lay==='bar'||DVS[k].lay==='co'?'l':'c';ui_()}
  else if(x.st){const pd={...FC[DVS[dd.st].f],...SC[dd.st]},same=dd.c1===pd.c1&&dd.c2===pd.c2,fw=DVS[x.st].f!==DVS[dd.st].f;dd.st=x.st;if(same||fw)Object.assign(dd,FC[DVS[x.st].f],SC[x.st]||{});dd.al=DVS[x.st].lay==='c'?'c':'l';ui_()}
  else if(x.orn!=null){[dd.ol,dd.or]=ORN[+x.orn];$d('#dv-ol').value=dd.ol;$d('#dv-or').value=dd.or;pv()}
  else if(x.al){dd.al=x.al;ui_()}
  else if(x.pal!=null){palDv(PALS[+x.pal][1]);col();pv()}
  else if(x.tca!=null){dd.tc='';col();pv()}
  else if(b.id==='dv-sv'){const n=$d('#dv-pn').value.trim();if(!n)return toast('저장할 이름을 적어 주세요');ui.dvp={...ui.dvp,[n]:dStyle(dd)};ui.dvl=n;$d('#dv-pn').value='';ps();saveSoon();toast(`'${n}' 스타일을 저장했습니다`)}
  else if(x.dp){const p=ui.dvp?.[x.dp];if(!p)return;Object.assign(dd,p);ui.dvl=x.dp;saveSoon();ui_()}
  else if(x.dpd){delete ui.dvp[x.dpd];if(ui.dvl===x.dpd)ui.dvl=null;saveSoon();ps()}
  else if(b.id==='dv-go')apply();
  else if(b.id==='dv-rm'){if(mode==='roll'){D.rdv=null;rollChanged();dl.close();toast('판정 꾸밈을 껐습니다');return}if(!ed)return;const f=flowOf(ed);ed.remove();sync(f);f._h=null;paginate();draw();toc();dl.close();toast('블록을 지웠습니다')}})}
function rollChanged(){relay();saveSoon();window.rdvUI?.()}
function apply(){const dl=document.getElementById('d-dv');
 if(mode==='roll'){D.rdv=dStyle(dd);rollChanged();dl.close();toast('판정 줄에 꾸밈을 씌웠습니다');return}
 const e=dvEl(dd);let f;
 if(ed&&ed.isConnected){f=flowOf(ed);ed.replaceWith(e)}else{f=lastR&&flowOf(lastR.startContainer);const b=f&&blockOf(lastR.startContainer);if(!f){const p=cur().map(g=>pages[g]).find(p=>p?.id&&p.id[0]!=='_');if(!p)return toast('본문이 있는 쪽을 먼저 열어 주세요');f=flows.get(p.id)}if(b)b.after(e);else f.append(e)}
 sync(f);f._h=null;paginate();draw();toc();dl.close();toast(ed?'블록을 고쳤습니다':'블록을 넣었습니다. 누르면 다시 고칠 수 있습니다')}
document.getElementById('in').addEventListener('click',e=>{const m=e.target.closest('.dvd');if(m){hidePops();dvOpen(m)}});
document.getElementById('b-dv').onclick=()=>dvOpen();
/* 조판 패널의 '판정 꾸미기' */
window.rdvUI=()=>{const e=document.getElementById('rdvp');if(!e)return;const a=Object.keys(ui.dvp||{});
 e.innerHTML=`<p class="hint">로그의 주사위 판정 줄에 타이틀바·구분선 꾸밈을 똑같이 씌웁니다.</p><div class="ct w"><label for="rdv-s">꾸밈</label><select id="rdv-s"><option value="">없음</option>${a.map(n=>`<option value="p:${esc(n)}">${esc(n)}</option>`).join('')}${D.rdv?`<option value="cur" selected>지금 쓰는 꾸밈 (${esc(DVS[D.rdv.st]?.lb||'')})</option>`:''}</select></div><div class="rowx"><button id="rdv-e" class="line">${icon('sparkles')}꾸밈 고치기</button></div>`};
document.getElementById('ctl').addEventListener('change',e=>{if(e.target.id!=='rdv-s')return;e.stopPropagation();const v=e.target.value;if(!v)D.rdv=null;else if(v.startsWith('p:')){const p=ui.dvp?.[v.slice(2)];if(p)D.rdv={...dStyle({...D0(),...p})}}rollChanged()},true);
document.getElementById('ctl').addEventListener('click',e=>{if(e.target.closest('#rdv-e'))dvOpen(null,'roll')});
}
