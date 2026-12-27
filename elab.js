/* 개발용 '요소 편집' 패널 (시안에만 넣고 배포에는 넣지 않는다).
   화면 글자를 바로 고치고, 고른 요소의 글자 크기, 여백, 색을 슬라이더로 바꾼다.
   바꾼 내용은 localStorage('elab')에 남고, '내보내기'로 복사해 코드에 옮긴다. */
'use strict';
{
const KEY='elab',SKIP='#elab,#b-elab,#mlab,#b-mlab,#in,#rl,#ru';
const PROPS=[
 ['글자',[['font-size','크기',8,40,.5,'px'],['font-weight','굵기',300,900,100,''],['line-height','줄 간격',.8,2.6,.05,''],['letter-spacing','자간',-2,4,.1,'px']]],
 ['여백',[['padding-top','안쪽 위',0,64,1,'px'],['padding-bottom','안쪽 아래',0,64,1,'px'],['padding-left','안쪽 왼쪽',0,64,1,'px'],['padding-right','안쪽 오른쪽',0,64,1,'px'],
  ['margin-top','바깥 위',-32,64,1,'px'],['margin-bottom','바깥 아래',-32,64,1,'px'],['margin-left','바깥 왼쪽',-32,64,1,'px'],['gap','칸 사이',0,48,1,'px']]],
 ['모양',[['border-radius','모서리',0,32,1,'px'],['opacity','투명도',0,1,.05,'']]],
 ['색',[['color','글자색','c'],['background-color','바탕색','c'],['border-color','선 색','c']]]];
let st={css:{},text:{},p:{}},on=false,cmp=false,sel=null,hov=null,selP='',mini=false;
const live=()=>{if(sel&&!sel.isConnected)sel=document.querySelector(selP);return sel};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)st={css:s.css||{},text:s.text||{},p:s.p||{}}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* 요소마다 다시 그려도 같은 이름이 나오도록: 가장 가까운 id부터 n번째 태그 경로 */
function path(e){const seg=[];while(e&&e!==document.body){if(e.id&&!/\d{3,}/.test(e.id)){seg.unshift('#'+CSS.escape(e.id));break}
 const t=e.tagName.toLowerCase(),sib=[...e.parentElement.children].filter(x=>x.tagName===e.tagName);seg.unshift(sib.length>1?`${t}:nth-of-type(${sib.indexOf(e)+1})`:t);e=e.parentElement}
 return seg.join(' > ')}

const sty=document.createElement('style');sty.id='elab-css';document.head.append(sty);
function applyCss(){sty.textContent=cmp?'':Object.entries(st.css).map(([s,o])=>`${s}{${Object.entries(o).map(([k,v])=>`${k}:${v}!important`).join(';')}}`).join('\n')}

/* 글자: 원래 문장 → 새 문장. 책 안(#in)과 이 패널은 건드리지 않는다 */
const orig=new WeakMap();let busy=false;
function applyText(){if(busy)return;busy=true;const map=st.text,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let n;n=w.nextNode();){const p=n.parentElement;if(!p||p.closest(SKIP)||p.closest('script,style'))continue;
  const o=orig.has(n)?orig.get(n):n.data.trim();if(!o)continue;const want=!cmp&&map[o]!=null?map[o]:o;
  if(n.data.trim()!==want){if(!orig.has(n))orig.set(n,o);n.data=n.data.replace(n.data.trim()||n.data,want)}}
 for(const e of document.querySelectorAll('[placeholder]')){if(e.closest(SKIP))continue;const o=e.dataset.eph??e.placeholder,want=!cmp&&map[o]!=null?map[o]:o;
  if(e.placeholder!==want){e.dataset.eph=o;e.placeholder=want}}
 busy=false}
let raf;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(applyText)}).observe(document.body,{subtree:true,childList:true,characterData:true});

/* 단추와 패널 */
const b=document.createElement('button');b.id='b-elab';b.type='button';b.textContent='요소 편집';
b.style.cssText='position:fixed;right:116px;top:64px;z-index:61;min-height:36px;padding:0 12px;border-radius:18px;background:var(--tx);color:var(--pan);font-size:13px;box-shadow:0 4px 12px #0004';
const box=document.createElement('div');box.id='elab-hl';box.style.cssText='position:fixed;pointer-events:none;z-index:59;outline:2px dashed var(--red);outline-offset:1px;display:none';
const pn=document.createElement('div');pn.id='elab';pn.hidden=true;
pn.style.cssText='position:fixed;right:8px;top:108px;z-index:61;width:min(340px,calc(100vw - 16px));max-height:calc(100vh - 124px);overflow:auto;background:var(--pan);color:var(--tx);border:1px solid var(--ln);border-radius:12px;padding:12px;font-size:14px;box-shadow:0 10px 30px #0005;word-break:keep-all';
document.body.append(b,box,pn);
b.onclick=()=>{on=!on;pn.hidden=!on;b.style.background=on?'var(--red)':'var(--tx)';if(!on){sel=null;box.style.display='none'}render()};

const H='style="margin:12px 0 4px;font-size:13px;color:var(--mut)"',BT='style="min-height:36px;padding:0 10px;border:1px solid var(--ln);border-radius:8px;background:var(--pan);color:var(--tx)"';
function texts(e){const out=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;(n=w.nextNode())&&out.length<8;){const o=orig.get(n)??n.data.trim();if(o)out.push(o)}
 if(e.placeholder!=null&&e.dataset)out.push(e.dataset.eph??e.placeholder);return[...new Set(out)]}
const hex=c=>{const m=c.match(/\d+(\.\d+)?/g);if(!m||(m[3]!=null&&+m[3]===0))return'#ffffff';return'#'+m.slice(0,3).map(x=>(+x|0).toString(16).padStart(2,'0')).join('')};
function render(){if(!on)return;live();const n=Object.keys(st.css).length+Object.keys(st.text).length;
 let h=`<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><label style="display:flex;gap:6px;align-items:center;min-height:36px"><input type="checkbox" id="el-cmp" ${cmp?'checked':''}>바꾸기 전 보기</label>
  <span style="margin-left:auto;color:var(--mut);font-size:12px">바꾼 곳 ${n}</span><button ${BT} id="el-mini">${mini?'펴기':'접기'}</button></div>`;if(mini){pn.innerHTML=h;place();return}
 if(!sel)h+=`<p style="color:var(--mut);margin:8px 0">화면에서 고칠 곳을 누르세요. 누른 요소의 글자, 크기, 여백, 색을 여기서 바꿀 수 있습니다. 책 내지는 조판 패널에서 바꿉니다.</p>`;
 else{const s=selP,cs=getComputedStyle(sel),cur=st.css[s]||{};
  h+=`<div style="display:flex;gap:6px;margin-top:8px"><button ${BT} id="el-up" title="감싸는 요소 고르기">한 단계 위</button><button ${BT} id="el-rs">이 요소 되돌리기</button><button ${BT} id="el-x">고르기 끝</button></div>
  <code style="display:block;margin-top:6px;font-size:11px;color:var(--mut);word-break:break-all">${esc(s)}</code>`;
  const tx=texts(sel);if(tx.length)h+=`<h4 ${H}>글자</h4>`+tx.map((o,i)=>`<textarea data-t="${i}" rows="${Math.min(4,Math.ceil(o.length/24))}" style="width:100%;margin-bottom:6px;padding:6px 8px;border:1px solid var(--ln);border-radius:8px;background:var(--pan);color:var(--tx);font:inherit">${esc(st.text[o]??o)}</textarea>`).join('');
  pn._tx=tx;
  for(const[g,rs]of PROPS){h+=`<h4 ${H}>${g}</h4>`;for(const[k,l,a,bb,stp,u]of rs){const ch=cur[k]!=null;
   if(a==='c')h+=`<label style="display:flex;gap:8px;align-items:center;min-height:36px">${l}<input type="color" data-k="${k}" value="${hex(cs.getPropertyValue(k))}" style="margin-left:auto">${ch?`<button ${BT} data-clr="${k}">원래대로</button>`:''}</label>`;
   else{let v=parseFloat(cs.getPropertyValue(k));if(k==='line-height'&&isNaN(v))v=1.5;else if(k==='line-height')v=+(v/parseFloat(cs.fontSize)).toFixed(2);if(isNaN(v))v=0;
    h+=`<label style="display:grid;grid-template-columns:1fr auto;gap:2px 8px;margin-bottom:4px${ch?';color:var(--red)':''}">${l}<output>${v}${u}</output><input type="range" data-k="${k}" data-u="${u}" min="${a}" max="${bb}" step="${stp}" value="${v}" style="grid-column:1/-1;width:100%;min-height:28px"></label>`}}}}
 const ps=Object.keys(st.p);
 h+=`<h4 ${H}>프리셋</h4><div style="display:flex;gap:6px"><input id="el-pn" placeholder="이름" style="flex:1;min-width:0;min-height:36px;padding:0 8px;border:1px solid var(--ln);border-radius:8px;background:var(--pan);color:var(--tx)"><button ${BT} id="el-ps">저장</button></div>`
  +ps.map(k=>`<div style="display:flex;gap:6px;margin-top:6px"><button ${BT} data-pl="${esc(k)}" style="flex:1">${esc(k)}</button><button ${BT} data-pd="${esc(k)}" aria-label="${esc(k)} 지우기">✕</button></div>`).join('')
  +`<h4 ${H}>옮기기</h4><div style="display:flex;gap:6px;flex-wrap:wrap"><button ${BT} id="el-ex">내보내기(복사)</button><button ${BT} id="el-im">붙여넣어 가져오기</button><button ${BT} id="el-all">전부 되돌리기</button></div>
  <textarea id="el-io" rows="3" placeholder="내보낸 내용이 여기 나옵니다. 가져올 때는 여기에 붙여넣으세요." style="width:100%;margin-top:6px;font-size:11px;border:1px solid var(--ln);border-radius:8px;background:var(--pan);color:var(--tx)"></textarea>`;
 pn.innerHTML=h;place()}
function place(){if(!live()||!on||!sel.isConnected){box.style.display='none';return}const r=sel.getBoundingClientRect();Object.assign(box.style,{display:'block',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
addEventListener('scroll',place,true);addEventListener('resize',place);

/* 고르기: 편집 모드일 때만, 원래 동작(누르기)은 막는다 */
const pick=e=>on&&!cmp&&e.target instanceof Element&&!e.target.closest(SKIP);
document.addEventListener('pointermove',e=>{if(!pick(e)||sel)return;hov=e.target;const r=hov.getBoundingClientRect();Object.assign(box.style,{display:'block',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})},true);
for(const t of['pointerdown','mousedown','pointerup','mouseup','focusin'])document.addEventListener(t,e=>{if(pick(e)){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('click',e=>{if(!pick(e))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();sel=e.target;selP=path(sel);render()},true);

function setCss(k,v){if(!live())return;const s=selP;(st.css[s]??={})[k]=v;applyCss();save();place()}
pn.addEventListener('input',e=>{const t=e.target;
 if(t.id==='el-cmp'){cmp=t.checked;applyCss();applyText();render();return}
 if(t.dataset.t!=null){const o=pn._tx[+t.dataset.t];if(t.value===o)delete st.text[o];else st.text[o]=t.value;save();applyText();place();return}
 if(t.dataset.k){const k=t.dataset.k,v=t.type==='color'?t.value:t.value+(t.dataset.u||'');if(t.type==='range')t.previousElementSibling.value=t.value+(t.dataset.u||'');t.closest('label').style.color='var(--red)';setCss(k,v)}});
pn.addEventListener('change',e=>{if(e.target.type==='color')render()});
pn.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const io=pn.querySelector('#el-io');
 if(t.id==='el-mini'){mini=!mini;render()}
 else if(t.id==='el-up'&&live()?.parentElement&&sel.parentElement!==document.body){sel=sel.parentElement;selP=path(sel);render()}
 else if(t.id==='el-x'){sel=null;render()}
 else if(t.id==='el-rs'){delete st.css[selP];for(const o of pn._tx||[])delete st.text[o];save();applyCss();applyText();render()}
 else if(t.dataset.clr){delete st.css[selP][t.dataset.clr];save();applyCss();render()}
 else if(t.id==='el-ps'){const n=pn.querySelector('#el-pn').value.trim();if(!n)return;st.p[n]={css:structuredClone(st.css),text:{...st.text}};save();render()}
 else if(t.dataset.pl){const p=st.p[t.dataset.pl];st.css=structuredClone(p.css);st.text={...p.text};save();applyCss();applyText();render()}
 else if(t.dataset.pd){delete st.p[t.dataset.pd];save();render()}
 else if(t.id==='el-ex'){io.value=JSON.stringify({css:st.css,text:st.text},null,1);io.select();navigator.clipboard?.writeText(io.value).then(()=>{t.textContent='복사했습니다'},()=>{t.textContent='아래 글을 복사하세요'})}
 else if(t.id==='el-im'){try{const o=JSON.parse(io.value);st.css=o.css||{};st.text=o.text||{};save();applyCss();applyText();render()}catch{io.value='가져올 수 없는 내용입니다. 내보내기로 만든 글을 그대로 붙여넣으세요.'}}
 else if(t.id==='el-all'){st.css={};st.text={};save();applyCss();applyText();render()}});
applyCss();applyText();
}
