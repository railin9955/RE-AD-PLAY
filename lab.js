/* 시안 조정 패널 (개발용): 리뉴얼 시안의 주요 값을 실시간으로 바꾼다. 시안이 정해지면 lab.css와 lab.js를 지우면 된다. */
'use strict';
{
const root=document.documentElement,KEY='renew-lab';
/* [키, 이름, 최소, 최대, 간격, 단위] / 'b'는 켜고 끄기, 'c'는 색 */
const G0=[
['작업대',[['rulerOn','눈금자','b'],['ruler','눈금자 진하기',.2,1,.05,''],['guide','판면 안내선 늘 보기','b'],['blue','안내선 색','c'],['shadow','책 그림자',0,.6,.02,''],['stack','책장 두께',0,16,1,'px'],['gutter','책등 쪽 음영',0,.35,.01,'']]],
['쪽 이동 막대',[['edge','막대 영역 높이',16,48,1,'px'],['track','막대 두께',2,12,1,'px'],['thumb','손잡이 크기',10,28,1,'px'],['ribbon','가름끈 너비',4,16,1,'px'],['chs','장 이름 보기','b'],['zoomOn','긴 책에서 장 확대','b'],['zoomW','확대한 장의 최소 폭',30,80,5,'%']]],
['글자와 밀도',[['fs','화면 글자',13,17,.5,'px'],['toc','차례 글자',13,20,.5,'px'],['ctl','버튼 높이',28,44,1,'px'],['side','패널 너비',280,400,2,'px'],['rad','모서리',0,14,1,'px']]],
['움직임',[['ms','전환 시간',0,400,10,'ms'],['zms','확대 움직임 시간',0,800,20,'ms']]]];
const BASE={rulerOn:true,ruler:.9,guide:false,blue:'#2f7fa8',shadow:.28,stack:8,gutter:.13,edge:24,track:4,thumb:16,ribbon:8,chs:true,zoomOn:true,zoomW:50,fs:14,toc:16,ctl:32,side:314,rad:4,ms:140,zms:320};
const PRES={'교정지 (기본)':{},'촘촘하게':{fs:13,toc:14,ctl:28,side:288,rad:2,edge:20,track:3,thumb:14,ribbon:6},'큼직하게':{fs:16,toc:18,ctl:44,side:368,rad:8,edge:32,track:6,thumb:22,ribbon:12},'책만 또렷하게':{rulerOn:false,chs:false,edge:20,ribbon:6,stack:12,shadow:.42}};
let st={v:{...BASE},p:{}};try{const s=JSON.parse(localStorage.getItem(KEY));if(s)st={v:{...BASE,...s.v},p:s.p||{}}}catch{}
let on=true;const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const UNIT={shadow:'',ruler:'',gutter:'',ms:'ms'};
function apply(){const v=st.v,s=root.style;for(const k of['ruler','shadow','stack','gutter','edge','track','thumb','ribbon','fs','toc','ctl','side','rad','ms'])s.setProperty('--rn-'+k,v[k]+(UNIT[k]??'px'));s.setProperty('--shade',v.shadow);s.setProperty('--dur-zoom',v.zms+'ms');
 if(!v.rulerOn)s.setProperty('--rn-ruler',0);v.blue===BASE.blue?s.removeProperty('--rn-blue'):s.setProperty('--rn-blue',v.blue);
 const c=$('#chs');if(c)c.hidden=!v.chs;if(window.RN){RN.zoomOn=v.zoomOn;RN.zoomW=v.zoomW/100}
 if(v.guide&&on){root.dataset.guide=root.dataset.guideOn='1'}else{delete root.dataset.guideOn;delete root.dataset.guide}}
const lab=document.createElement('section');lab.id='lab';lab.hidden=true;lab.setAttribute('aria-label','시안 조정');
lab.innerHTML=`<header><span>시안 조정</span><button id="lab-x" aria-label="시안 조정 닫기">${icon('x')}</button></header><div class="b">
<div class="cmp" role="group" aria-label="전후 비교"><button id="lab-a">기존 화면</button><button id="lab-b">새 시안</button></div>
<div class="prow"><select id="lab-p" aria-label="시안 프리셋"></select><button id="lab-d" class="line">삭제</button></div>
<div class="prow"><input id="lab-n" type="text" placeholder="지금 값을 프리셋으로 저장" aria-label="새 프리셋 이름"><button id="lab-s" class="line">저장</button></div>
<div class="prow"><button id="lab-long" class="line" style="grid-column:1/3">400쪽짜리 시험용 책 열기</button></div>
<div id="lab-c"></div></div>`;
document.body.append(lab);
const btn=document.createElement('button');btn.id='b-lab';btn.title='시안 조정';btn.setAttribute('aria-expanded','false');btn.innerHTML=icon('sliders-horizontal')+'<span class="t">시안 조정</span>';$('#b-pdf').before(btn);
btn.setAttribute('aria-label','시안 조정');
const row=([k,l,a,b,s,u])=>a==='b'||a==='c'?ctlRow([k,l,a],st.v[k],'lab-'):ctlRow([k,l,a,b,s,u],st.v[k],'lab-');
function ui0(){const all={...PRES,...st.p},j=JSON.stringify(st.v);let hit='';for(const n in all)if(JSON.stringify({...BASE,...all[n]})===j)hit=n;
 $('#lab-p').innerHTML=(hit?'':'<option value="">직접 조정한 값</option>')+Object.keys(all).map(n=>`<option${n===hit?' selected':''}>${esc(n)}</option>`).join('');$('#lab-d').disabled=!st.p[hit]}
function full(){const o=$$('#lab-c details').map(d=>d.open);$('#lab-c').innerHTML=G0.map(([t,c],i)=>`<details${(o[i]??i<1)?' open':''}><summary>${t}</summary><div class="g">${c.map(row).join('')}</div></details>`).join('')+'<p class="hint" style="padding:10px 14px 0">강조색과 작업대 색은 왼쪽의 화면 색에서 바꿀 수 있어요.</p>';ui0()}
const set=v=>{st.v={...BASE,...v};full();apply();store();draw()};
$('#lab-c').addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k)return;let v=t.type==='checkbox'?t.checked:t.type==='color'?t.value:+t.value;
 if(t.type==='number'){if(t.value==='')return;v=Math.max(+t.min,Math.min(+t.max,v))}st.v[k]=v;
 const r=$('#lab-'+k),n=$('#lab-'+k+'-n');if(n){if(t!==r)r.value=v;if(t!==n)n.value=num(v,+n.step)}apply();ui0();store();draw()});
$('#lab-p').onchange=e=>{const n=e.target.value;if(n)set(PRES[n]||st.p[n])};
$('#lab-s').onclick=()=>{const n=$('#lab-n').value.trim();if(!n)return toast('프리셋 이름을 먼저 적어 주세요');if(PRES[n])return toast('기본 프리셋과 다른 이름을 써 주세요');st.p[n]={...st.v};$('#lab-n').value='';store();ui0();toast(`'${n}' 프리셋을 저장했어요`)};
$('#lab-d').onclick=()=>{delete st.p[$('#lab-p').value];store();ui0()};
const mode=v=>{on=v;setRenew(v);$('#lab-a').setAttribute('aria-pressed',!v);$('#lab-b').setAttribute('aria-pressed',v);lab.classList.toggle('off',!v);$$('#lab .prow,#lab details').forEach(e=>e.inert=!v);apply()};
/* 긴 책에서 쪽 이동 막대를 시험하는 책: 예시 책의 글을 장 길이가 들쭉날쭉하게 반복해서 만든다. 지금 책은 그대로 남는다 */
$('#lab-long').onclick=async()=>{const d=await sample(),body=d.ch.map(c=>c.html.replace(/<h1[^>]*>.*?<\/h1>/g,'').replace(/<figure.*?<\/figure>/g,'')).join(''),T=['섬으로 가는 배','꺼지지 않는 불','돌아가는 배'];
 d.ch=[1,9,2,14,3,1,8,20,2,5,11,1].map((n,i)=>({id:uid(),html:`<h1>${i+1}장 ${T[i%3]}</h1>`+body.repeat(n)}));
 d.id=uid();d.title='시험용 긴 책';d.spv=1;await save();load(d);goto(D.ch[0].g);save();toast(`'시험용 긴 책'을 열었어요. ${pages.length}쪽이에요. 원래 책은 로그 불러오기의 저장된 책에 있어요`)};
$('#lab-a').onclick=()=>mode(false);$('#lab-b').onclick=()=>mode(true);
const show=v=>{lab.hidden=!v;btn.setAttribute('aria-expanded',v);if(v)full();else btn.focus()};
btn.onclick=()=>show(lab.hidden);$('#lab-x').onclick=()=>show(false);
lab.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();show(false)}});
$('#lab header').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=lab.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
 const mv=ev=>{lab.style.right='auto';lab.style.left=Math.max(0,Math.min(innerWidth-r.width,ev.clientX-dx))+'px';lab.style.top=Math.max(0,Math.min(innerHeight-60,ev.clientY-dy))+'px'};
 addEventListener('pointermove',mv);addEventListener('pointerup',()=>removeEventListener('pointermove',mv),{once:true})});
mode(true);
}
