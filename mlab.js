/* 개발용 '휴대폰 조정' 패널 (시안에만 넣고 배포에는 넣지 않는다). mobile.js의 MB 값을 바꾼다. */
'use strict';
{
const KEY='mlab',BASE={on:true,kb:120,s0:30,s1:58,s2:92,swipe:60,tap:320};
const ROWS=[['배치',[['on','휴대폰 배치 쓰기 (끄면 기존 화면)','b']]],['키보드',[['kb','키보드로 볼 높이 변화',60,300,10,'px']]],
 ['아래 시트',[['s0','낮게',15,45,1,'%'],['s1','절반',40,70,1,'%'],['s2','높게',75,96,1,'%']]],['손가락 동작',[['swipe','쪽 넘기기 밀기 거리',30,160,5,'px'],['tap','두 번 누르기 간격',200,600,20,'ms']]]];
let st={v:{...BASE},p:{}};try{const s=JSON.parse(localStorage.getItem(KEY));if(s)st={v:{...BASE,...s.v},p:s.p||{}}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const apply=()=>{const v=st.v;Object.assign(MB,{on:v.on,kb:v.kb,swipe:v.swipe,tap:v.tap,sheet:[v.s0,v.s1,v.s2]});if(!v.on){document.documentElement.classList.remove('mb','mb-ed','mb-kb');window.fitW=false}mbState();if(typeof D!=='undefined'&&D)draw()};
const b=document.createElement('button');b.id='b-mlab';b.type='button';b.textContent='휴대폰 조정';
b.style.cssText='position:fixed;right:8px;top:64px;z-index:60;min-height:36px;padding:0 12px;border-radius:18px;background:var(--tx);color:var(--pan);font-size:13px;box-shadow:0 4px 12px #0004';
const p=document.createElement('div');p.id='mlab';p.hidden=true;
p.style.cssText='position:fixed;right:8px;top:108px;z-index:60;width:min(320px,calc(100vw - 16px));max-height:70vh;overflow:auto;background:var(--pan);color:var(--tx);border:1px solid var(--ln);border-radius:12px;padding:12px;font-size:14px;box-shadow:0 10px 30px #0005';
document.body.append(b,p);b.onclick=()=>{p.hidden=!p.hidden;if(!p.hidden)render()};
function render(){const v=st.v;p.innerHTML=ROWS.map(([g,rs])=>`<h4 style="margin:8px 0 4px;font-size:13px;color:var(--mut)">${g}</h4>`+rs.map(([k,l,a,bb,s,u])=>a==='b'
 ?`<label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" data-k="${k}" ${v[k]?'checked':''}>${l}</label>`
 :`<label style="display:grid;grid-template-columns:1fr auto;gap:2px 8px;margin-bottom:6px">${l}<output>${v[k]}${u}</output><input type="range" data-k="${k}" min="${a}" max="${bb}" step="${s}" value="${v[k]}" style="grid-column:1/-1;width:100%;min-height:32px"></label>`).join('')).join('')
 +`<h4 style="margin:12px 0 4px;font-size:13px;color:var(--mut)">프리셋</h4><div style="display:flex;gap:6px;flex-wrap:wrap">${['기본',...Object.keys(st.p)].map(n=>`<button type="button" data-p="${n}" style="min-height:40px;padding:0 10px;border:1px solid var(--ln);border-radius:8px">${n}</button>`).join('')}</div>
 <div style="display:flex;gap:6px;margin-top:8px"><input id="mlab-n" type="text" placeholder="지금 값을 프리셋으로" style="flex:1;min-height:40px"><button type="button" id="mlab-s" style="min-height:40px;padding:0 12px">저장</button></div>`}
p.addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k)return;st.v[k]=t.type==='checkbox'?t.checked:+t.value;const o=t.parentElement.querySelector('output');if(o)o.textContent=t.value+(ROWS.flatMap(r=>r[1]).find(r=>r[0]===k)[5]||'');apply();save()});
p.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.p){st.v=x.dataset.p==='기본'?{...BASE}:{...BASE,...st.p[x.dataset.p]};apply();save();render()}
 if(x.id==='mlab-s'){const n=$('#mlab-n').value.trim();if(!n||n==='기본')return toast('프리셋 이름을 적어 주세요');st.p[n]={...st.v};save();render();toast(`'${n}' 프리셋을 저장했어요`)}});
apply();
}
