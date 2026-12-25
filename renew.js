/* 리뉴얼 시안의 동작. 기존 함수(draw, presets)를 감싸서 눈금자, 책배 막대, 작은 판면 그림을 더한다. */
'use strict';
{
const root=document.documentElement,el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p?.append(e);return e};

/* 화면 색: 색을 정확히 보도록 작업대를 무채색에 가깝게. 기존 색은 '자두'로 남긴다 */
const OLD=structuredClone(UID),NEW={
 light:{red:'#c4301a',desk:'#bcc4c6',pan:'#ffffff',tx:'#1b2224',mut:'#566266',ln:'#d5dbdc'},
 dark:{red:'#ff7d62',desk:'#15191b',pan:'#22282a',tx:'#e8edee',mut:'#a3afb3',ln:'#3a4346'}};
const rest={...UIP};delete rest['자두 (기본)'];
function names(on){for(const k in UIP)delete UIP[k];Object.assign(UIP,on?{'교정지 (기본)':{light:{},dark:{}},'자두':OLD}:{'자두 (기본)':{light:{},dark:{}}},rest)}

/* 책배 막대 */
const edge=el('div');edge.id='edge';const chs=el('div','',edge);chs.id='chs';chs.setAttribute('role','group');chs.setAttribute('aria-label','장으로 이동');
const blk=el('div','',edge);blk.id='blk';const rng=$('#rng');
chs.onclick=e=>{const b=e.target.closest('button');if(b)goto(+b.dataset.g)};

/* 작업대: 책장 두께와 눈금자 */
const sz=$('#sizer'),sl=el('div','stack l'),sr=el('div','stack r'),rx=el('div','ruler x'),ry=el('div','ruler y');
for(const e of[sl,sr,rx,ry])e.setAttribute('aria-hidden','true');
function ruler(e,mm,z){const px=z*MM,step=[10,20,50,100].find(s=>s*px>=38)||100;e.style.setProperty('--u',step*px+'px');
 let h='';for(let i=0;i<=mm+.01;i+=step)h+=`<b style="${e===rx?'left':'top'}:${i*px}px">${i}</b>`;e.innerHTML=h}

function after(){
 if(!root.dataset.renew||!D)return;const cv=isCov();edge.hidden=cv;sl.hidden=sr.hidden=cv;
 if(cv){const g=geo(CV()),v=ui.cv&&g.p[ui.cv]?g.p[ui.cv]:{w:g.tw};ruler(rx,v.w,G.cz);ruler(ry,g.h,G.cz);return}
 const n=narrow(),one=n?1:2,N=+rng.max+1,at=N>1?ui.k/(N-1):0;
 ruler(rx,G.w*one,G.z);ruler(ry,G.h,G.z);
 sl.style.setProperty('--f',at);sr.style.setProperty('--f',1-at);
 /* 맞쪽 보기에서 한쪽이 비면(첫 쪽, 마지막 쪽) 빈 쪽 옆에는 책장을 그리지 않는다 */
 sl.hidden=!n&&!pages[ui.k*2-1];sr.hidden=!n&&!pages[ui.k*2];
 const s=$('#in').style;s.setProperty('--gt',G.mt+'px');s.setProperty('--gb',G.H-G.mt-G.th+'px');s.setProperty('--gi',G.mi+'px');s.setProperty('--go',G.mo+'px');
 edge.style.setProperty('--n',N);const w=blk.clientWidth||600;edge.style.setProperty('--cell',Math.max(3,w/N)+'px');
 const st=D.ch.map(c=>kOf(c.g));let cur=-1;st.forEach((k,i)=>{if(k<=ui.k)cur=i});
 rng.setAttribute('aria-valuetext',`${$('#pgn').value}쪽${cur>=0?', '+(M.get(D.ch[cur].id).heads.find(h=>h.l===1)?.t||cur+1+'번째 장'):''}`);
 /* 장이 많아 이름이 들어갈 자리가 없으면 지금 보는 장의 이름만 보여 준다 */
 const end=i=>i+1<st.length?st[i+1]:N,one1=st.some((k,i)=>(end(i)-k)/N*w<52);
 const name=i=>M.get(D.ch[i].id).heads.find(h=>h.l===1)?.t||`${i+1}번째 장`;
 const key=JSON.stringify([st,N,Math.round(w),D.ch.map((c,i)=>name(i)),one1&&cur]);
 if(key!==chs._k){chs._k=key;chs.innerHTML='';chs.classList.toggle('one',one1);blk.querySelectorAll('i').forEach(i=>i.remove());
  st.forEach((k,i)=>{el('i','',blk).style.left=k/N*100+'%';if(one1&&i!==cur)return;
   const q=el('button','',chs);q.type='button';q.dataset.g=D.ch[i].g;q.dataset.i=i;q.title=name(i);q.setAttribute('aria-label',name(i)+' 장으로 이동');el('span','',q).textContent=name(i);
   if(one1)q.style.left=Math.max(0,Math.min(k/N*w,w-q.offsetWidth))+'px';else{q.style.left=k/N*100+'%';q.style.width=(end(i)-k)/N*100+'%'}})}
 for(const b of chs.children){const on=+b.dataset.i===cur;b.classList.toggle('cur',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')}}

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
setRenew(true);
}
