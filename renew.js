/* 리뉴얼 시안의 동작. 기존 함수(draw, presets)를 감싸서 눈금자, 책배 막대, 작은 판면 그림을 더한다. */
'use strict';
{
const root=document.documentElement,el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p?.append(e);return e};

/* 화면 색: 기본은 tokens.css의 '배색 · 풀잎'. 전에 기본이던 무채색 작업대는 '교정지', 그 전 색은 '자두'로 남긴다 */
const PROOF={light:{red:'#c4301a',desk:'#bcc4c6',pan:'#ffffff',tx:'#1b2224',mut:'#566266',ln:'#d5dbdc',acc:'#2f7fa8'},
 dark:{red:'#ff7d62',desk:'#15191b',pan:'#22282a',tx:'#e8edee',mut:'#a3afb3',ln:'#3a4346',acc:'#7cc0e4'}};
UIK.push(['acc','보조 강조색']);
const css=getComputedStyle(root),pal=()=>Object.fromEntries(['light','dark'].map(m=>[m,Object.fromEntries(UIK.map(([k])=>[k,css.getPropertyValue(`--c-${k}-${m}`).trim()]))]));
let NEW=pal();const OLD=structuredClone(UID);OLD.light.acc=NEW.light.acc;OLD.dark.acc=NEW.dark.acc;
/* 화면 테마: 교정지(기본), 활판 공방, 고요한 원고. 테마마다 기본 색이 tokens.css에 있고, 고른 뒤 '화면 색'에서 색을 바꿀 수 있다 */
const SKINS=[['proof','교정지'],['press','활판 공방'],['quiet','고요한 원고']];
window.setSkin=(s,reset)=>{if(!SKINS.some(x=>x[0]===s))s='proof';s==='proof'?delete root.dataset.skin:root.dataset.skin=s;NEW=pal();
 if(root.dataset.renew){Object.assign(UID.light,NEW.light);Object.assign(UID.dark,NEW.dark);names(true)}
 if(reset&&ui){ui.skin=s;delete ui.uc;saveSoon()}ucApply();skinUI();if(ui?.tab==='uic')ucPanel();if(D)requestAnimationFrame(()=>draw())};
function skinUI(){const h=$('#uic');if(!h)return;let w=$('#skins');if(!w){h.insertAdjacentHTML('afterbegin','<h3 class="lh">화면 테마</h3><div id="skins" role="radiogroup" aria-label="화면 테마"></div>');w=$('#skins');
  w.onclick=e=>{const b=e.target.closest('button');if(b)setSkin(b.dataset.skin,true)}}
 const cur=root.dataset.skin||'proof';w.innerHTML=SKINS.map(([k,l])=>`<button type="button" role="radio" data-skin="${k}" aria-checked="${k===cur}">${l}</button>`).join('')}
const rest={...UIP},LEAF='배색 · 풀잎';delete rest['자두 (기본)'];
function names(on){for(const k in UIP)delete UIP[k];const cur=root.dataset.skin,sk=cur?SKINS.find(x=>x[0]===cur)[1]:LEAF;Object.assign(UIP,on?{[sk+' (기본)']:{light:{},dark:{}},'교정지':PROOF,'자두':OLD}:{'자두 (기본)':{light:{},dark:{}}},rest);if(on&&!cur)delete UIP[LEAF]}

/* 책배 막대 */
const edge=el('div');edge.id='edge';const chs=el('div','',edge);chs.id='chs';chs.setAttribute('role','group');chs.setAttribute('aria-label','장으로 이동');
const blk=el('div','',edge);blk.id='blk';const rng=$('#rng');
/* 장 확대: 쪽이 빽빽한 긴 책에서 장 이름을 누르면, 막대 가운데(기본 50%)에 그 장을 크게 펼치고
   양옆(각 25%)에는 앞뒤의 나머지 쪽을 줄여서 둔다. RN 값은 시안 조정 패널이 바꾼다. */
window.RN={zoomOn:true,zoomW:.5};
let Z=null,dense=false,drag=false,N=1,st=[];
const end=i=>i+1<st.length?st[i+1]:N;
/* 막대 위치 p(0~1)와 쪽 위치 k(0~N, 연속값)를 잇는 구간들 [p0,p1,k0,k1]. 앞이나 뒤에 쪽이 없으면 그 몫은 가운데가 가져간다 */
/* 확대한 모습(full)과 같은 장을 확대하기 전 모습(lin)을 늘 세 구간으로 둔다. 두 모습 사이를 옮겨 가며 움직인다 */
function lin(z){if(z==null||!st[z]&&st[z]!==0)return[[0,1,0,N],[1,1,N,N],[1,1,N,N]];const a=st[z],b=end(z);return[[0,a/N,0,a],[a/N,b/N,a,b],[b/N,1,b,N]]}
/* 고른 장은 늘 막대 한가운데에, 막대의 RN.zoomW(기본 절반) 이상을 차지한다. 원래 그보다 길면 원래 비율 그대로.
   첫 장이면 왼쪽, 마지막 장이면 오른쪽 몫이 비어서 책의 처음이나 끝을 뜻한다 */
function full(z){if(z==null)return lin(null);const a=st[z],b=end(z),mid=Math.min(1,Math.max(RN.zoomW,(b-a)/N)),side=(1-mid)/2;return[[0,side,0,a],[side,1-side,a,b],[1-side,1,b,N]]}
const segs=()=>full(Z).filter(x=>x[1]>x[0]);
/* 막대에서 쪽이 없는 곳(첫 장 앞, 마지막 장 뒤)을 누르면 가장 가까운 쪽으로 */
const pos=k=>{for(const[p0,p1,k0,k1]of segs())if(k<=k1)return p0+(p1-p0)*(k1>k0?(k-k0)/(k1-k0):0);return 1};
const inv=p=>{for(const[p0,p1,k0,k1]of segs())if(p<=p1)return Math.min(N-1,Math.max(0,Math.floor(k0+(k1-k0)*(p1>p0?(p-p0)/(p1-p0):0))));return N-1};
const zoom=i=>{Z=i;chs._k='';draw()};
chs.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.z==='out')return zoom(null);
 if(b.dataset.z){const i=+b.dataset.z;Z=i;chs._k='';return goto(D.ch[i].g)}
 const i=+b.dataset.i;if(dense&&RN.zoomOn&&Z!==i){Z=i;chs._k=''}goto(+b.dataset.g)};
/* 확대 중에는 막대 값(0~1000)을 쪽으로 바꿔서 넘긴다. 키보드는 한 번에 한 쪽씩 */
rng.addEventListener('input',e=>{if(Z==null)return;e.stopImmediatePropagation();const k=inv(+rng.value/1000);if(k!==ui.k){ui.k=k;hidePops();draw()}else rng.value=Math.round(pos(ui.k+.5)*1000)},true);
rng.addEventListener('keydown',e=>{if(Z==null)return;const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:-10,PageDown:10}[e.key];
 if(e.key==='Escape'){e.preventDefault();return zoom(null)}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();ui.k=e.key==='Home'?0:N-1;draw();return}
 if(d){e.preventDefault();e.stopPropagation();ui.k=Math.max(0,Math.min(N-1,ui.k+d));draw()}});
rng.addEventListener('pointerdown',()=>{drag=true;addEventListener('pointerup',()=>{drag=false;draw()},{once:true})});

/* 작업대: 책장 두께와 눈금자 */
const sz=$('#sizer'),sl=el('div','stack l'),sr=el('div','stack r'),rx=el('div','ruler x'),ry=el('div','ruler y');
for(const e of[sl,sr,rx,ry])e.setAttribute('aria-hidden','true');
function ruler(e,mm,z){const px=z*MM,step=[10,20,50,100].find(s=>s*px>=38)||100;e.style.setProperty('--u',step*px+'px');
 let h='';for(let i=0;i<=mm+.01;i+=step)h+=`<b style="${e===rx?'left':'top'}:${i*px}px">${i}</b>`;e.innerHTML=h}

function after(){
 if(!root.dataset.renew||!D)return;if((ui.skin||'proof')!==(root.dataset.skin||'proof')){setSkin(ui.skin);return}const cv=isCov();edge.hidden=cv;sl.hidden=sr.hidden=cv;
 if(cv){const g=geo(CV()),v=ui.cv&&g.p[ui.cv]?g.p[ui.cv]:{w:g.tw};ruler(rx,v.w,G.cz);ruler(ry,g.h,G.cz);return}
 /* 장 표시: 장마다 하나 */
 function mk0(){const mk=blk._m||=[];while(mk.length<st.length)mk.push(el('i','',blk));while(mk.length>st.length)mk.pop().remove()}
 N=+rng.max+1;const n=narrow(),one=n?1:2,at=N>1?ui.k/(N-1):0;
 ruler(rx,G.w*one,G.z);ruler(ry,G.h,G.z);
 /* 책장 두께는 양쪽 같게 고정: 장을 옮길 때 두께가 바뀌면 책 전체가 옆으로 움직이는 듯 보여 눈이 피로하다 (린 12-26) */
 sl.style.setProperty('--f',.6);sr.style.setProperty('--f',.6);
 /* 맞쪽 보기에서 한쪽이 비면(첫 쪽, 마지막 쪽) 빈 쪽 옆에는 책장을 그리지 않는다 */
 sl.hidden=!n&&!pages[ui.k*2-1];sr.hidden=!n&&!pages[ui.k*2];
 const s=$('#in').style;s.setProperty('--gt',G.mt+'px');s.setProperty('--gb',G.H-G.mt-G.th+'px');s.setProperty('--gi',G.mi+'px');s.setProperty('--go',G.mo+'px');
 N=+rng.max+1;const w=blk.clientWidth||600;st=D.ch.map(c=>kOf(c.g));let cur=-1;st.forEach((k,i)=>{if(k<=ui.k)cur=i});
 const name=i=>M.get(D.ch[i].id).heads.find(h=>h.l===1)?.t||`${i+1}번째 장`;
 /* 장 하나라도 이름이 들어갈 자리(52px)가 없으면 빽빽한 책으로 본다 */
 dense=st.some((k,i)=>(end(i)-k)/N*w<52);
 if(!dense||!RN.zoomOn||Z>=st.length)Z=null;
 /* 확대 중에 버튼이나 키보드로 다른 장에 가면 확대도 따라간다 (막대를 끄는 중에는 그대로) */
 if(Z!=null&&!drag&&cur>=0&&cur!==Z)Z=cur;
 const zm=Z!=null;edge.classList.toggle('zoom',zm);
 if(zm){rng.max=1000;rng.value=Math.round(pos(ui.k+.5)*1000);edge.style.setProperty('--n',1000)}else edge.style.setProperty('--n',N);
 rng.setAttribute('aria-valuetext',`${$('#pgn').value}쪽${cur>=0?', '+name(cur):''}${zm?`, ${name(Z)} 확대 중`:''}`);
 /* 책장 줄무늬: 구간마다 따로 그린다 */
 const sg=segs(),r=blk._r||=[];
 while(r.length<3)r.push(el('b','zr',blk));
 const put=G3=>r.forEach((e,j)=>{const g=G3[j],pw=(g[1]-g[0])*w,n=g[3]-g[2];e.style.left=g[0]*100+'%';e.style.width=(g[1]-g[0])*100+'%';e.style.setProperty('--cell',Math.max(3,n?pw/n:3)+'px');e.classList.toggle('mid',j===1&&zm);e.classList.toggle('empty',zm&&n===0&&g[1]>g[0])});
 if(blk._lz>=st.length)blk._lz=null;
 /* 확대를 켤 때: 먼저 확대 전 모습으로 맞춘 뒤(움직임 없이) 확대한 모습으로 옮긴다 */
 /* 확대 움직임은 Web Animations로 직접 돌린다(CSS 전환이 끊기는 환경이 있어서): 바뀌기 전 자리를 적어 두고, 바뀐 뒤 그 자리에서 새 자리로 움직인다 */
 const zc=(blk._z??null)!==(Z??null);
 if(zm&&blk._z==null){put(lin(Z));mk0()}
 const was=zc?[...r,...(blk._m||[]),blk._f].filter(Boolean).map(e=>[e,e.getBoundingClientRect()]):[];
 if(zm)blk._lz=Z;blk._z=Z;
 put(zm?full(Z):lin(blk._lz));
 /* 장 표시는 장마다 하나씩 두고 위치만 바꿔서, 확대할 때 미끄러지듯 움직인다 */
 mk0();blk._m.forEach((e,i)=>{e.style.left=pos(st[i])*100+'%';e.classList.toggle('cur',i===cur)});
 /* 슬라이더의 채운 부분: 지금 쪽까지 */
 (blk._f||=el('u','fill',blk)).style.width=pos(ui.k+.5)*100+'%';
 if(was.length){const v=parseFloat(getComputedStyle(root).getPropertyValue('--dur-zoom')),d=isNaN(v)?320:v;
  /* left/width 대신 transform으로 움직인다: 책을 다시 그리느라 화면이 바쁠 때도 움직임이 건너뛰지 않는다 */
  if(d)for(const[e,o]of was){const n=e.getBoundingClientRect(),sc=e.tagName!=='I'&&n.width>.5,sx=sc?o.width/n.width:1,dx=o.left-n.left;
   if(Math.abs(dx)<.5&&Math.abs(sx-1)<.01)continue;e.getAnimations().forEach(x=>x.cancel());
   e.animate({transformOrigin:['left center','left center'],transform:[`translateX(${dx}px)${sc?` scaleX(${sx})`:''}`,'none']},{duration:d,easing:'cubic-bezier(.2,.8,.2,1)'})}}
 /* 확대한 장 안의 소제목 */
 for(const e of blk.querySelectorAll('i.s'))e.remove();
 if(zm){const c=D.ch[Z];for(const h of M.get(c.id).heads)if(h.l>1)el('i','s',blk).style.left=pos(kOf(c.g+h.c))*100+'%'}
 const key=JSON.stringify([st,N,Math.round(w),D.ch.map((c,i)=>name(i)),dense&&Math.max(cur,0),Z,RN.zoomW,RN.zoomOn]);
 if(key!==chs._k){chs._k=key;chs.innerHTML='';chs.classList.toggle('one',dense&&!zm);
  const btn=(i,t,x,wd,extra={})=>{const q=el('button','',chs);q.type='button';if(i!=null){q.dataset.g=D.ch[i].g;q.dataset.i=i}Object.assign(q.dataset,extra);q.title=t;el('span','',q).textContent=t;q.style.left=x;if(wd)q.style.width=wd;return q};
  if(zm){const m=sg.find(g=>g[2]===st[Z]);
   if(Z>0){const q=btn(null,'‹ '+name(Z-1),'0',m[0]*100+'%',{z:Z-1});q.classList.add('side');q.setAttribute('aria-label',name(Z-1)+' 장 확대')}
   const q=btn(Z,name(Z),m[0]*100+'%',`calc(${(m[1]-m[0])*100}% - var(--ctl))`);q.setAttribute('aria-label',name(Z)+' 장 처음으로');
   const o=btn(null,'',`calc(${m[1]*100}% - var(--ctl))`,'var(--ctl)',{z:'out'});o.classList.add('out');o.innerHTML=icon('x');o.title='확대 끄기';o.setAttribute('aria-label','장 확대 끄기');
   if(Z<st.length-1){const q=btn(null,name(Z+1)+' ›',m[1]*100+'%',(1-m[1])*100+'%',{z:Z+1});q.classList.add('side','r');q.setAttribute('aria-label',name(Z+1)+' 장 확대')}}
  else st.forEach((k,i)=>{if(dense&&i!==Math.max(cur,0))return;const q=btn(i,name(i),k/N*100+'%',dense?'':(end(i)-k)/N*100+'%');q.setAttribute('aria-label',name(i)+(dense&&RN.zoomOn?' 장 확대해서 보기':' 장으로 이동'));
   if(dense)q.style.left=Math.max(0,Math.min(k/N*w,w-q.offsetWidth))+'px'})}
 for(const b of chs.children){const on=b.dataset.i!=null&&+b.dataset.i===cur&&!b.dataset.z;b.classList.toggle('cur',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')}}

/* 작성 스타일 목록에 실제 판형과 여백 비율을 그대로 줄인 그림을 넣는다 */
function minis(){if(!root.dataset.renew)return;const all={...PRE,...ui.presets};
 for(const b of $$('#ps [data-p]')){const s=mk(all[b.dataset.p]),[,w,h]=SIZES[s.size]||SIZES.sin,k=.21,m=el('span','mini'),i=el('i','',m);m.setAttribute('aria-hidden','true');
  m.style.cssText=`width:${w*k}px;height:${h*k}px`;i.style.cssText=`left:${s.mi*k}px;right:${s.mo*k}px;top:${s.mt*k}px;bottom:${s.mb*k}px;--g:${Math.max(2.4,s.fs*s.lh*.352*k*1.05).toFixed(2)}px`;b.prepend(m)}}

const draw0=draw,presets0=presets;
draw=function(){draw0();after()};presets=function(){presets0();minis()};

/* 여백을 만지는 동안에만 판면 안내선을 보여 준다 */
const MG=/^s-(mt|mb|mi|mo|size)(-n)?$/;let gT;const guide=ms=>{root.dataset.guide='1';clearTimeout(gT);if(ms)gT=setTimeout(()=>{if(!root.dataset.guideOn)delete root.dataset.guide},ms)};
$('#ctl').addEventListener('input',e=>{if(MG.test(e.target.id))guide(1200)});
$('#ctl').addEventListener('focusin',e=>{if(MG.test(e.target.id))guide()});
$('#ctl').addEventListener('focusout',e=>{if(MG.test(e.target.id))guide(300)});

/* 새 시안과 기존 화면 바꾸기 */
window.setRenew=on=>{on?root.dataset.renew='1':delete root.dataset.renew;$('#renew').disabled=!on;window.fitPad=on?76:40;
 Object.assign(UID.light,(on?NEW:OLD).light);Object.assign(UID.dark,(on?NEW:OLD).dark);names(on);
 if(on){if(!edge.isConnected)rng.before(edge);blk.append(rng);sz.append(sl,sr,rx,ry)}else if(edge.isConnected){edge.before(rng);edge.remove();for(const e of[sl,sr,rx,ry])e.remove()}
 ucApply();if(D){presets();if(ui.tab==='uic')ucPanel();requestAnimationFrame(()=>draw())}};
setRenew(true);skinUI();
}
