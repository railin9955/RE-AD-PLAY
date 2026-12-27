/* 휴대폰과 태블릿(손가락 화면) 배치. 구상: https://claude.ai/artifact/YADfD1JJ52MoUMwN354NwL
   ① 글 고칠 때(키보드가 올라오면): 서식 막대만 키보드 위에 남기고 나머지를 접는다. 글은 화면 폭에 맞춘다.
   ② 둘러볼 때(휴대폰): 서식 막대와 눈금자를 숨기고 한 쪽을 화면 폭에 맞춘다. 좌우로 밀어 쪽을 넘긴다.
   ③ 패널(휴대폰): 아래 시트를 손잡이로 끌어 낮게/절반/높게, 끝까지 내리면 닫힌다.
   손가락 동작: 두 번 누르기(폭 맞춤 ↔ 쪽 맞춤), 두 손가락 벌리기(책만 확대).
   MB 값은 개발용 '휴대폰 조정' 패널(mlab.js, 시안에만)이 바꾼다. */
'use strict';
{
const root=document.documentElement,MB=window.MB={on:true,kb:120,sheet:[30,58,92],swipe:60,tap:320};
const coarse=matchMedia('(pointer:coarse)'),phone=matchMedia('(max-width:599.98px)'),mid=matchMedia('(max-width:839.98px)'),vv=window.visualViewport;
const editing=()=>!!document.activeElement?.isContentEditable;
let H0=innerHeight,W0=innerWidth,fitPage=false,vkH=0;
/* 키보드 높이를 직접 알려 주는 브라우저(Chrome의 VirtualKeyboard)에서는 그 값을 쓴다 */
try{const vk=navigator.virtualKeyboard;if(vk){vk.overlaysContent=true;vk.addEventListener('geometrychange',()=>{vkH=vk.boundingRect.height||0;state()})}}catch{}

/* 폭 맞춤: 휴대폰은 늘, 태블릿 세로는 글 고칠 때. 두 번 누르면 쪽 맞춤과 오간다 */
function wantW(){return MB.on&&coarse.matches&&!fitPage&&(phone.matches||root.classList.contains('mb-edit'))}
function fit(){const w=wantW();if(!!window.fitW!==w){window.fitW=w;if(typeof D!=='undefined'&&D)draw()}}

/* 글 고치기(mb-edit): 840px 미만 손가락 화면에서 글에 커서가 있으면. 키보드(mb-kb): 보이는 화면 높이가 MB.kb 넘게 줄었거나 브라우저가 키보드 높이를 알려 줄 때.
   키보드를 알 수 없는 곳(일부 앱 안 화면)에서는 서식 막대를 화면 위에 붙인다 */
function state(){if(innerWidth!==W0){W0=innerWidth;H0=innerHeight}H0=Math.max(H0,innerHeight);
 const on=MB.on&&coarse.matches,ed=on&&editing(),em=ed&&mid.matches,h=(vv?vv.height:innerHeight)-vkH,kb=em&&(H0-h>MB.kb);
 root.classList.toggle('mb',on);root.classList.toggle('mb-ed',ed);root.classList.toggle('mb-edit',em);root.classList.toggle('mb-kb',kb);
 if(em)requestAnimationFrame(caret);if(kb){root.style.setProperty('--vvh',h+'px');root.style.setProperty('--vvt',(vv?.offsetTop||0)+'px');requestAnimationFrame(caret)}
 fit()}
/* 커서가 보이는 곳에 있도록 */
function caret(){if(!root.classList.contains('mb-edit'))return;const s=getSelection();if(!s.rangeCount)return;let r=s.getRangeAt(0).getBoundingClientRect();
 if(!r.height){const e=s.anchorNode?.nodeType===1?s.anchorNode:s.anchorNode?.parentElement;if(!e)return;r=e.getBoundingClientRect()}
 const vp=$('#vp'),b=vp.getBoundingClientRect(),m=24;if(r.top<b.top+m)vp.scrollBy(0,r.top-b.top-m);else if(r.bottom>b.bottom-m)vp.scrollBy(0,r.bottom-b.bottom+m)}
vv?.addEventListener('resize',state);vv?.addEventListener('scroll',state);addEventListener('resize',state);
document.addEventListener('focusin',state);document.addEventListener('focusout',()=>setTimeout(state,60));
document.addEventListener('selectionchange',()=>{if(root.classList.contains('mb-edit'))requestAnimationFrame(caret)});
for(const q of[coarse,phone,mid])q.addEventListener('change',state);

/* 서식 막대 끝의 '완료': 키보드를 내리고 둘러보기로 */
const done=document.createElement('button');done.id='b-done';done.type='button';done.textContent='완료';done.setAttribute('aria-label','글 고치기 끝내기');
done.addEventListener('pointerdown',e=>e.preventDefault());done.onclick=()=>{document.activeElement?.blur();getSelection().removeAllRanges();state()};$('#bar').append(done);

/* 손가락 동작: 밀기, 두 번 누르기, 두 손가락 확대 */
const vp=$('#vp');let t0=null,pin=null,lastTap=0,raf=0;
const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
vp.addEventListener('touchstart',e=>{if(!root.classList.contains('mb'))return;
 if(e.touches.length===2){pin={d:dist(e.touches),z:G.z};t0=null;return}
 const t=e.touches[0];t0={x:t.clientX,y:t.clientY,at:Date.now()}},{passive:true});
vp.addEventListener('touchmove',e=>{if(!pin||e.touches.length!==2)return;e.preventDefault();const z=Math.max(.2,Math.min(4,pin.z*dist(e.touches)/pin.d));
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;ui.zoom=String(+z.toFixed(3));draw()})},{passive:false});
vp.addEventListener('touchend',e=>{if(pin){if(e.touches.length<2)pin=null;return}if(!t0||!root.classList.contains('mb'))return;
 const t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y,quick=Date.now()-t0.at<600;t0=null;
 if(root.classList.contains('mb-ed'))return;
 /* 밀기: 책이 화면보다 넓어 옆으로 스크롤되면 넘기지 않는다 */
 if(quick&&Math.abs(dx)>MB.swipe&&Math.abs(dy)<Math.abs(dx)/2&&vp.scrollWidth<=vp.clientWidth+2){$(dx<0?'#b-next':'#b-prev').click();return}
 /* 두 번 누르기: 글 밖(여백, 작업대)에서 */
 if(Math.abs(dx)<10&&Math.abs(dy)<10&&!e.target.closest('.flow[contenteditable],button,input,select')){const now=Date.now();
  if(now-lastTap<MB.tap){lastTap=0;fitPage=!fitPage;ui.zoom='';window.fitW=!wantW();fit();draw()}else lastTap=now}});

/* 아래 시트 끌기 (휴대폰) */
const side=$('#side'),grip=document.createElement('div');grip.id='grip';grip.setAttribute('role','separator');grip.setAttribute('aria-label','패널 높이 끌어서 바꾸기');grip.tabIndex=0;side.prepend(grip);
grip.addEventListener('pointerdown',e=>{if(!phone.matches)return;e.preventDefault();grip.setPointerCapture(e.pointerId);const desk=$('#desk').getBoundingClientRect(),y0=e.clientY,h0=side.getBoundingClientRect().height;side.classList.add('drag');
 const mv=ev=>side.style.setProperty('--sheet',Math.max(8,Math.min(96,(h0+y0-ev.clientY)/desk.height*100))+'%');
 const up=ev=>{grip.removeEventListener('pointermove',mv);side.classList.remove('drag');const p=(h0+y0-ev.clientY)/desk.height*100;
  if(p<MB.sheet[0]/2){side.style.removeProperty('--sheet');$('#b-side').click();return}
  const s=MB.sheet.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);side.style.setProperty('--sheet',s+'%')};
 grip.addEventListener('pointermove',mv);grip.addEventListener('pointerup',up,{once:true})});
grip.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();const cur=parseFloat(side.style.getPropertyValue('--sheet'))||MB.sheet[1];
 const i=MB.sheet.findIndex(v=>v>=cur-1),n=Math.max(0,Math.min(MB.sheet.length-1,(i<0?1:i)+d));side.style.setProperty('--sheet',MB.sheet[n]+'%')});

window.mbState=state;state();
}
