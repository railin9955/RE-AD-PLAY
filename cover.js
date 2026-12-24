'use strict';
/* 표지 편집: 뒤표지 + 책등 + 앞표지(+날개)를 한 장으로 다룬다. 요소 좌표는 각 면 안에서의 비율(가운데 기준). */
const CBASE={v:1,bg:'#532f48',last:null,dimc:'#1d1626',dimm:'g',spa:false,sw:8,th:.1,flap:false,fw:80,items:[]};
const FXN={bl:'normal',op:1,br:1,ct:1,sa:1,gm:0,g1:'#1d1626',g2:'#f6e7d7'};
const LFX=[['bl','섞는 방식','s',[['normal','보통'],['multiply','곱하기'],['screen','스크린'],['overlay','오버레이'],['soft-light','소프트 라이트'],['darken','어둡게'],['lighten','밝게']]],['op','그림 불투명도',0,1,.01,''],['br','밝기',.3,2,.01,'배'],['ct','대비',.3,2,.01,'배'],['sa','채도',0,2,.01,'배'],['gm','그라데이션 맵',0,1,.01,''],['g1','맵 어두운 색','p'],['g2','맵 밝은 색','p']];
const fxL=l=>({...FXN,...l}),hasFx=l=>{l=fxL(l);return l.br!==1||l.ct!==1||l.sa!==1||l.gm>0},fxKey=l=>{l=fxL(l);return[l.a,l.br,l.ct,l.sa,l.gm,l.g1,l.g2].join('|')};
// 밝기, 대비, 채도, 그라데이션 맵을 픽셀에 굽는다 (화면과 PDF가 같은 식을 쓴다)
function fxPix(d,l){l=fxL(l);const T=new Uint8ClampedArray(256);for(let i=0;i<256;i++)T[i]=((i/255*l.br-.5)*l.ct+.5)*255;const[a1,b1,c1]=rgb(l.g1),[a2,b2,c2]=rgb(l.g2),sa=l.sa,gm=l.gm;
 for(let i=0;i<d.length;i+=4){let r=T[d[i]],g=T[d[i+1]],b=T[d[i+2]];if(sa!==1){const y=.2126*r+.7152*g+.0722*b;r=y+(r-y)*sa;g=y+(g-y)*sa;b=y+(b-y)*sa}
  if(gm){const y=Math.max(0,Math.min(1,(.2126*r+.7152*g+.0722*b)/255));r+=(a1+(a2-a1)*y-r)*gm;g+=(b1+(b2-b1)*y-g)*gm;b+=(c1+(c2-c1)*y-b)*gm}d[i]=r;d[i+1]=g;d[i+2]=b}}
function fxCanvas(im,l,max){const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const id=x.getImageData(0,0,w,h);fxPix(id.data,l);x.putImageData(id,0,0);return cv}
const FXI={},FXU=new Map();
function lsrc(l){if(!hasFx(l))return url(l.a);const k=fxKey(l);let u=FXU.get(k);if(u)return u;let im=FXI[l.a];if(!im){im=FXI[l.a]=new Image();im.onload=()=>{if(isCov())drawCover()};im.src=url(l.a)}if(!im.complete||!im.naturalWidth)return url(l.a);
 u=fxCanvas(im,l,1600).toDataURL(D.assets[l.a]?.b.type==='image/png'?'image/png':'image/jpeg',.9);FXU.set(k,u);if(FXU.size>12)FXU.delete(FXU.keys().next().value);return u}
const lmix=l=>{l=fxL(l);return`mix-blend-mode:${l.bl};opacity:${l.op}`};
const LAY={all:'표지 전체',bf:'뒷날개',b:'뒤표지',s:'책등',f:'앞표지',ff:'앞날개'},LK=Object.keys(LAY),lay0=()=>({a:null,fx:50,fy:50,zm:1,dim:0,...FXN});
const LC=[['zm','그림 확대',1,4,.01,'배'],['fx','그림 좌우',0,100,1,'%'],['fy','그림 상하',0,100,1,'%'],['dim','덮는 색 진하기',0,1,.01,''],...LFX];
const firstA=c=>LK.map(k=>c?.L?.[k]?.a).find(Boolean);
// 예전 형식(그림 한 장)을 면별 그림으로 옮긴다
function mig(c){if(!c||c.L)return c;const L={};if(c.img)L[c.area==='f'?'f':'all']={a:c.img,fx:c.fx??50,fy:c.fy??50,zm:c.zm??1,dim:c.dim??0};const{img,area,fx,fy,zm,dim,...r}=c;return{...r,L}}
const CG=[['배경',[['bg','바탕색','p'],['dimc','덮는 색','p'],['dimm','덮는 방식','s',[['g','아래로 갈수록 진하게'],['a','고르게']]]]],
['책등과 날개',[['spa','쪽수로 책등 계산','b'],['th','종이 한 장 두께',.05,.25,.005,'mm'],['sw','책등 직접 입력',1,60,.5,'mm'],['flap','날개 넣기','b'],['fw','날개 너비',40,120,1,'mm']]]];
const POS=[['x','가로 위치',0,1,.005,''],['y','세로 위치',0,1,.005,'']],OP=['op','불투명도',0,1,.01,''];
const CI={t:[['font','글꼴','s',fontOpt],['size','크기',5,120,.5,'pt'],['color','색','p'],['bold','굵게','b'],['al','맞춤','s',[['left','왼쪽'],['center','가운데'],['right','오른쪽']]],['dir','글 방향','s',[['h','가로'],['v','세로쓰기'],['r','오른쪽으로 눕히기']]],['w','글상자 너비',.1,1,.01,''],['lh','줄 간격',.8,2.6,.05,'배'],['ls','자간',-.1,1,.01,'em'],...POS,OP],i:[['w','너비',.05,1.5,.01,''],...POS,OP],b:[['color','색','p'],['w','너비',.01,1,.005,''],['h','높이',.002,1,.002,''],...POS,OP]};
const SIDES={bf:'뒷날개',b:'뒤표지',s:'책등',f:'앞표지',ff:'앞날개'};
let csel=null,ccmp=false;
const CV=()=>ccmp?D.cbase:D.cover,isCov=()=>ui.tab==='cov',cbk=()=>pages.length%2+pages.length;
const spineCalc=c=>+(cbk()/2*c.th).toFixed(1);
function geo(c=CV()){const[,w,h]=SIZES[D.S.size],s=c.spa?Math.max(1,spineCalc(c)):c.sw,fw=c.flap?c.fw:0,p={};let x=0;for(const[k,v]of[['bf',fw],['b',w],['s',s],['f',w],['ff',fw]]){if(v)p[k]={x,w:v};x+=v}return{h,tw:x,p}}
const T=(side,bind,x,y,size,o={})=>({id:uid(),k:'t',side,bind:bind&&bind.length<7&&['title','sub','author'].includes(bind)?bind:null,t:bind||'',x,y,size,w:.78,font:'GB',color:'#ffffff',bold:false,al:'left',dir:'h',lh:1.35,ls:0,op:1,...o});
const B=(side,x,y,w,h,color,op=1)=>({id:uid(),k:'b',side,x,y,w,h,color,op});
const BLURB='여기에 뒤표지 글을 쓰세요. 두 번 누르면 바로 고칠 수 있어요.';
const TPL={
'그림 가득':(c,a)=>Object.assign(c,{bg:'#2b2036',L:a?{all:{...lay0(),a,dim:.8}}:{},dimc:'#1d1626',dimm:'g',items:[T('f','title',.5,.76,29,{font:'SM',lh:1.3}),T('f','sub',.5,.855,9.5,{op:.85}),T('f','author',.5,.93,9.5),T('s','title',.5,.4,10.5,{font:'SM',dir:'r'}),T('s','author',.5,.88,7.5,{dir:'r'}),T('b',BLURB,.5,.72,10,{lh:1.8})]}),
'큰 활자':c=>Object.assign(c,{bg:'#b3331b',L:{},items:[T('f','title',.5,.3,44,{font:'BH',lh:1.15,w:.82}),B('f',.5,.6,.82,.003,'#ffffff'),T('f','sub',.5,.65,10.5,{w:.82}),T('f','author',.5,.92,10.5,{w:.82}),T('s','title',.5,.35,11,{font:'BH',dir:'r'}),T('s','author',.5,.88,7.5,{dir:'r'}),T('b',BLURB,.5,.2,10.5,{lh:1.8})]}),
'액자':(c,a)=>{const s=a&&D.assets[a];Object.assign(c,{bg:'#e6dcea',L:{},items:[a?{id:uid(),k:'i',side:'f',a,ar:s.w/s.h,x:.5,y:.5,w:.78,op:1}:B('f',.5,.5,.78,.33,'#6a3f5c'),T('f','title',.5,.2,22,{font:'NM',bold:true,color:'#2a1722',al:'center'}),T('f','sub',.5,.77,9.5,{color:'#5c4352',al:'center'}),T('f','author',.5,.91,9.5,{color:'#2a1722',al:'center'}),T('s','title',.5,.4,10,{font:'NM',bold:true,color:'#2a1722',dir:'r'}),T('b',BLURB,.5,.5,10,{color:'#2a1722',al:'center',lh:1.9,w:.66})]})},
'세로 제목':c=>Object.assign(c,{bg:'#fdfcfa',L:{},items:[B('f',.5,.9,1,.2,'#1f7a8c'),B('b',.5,.9,1,.2,'#1f7a8c'),B('s',.5,.9,1,.2,'#1f7a8c'),T('f','title',.8,.37,27,{font:'SM',color:'#1d1a1c',dir:'v',lh:1.12}),T('f','sub',.62,.27,9.5,{color:'#5c5358',dir:'v',lh:1.12}),T('f','author',.5,.9,11),T('s','title',.5,.36,10,{font:'SM',color:'#1d1a1c',dir:'v',lh:1.12}),T('b',BLURB,.5,.25,10,{color:'#1d1a1c',lh:1.8})]})};
function mkCover(n,from){const c={...CBASE,L:{}};if(from)for(const k of['spa','sw','th','flap','fw','last'])c[k]=from[k];c.last=from&&(firstA(from)||from.items.find(i=>i.k==='i')?.a||from.last)||null;TPL[n](c,c.last);return c}
function coverInit(){D.cover=mig(D.cover);D.cbase=mig(D.cbase);if(!D.cover){const a=Object.keys(D.assets).find(k=>D.assets[k].w>400)||null;D.cover=mkCover(a?'그림 가득':'큰 활자',{...CBASE,last:a});D.cover.spa=spineCalc(CBASE)>=5}D.cbase||=mkCover('큰 활자',D.cover);csel=null;ccmp=false}
const itemText=i=>i.bind?D[i.bind]||'':i.t;
function itemInner(i){if(i.k!=='t')return'';const t=itemText(i);if(i.dir!=='v')return esc(t);return`<span class="vt">`+t.split('\n').map(l=>`<span class="vc">${[...l].map(c=>c===' '?'<span class="vs"></span>':`<span class="vh" style="margin-bottom:${i.ls}em">${esc(c)}</span>`).join('')}</span>`).join('')+'</span>'}
function itemHtml(i,g){const p=g.p[i.side];if(!p)return'';let s=`left:${(p.x+i.x*p.w)*MM}px;top:${i.y*g.h*MM}px;opacity:${i.op};`;
 if(i.k==='b')s+=`width:${i.w*p.w*MM}px;height:${i.h*g.h*MM}px;background:${i.color};`;else if(i.k==='i')s+=`width:${i.w*p.w*MM}px;aspect-ratio:${i.ar};`;
 else s+=`font:${i.bold?700:400} ${i.size}pt/${i.lh} ${i.font},GB,JP;letter-spacing:${i.dir==='v'?0:i.ls}em;color:${i.color};text-align:${i.al};`+(i.dir==='h'&&i.side!=='s'?`width:${i.w*p.w*MM}px;white-space:pre-wrap;`:'white-space:pre;')+(i.dir==='r'?'rotate:90deg;':'');
 return`<div class="ci ${i.k}" data-i="${i.id}" style="${s}">${i.k==='i'?`<img src="${url(i.a)}" alt="" draggable="false">`:itemInner(i)}</div>`}
// 배경 그림의 위치: 도련 3mm까지 덮도록 채운다 (mm)
// 바깥 재단선에 닿은 면은 도련 3mm까지 덮는다
function bgRect(c,g,k){const l=c.L?.[k],a=l?.a&&D.assets[l.a];if(!a)return null;let r;if(k==='all')r={x:-3,y:-3,w:g.tw+6,h:g.h+6};else{const p=g.p[k];if(!p)return null;const ks=Object.keys(g.p),lb=k===ks[0]?3:0,rb=k===ks.at(-1)?3:0;r={x:p.x-lb,y:-3,w:p.w+lb+rb,h:g.h+6}}
 const s=Math.max(r.w/a.w,r.h/a.h)*l.zm,w=a.w*s,h=a.h*s;return{r,l,x:r.x+(r.w-w)*l.fx/100,y:r.y+(r.h-h)*l.fy/100,w,h,dpi:a.w/(w/25.4)}}
const curL=()=>{const g=geo();return ui.cl&&(ui.cl==='all'||g.p[ui.cl])?ui.cl:'all'};
function coverHtml(c,g){const px=v=>v*MM+'px',box=r=>`left:${px(r.x)};top:${px(r.y)};width:${px(r.w)};height:${px(r.h)}`;let h='';
 for(const k of LK){const b=bgRect(c,g,k);if(!b)continue;h+=`<div class="cbg" style="${box(b.r)};${lmix(b.l)}"><img src="${lsrc(b.l)}" alt="" draggable="false" style="${box({x:b.x-b.r.x,y:b.y-b.r.y,w:b.w,h:b.h})}"></div>`;const[r,q,v]=rgb(c.dimc),z=a=>`rgba(${r},${q},${v},${a})`;if(b.l.dim)h+=`<div class="cbg" style="${box(b.r)};background:${c.dimm==='g'?`linear-gradient(${z(0)} 35%,${z(b.l.dim)} 90%)`:z(b.l.dim)}"></div>`}
 return h+c.items.map(i=>itemHtml(i,g)).join('')}
function drawCover(){const c=CV(),g=geo(c),v=ui.cv&&g.p[ui.cv]?g.p[ui.cv]:{x:0,w:g.tw},vp=$('#vp'),w=v.w*MM,h=g.h*MM,z=+ui.zoom||Math.min((vp.clientWidth-48)/w,(vp.clientHeight-72)/h,2.2);G.cz=z;
 const st=$('#cst');st.style.cssText=`width:${w}px;height:${h}px;transform:scale(${z});background:${c.bg}`;$('#sizer').style.cssText=`width:${w*z}px;height:${h*z}px;position:relative`;
 let gd='';for(const[k,p]of Object.entries(g.p)){if(p.x)gd+=`<i class="fold" style="left:${p.x*MM}px"></i>`;if(k!=='s')gd+=`<i class="safe" style="left:${(p.x+5)*MM}px;width:${(p.w-10)*MM}px"></i>`}
 const s=g.p.s;$('#cin').style.left=-v.x*MM+'px';$('#cin').style.width=g.tw*MM+'px';$('#cin').innerHTML=coverHtml(c,g)+`<i class="shade" style="left:${s.x*MM}px;width:${s.w*MM}px"></i>`+(ui.gd===false?'':gd);
 $('#clb').innerHTML=Object.entries(g.p).filter(([,p])=>p.x>=v.x&&p.x+p.w<=v.x+v.w+.01).map(([k,p])=>`<span style="left:${(p.x-v.x+p.w/2)*MM*z}px">${SIDES[k]}</span>`).join('');
 $$('#cvs button').forEach(b=>b.setAttribute('aria-pressed',(ui.cv||'')===b.dataset.v));$('#b-gd').setAttribute('aria-pressed',ui.gd!==false);$('#tag').hidden=!ccmp;
 markSel();
 const low=LK.map(k=>[k,bgRect(c,g,k)]).filter(([,b])=>b&&b.dpi<200),notes=[`펼친 표지 ${g.tw.toFixed(1)}×${g.h}mm. 지금 ${cbk()}쪽으로 계산한 책등은 약 ${spineCalc(c)}mm예요. 인쇄 전에 인쇄소 수치로 확인하세요.`];if(low.length)notes.push(`${low.map(([k])=>LAY[k]).join(', ')} 그림이 약 ${Math.round(Math.min(...low.map(x=>x[1].dpi)))}dpi라 인쇄하면 흐릴 수 있어요. 더 큰 그림을 쓰면 좋아요.`);$('#cnote').textContent=notes.join(' ')}
const cur1=()=>CV().items.find(i=>i.id===csel);
function markSel(){$$('#cin .ci').forEach(e=>e.classList.toggle('on',e.dataset.i===csel));$$('#cly li').forEach(e=>e.classList.toggle('cur',e.dataset.i===csel))}
const iname=i=>i.k==='t'?(itemText(i).replace(/\s+/g,' ').slice(0,16)||'(빈 글)'):i.k==='i'?'그림':'색 상자';
function covPanel(){const c=CV(),i=cur1(),g=geo(c),ck=curL(),l=c.L[ck],op=$$('#cctl details').map(d=>d.open);
 $('#cctl').innerHTML=`<details open><summary>${i?'선택한 '+(i.k==='t'?'글':iname(i)):'텍스트 입력'}</summary><div class="g">${i?(i.k==='t'?`<textarea id="ci-t" rows="3" aria-label="표지 글">${esc(itemText(i))}</textarea>${i.bind?'<p class="hint">책 정보와 이어져 있어서 고치면 속표지에도 반영돼요.</p>':''}`:'')+CI[i.k].filter(d=>!(d[0]==='w'&&i.k==='t'&&(i.dir!=='h'||i.side==='s'))).map(d=>ctlRow(d,i[d[0]],'ci-')).join('')+`<div class="rowx"><button data-a="up">${icon('chevron-up')}앞으로</button><button data-a="dn">${icon('chevron-down')}뒤로</button><button data-a="cp">${icon('plus')}복제</button><button data-a="rm">${icon('trash-2')}삭제</button></div>`:'<textarea id="cn-t" rows="2" placeholder="표지에 넣을 글을 적어 주세요" aria-label="표지에 넣을 글"></textarea><div class="rowx"><button class="line" data-a="addt">'+icon('type')+'글 넣기</button></div><p class="hint">넣은 글은 끌어서 옮기고, 누르면 내용과 모양을 고칠 수 있어요. 아래 목록에서 표지의 글과 그림을 고를 수도 있어요.</p>'}<ul id="cly">${[...c.items].reverse().map(x=>`<li data-i="${x.id}"><button>${icon(x.k==='t'?'type':x.k==='i'?'image':'square')}<span>${esc(iname(x))}</span><small>${SIDES[x.side]}</small></button></li>`).join('')}</ul></div></details>`+CG.map(([t,cs],n)=>`<details ${n?'':'open'}><summary>${t}</summary><div class="g">${n?'':`<div class="ct w"><label for="cl-k">그림 넣을 면</label><select id="cl-k">${LK.filter(k=>k==='all'||g.p[k]).map(k=>`<option value="${k}"${k===ck?' selected':''}>${LAY[k]}${c.L[k]?.a?' (그림 있음)':''}</option>`).join('')}</select></div><div class="rowx"><button class="line" data-a="pic">${icon('image')}${l?.a?'그림 바꾸기':'그림 넣기'}</button>${l?.a?'<button data-a="nopic">그림 빼기</button>':''}</div><div id="cth">${Object.keys(D.assets).filter(k=>D.assets[k].w>400).slice(0,8).map(k=>`<button data-as="${k}" aria-label="책에 있는 그림을 배경으로" style="background-image:url(${url(k)})"></button>`).join('')}</div>${l?.a?LC.map(d=>ctlRow(d,l[d[0]]??FXN[d[0]],'cl-')).join(''):''}<hr class="sep">`}${cs.map(d=>ctlRow(d,c[d[0]],'cc-')).join('')}</div></details>`).join('');
 if(op.length)$$('#cctl details').forEach((d,n)=>d.open=op[n]);covPre();markSel()}
const strip=c=>({...c,L:Object.fromEntries(Object.entries(c.L).map(([k,l])=>[k,{...l,a:null}])),last:null,items:c.items.filter(i=>i.k!=='i').map(i=>({...i}))});
function covPre(){$('#cps').innerHTML=Object.keys(TPL).map(n=>`<span><button data-p="${n}">${n}</button></span>`).join('')+Object.keys(ui.cpre||{}).map(n=>`<span><button data-p="${esc(n)}">${esc(n)}</button><button class="x" data-del="${esc(n)}" aria-label="${esc(n)} 표지 프리셋 삭제">${icon('x')}</button></span>`).join('')}
const covDone=(full=true)=>{drawCover();if(full)covPanel();pushSoon();saveSoon()};
const wake=()=>{if(ccmp){ccmp=false;drawCover()}};
function setText(i,t){if(i.bind){D[i.bind]=t;$('#ttl').value=D.title;const m=$('#m-'+i.bind);if(m)m.value=t;paginate()}else i.t=t}
function addItem(i){wake();push();D.cover.items.push(i);csel=i.id;covDone()}
const newSide=()=>ui.cv||'f';
/* 패널 */
$('#cctl').addEventListener('input',e=>{const t=e.target;if(t.id==='cl-k'){ui.cl=t.value;covPanel();return}const nc=ccmp;if(nc){ccmp=false}const i=cur1();if(t.id==='ci-t'){if(!i)return;setText(i,t.value);return covDone(false)}
 const k=t.dataset.k;if(!k)return;const pre=t.id.slice(0,3),o=pre==='ci-'?i:pre==='cl-'?D.cover.L[curL()]:D.cover;if(!o)return;let v=t.type==='checkbox'?t.checked:t.type==='range'||t.type==='number'?+t.value:t.value;if(t.type==='number'){if(t.value===''||!isFinite(v))return;v=Math.max(+t.min,Math.min(+t.max,v))}
 o[k]=v;const r=$(`#${pre}${k}`),n=$(`#${pre}${k}-n`);if(n){if(t!==r)r.value=v;if(t!==n)n.value=num(v,+n.step)}
 covDone(nc||t.tagName==='SELECT'||k==='flap');if(k==='sw'&&D.cover.spa){D.cover.spa=false;const x=$('#cc-spa');if(x)x.checked=false;drawCover()}});
$('#cctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const li=b.closest('#cly li');if(li){csel=li.dataset.i;covPanel();return}
 if(b.dataset.pk){const o=b.id.startsWith('ci-')?'i':b.id.startsWith('cl-')?'l':'c',k=b.dataset.pk;return pickColor(v=>{wake();const x=o==='i'?cur1():o==='l'?D.cover.L[curL()]:D.cover;if(!x||!v)return;push();x[k]=v;covDone()},b)}
 if(b.dataset.as)return setLayer(b.dataset.as);
 const a=b.dataset.a;if(!a||a==='addt')return;if(a==='pic'){cimg='bg';return $('#cimgf').click()}wake();push();if(a==='nopic'){delete D.cover.L[curL()];return covDone()}
 const L=D.cover.items,n=L.findIndex(i=>i.id===csel);if(n<0)return;if(a==='rm'){L.splice(n,1);csel=null}if(a==='cp'){const x={...L[n],id:uid(),y:Math.min(1,L[n].y+.05)};L.push(x);csel=x.id}
 if(a==='up'&&n<L.length-1)[L[n],L[n+1]]=[L[n+1],L[n]];if(a==='dn'&&n)[L[n],L[n-1]]=[L[n-1],L[n]];covDone()});
$('#cps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del){delete ui.cpre[b.dataset.del];covPre();return saveSoon()}push();ccmp=false;csel=null;const n=b.dataset.p,o=D.cover;
 if(TPL[n])D.cover=mkCover(n,o);else{const s=structuredClone(ui.cpre[n]),P=s.pic===true?[s.area==='f'?'f':'all']:Array.isArray(s.pic)?s.pic:[],x=mig({...s,img:null}),L=x.L||{};
  for(const k of P){const a=o.L?.[k]?.a||firstA(o)||o.last;if(a)L[k]={...lay0(),...(s.L?.[k]||{fx:s.fx??50,fy:s.fy??50,zm:s.zm??1,dim:s.dim??0}),a}}for(const k in L)if(!L[k].a)delete L[k];const{pic,...r}=x;D.cover={...CBASE,...r,L,last:firstA(o)||o.last}}covDone();push()});
$('#b-cps').onclick=()=>{const n=$('#cpn').value.trim();if(!n)return toast('프리셋 이름을 먼저 적어 주세요');if(TPL[n])return toast('기본 템플릿과 다른 이름을 써 주세요');(ui.cpre||={})[n]={...strip(D.cover),pic:LK.filter(k=>D.cover.L[k]?.a)};$('#cpn').value='';covPre();save();toast(`'${n}' 표지 프리셋을 저장했어요`)};
const cset=v=>{ccmp=v;csel=null;drawCover();covPanel()};
/* 도구 줄 */
let cimg='item';const addText=t=>addItem(T(newSide(),null,.5,.5,newSide()==='s'?9:14,{t:t||'새 글',color:lum(rgb(D.cover.bg))>.35?'#1d1a1c':'#ffffff',dir:newSide()==='s'?'r':'h'}));
$('#cctl').addEventListener('click',e=>{if(e.target.closest('[data-a=addt]')){const t=$('#cn-t').value.trim();if(!t){$('#cn-t').focus();return toast('넣을 글을 먼저 적어 주세요')}addText(t)}});
on('ct',()=>addItem(T(newSide(),null,.5,.5,newSide()==='s'?9:14,{t:'새 글',color:lum(rgb(D.cover.bg))>.35?'#1d1a1c':'#ffffff',dir:newSide()==='s'?'r':'h'})));
on('cb',()=>addItem(B(newSide(),.5,.5,.5,.1,'#c0341d')));on('ci',()=>{cimg='item';$('#cimgf').click()});on('cbg',()=>{cimg='bg';$('#cimgf').click()});
on('gd',()=>{ui.gd=ui.gd===false;drawCover();saveSoon()});$('#cvs').onclick=e=>{const b=e.target.closest('button');if(b){ui.cv=b.dataset.v;ui.cl=b.dataset.v||'all';drawCover();covPanel()}};
function setLayer(id){wake();push();const k=curL(),L=D.cover.L;L[k]={...lay0(),dim:k==='all'?.35:0,...L[k],a:id};D.cover.last=id;covDone()}
async function coverImage(f,mode){try{const a=await shrink(f,4000),id='a'+uid();D.assets[id]=a;if(mode==='bg')setLayer(id);else addItem({id:uid(),k:'i',side:newSide(),a:id,ar:a.w/a.h,x:.5,y:.5,w:.5,op:1})}catch(e){toast('이 이미지는 열 수 없어요. PNG나 JPG로 다시 시도해 주세요')}}
$('#cimgf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)coverImage(f,cimg)};
/* 끌어서 옮기기, 두 번 눌러 고치기 */
let cd=null;
$('#cst').addEventListener('pointerdown',e=>{const el=e.target.closest('.ci');if(el?.isContentEditable)return;if(document.activeElement?.closest?.('.ci'))document.activeElement.blur();if(!el){if(csel){csel=null;covPanel()}return}
 wake();const i=D.cover.items.find(x=>x.id===el.dataset.i);if(!i)return;e.preventDefault();if(csel!==i.id){csel=i.id;covPanel()}const p=geo().p[i.side];push();cd={i,x:e.clientX,y:e.clientY,ax:p.x+i.x*p.w,ay:i.y,mv:false};$('#cst').setPointerCapture(e.pointerId)});
$('#cst').addEventListener('pointermove',e=>{if(!cd)return;const g=geo(),k=MM*G.cz,dx=(e.clientX-cd.x)/k,dy=(e.clientY-cd.y)/k;if(!cd.mv&&Math.hypot(dx,dy)<.8)return;cd.mv=true;const x=Math.max(0,Math.min(g.tw-.01,cd.ax+dx));let s=cd.i.side;for(const[n,p]of Object.entries(g.p))if(x>=p.x&&x<p.x+p.w)s=n;const p=g.p[s];if(s!==cd.i.side&&cd.i.k!=='t'){cd.i.w=Math.min(1.5,cd.i.w*g.p[cd.i.side].w/p.w)}cd.i.side=s;cd.i.x=(x-p.x)/p.w;if(Math.abs(x-p.x-p.w/2)<1.5)cd.i.x=.5;cd.i.y=Math.max(0,Math.min(1,cd.ay+dy/g.h));drawCover();
 if(cd.i.x===.5)$('#cin').insertAdjacentHTML('beforeend',`<i class="mid" style="left:${(p.x+p.w/2)*MM}px"></i>`)});
const cend=()=>{if(!cd)return;const m=cd.mv;cd=null;if(m)covDone()};$('#cst').addEventListener('pointerup',cend);$('#cst').addEventListener('pointercancel',cend);
$('#cst').addEventListener('dblclick',e=>{const g=geo(),i=cur1(),el=$(`#cin .ci[data-i="${csel}"]`);if(!i||i.k!=='t'||!el)return;if(i.dir==='v'){$('#ci-t')?.focus();return}el.contentEditable='plaintext-only';if(!el.isContentEditable)el.contentEditable='true';el.focus();getSelection().selectAllChildren(el);
 el.oninput=()=>{setText(i,el.innerText.replace(/\n$/,''));const t=$('#ci-t');if(t)t.value=itemText(i);saveSoon()};el.onblur=()=>{el.oninput=el.onblur=null;covDone()}});
addEventListener('keydown',e=>{if(!isCov()||$('dialog[open]'))return;const inF=e.target.matches?.('input,select,textarea,[role=tab]')||e.target.isContentEditable;if(inF){if(e.key==='Escape'&&e.target.isContentEditable)e.target.blur();if(e.target.matches?.('textarea')||e.target.isContentEditable)if(!((e.ctrlKey||e.metaKey)&&e.key==='s'))e.stopImmediatePropagation();return}
 if(/^Page/.test(e.key)){e.preventDefault();return e.stopImmediatePropagation()}const m=e.key.match(/^Arrow(\w+)/),i=!ccmp&&cur1();if(m)e.stopImmediatePropagation();if(!i)return;
 if(m){e.preventDefault();const g=geo(),q=e.shiftKey?5:.5,d={Left:[-q,0],Right:[q,0],Up:[0,-q],Down:[0,q]}[m[1]];i.x=Math.max(0,Math.min(1,i.x+d[0]/g.p[i.side].w));i.y=Math.max(0,Math.min(1,i.y+d[1]/g.h));covDone()}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();push();D.cover.items=D.cover.items.filter(x=>x!==i);csel=null;covDone()}
 if(e.key==='Escape'){csel=null;covPanel()}},true);
/* 백업에서 읽은 표지를 허용된 값만 남겨 다시 만든다 */
function okCover(j,assets){if(!j||!Array.isArray(j.items))return null;const pickv=(defs,src,dst)=>{for(const[k,,a,b,,]of defs){const v=src[k];if(a==='p'){if(/^#[0-9a-f]{6}$/i.test(v))dst[k]=v}else if(a==='b')dst[k]=!!v;else if(a==='s'){if(b.some(o=>o[0]===v))dst[k]=v}else if(isFinite(v)&&v!==null)dst[k]=Math.max(a,Math.min(b,+v))}return dst};
 const c=pickv(CG.flatMap(g=>g[1]),j,{...CBASE,L:{},items:[]});c.last=assets[j.last]?j.last:null;const src=j.L&&typeof j.L==='object'?j.L:mig({...j,L:undefined}).L;for(const k of LK){const l=src?.[k];if(l&&assets[l.a])c.L[k]=pickv(LC,l,{...lay0(),a:l.a})}
 for(const i of j.items.slice(0,200)){if(!CI[i.k]||!SIDES[i.side]||i.k==='i'&&!assets[i.a])continue;const d=i.k==='t'?T(i.side,null,.5,.5,12):i.k==='b'?B(i.side,.5,.5,.5,.1,'#000000'):{id:uid(),k:'i',side:i.side,a:i.a,ar:assets[i.a].w/assets[i.a].h,x:.5,y:.5,w:.5,op:1};if(i.k==='t'){d.t=String(i.t??'');d.bind=['title','sub','author'].includes(i.bind)?i.bind:null}c.items.push(pickv(CI[i.k],i,d))}return c}
