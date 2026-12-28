'use strict';
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MM=96/25.4,PT=96/72,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const icon=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
const FONTS={GB:['고운바탕','gb4','gb7'],NM:['나눔명조','nm4','nm7'],SM:['송명','sm4'],GD:['고운돋움','gd4'],NG:['나눔고딕','ng4','ng7'],NP:['나눔손글씨 펜','np4'],BH:['검은고딕','bh4']};
const SIZES={a5:['A5 148×210',148,210],sin:['신국판 152×225',152,225],b6:['B6 128×182',128,182],p46:['사륙판 127×188',127,188],mun:['문고판 105×148',105,148],b5:['B5 176×250',176,250]};
const fontOpt=Object.entries(FONTS).map(([k,v])=>[k,v[0]]);

/* ── 내 글꼴: 올린 파일은 이 브라우저의 IndexedDB에 두고, 이름은 'U…' 키로 쓴다 ── */
const CF={};
function sfnt(buf){try{const v=new DataView(buf),sig=v.getUint32(0);if(![0x10000,0x4F54544F,0x74727565].includes(sig))return null;const o={};for(let i=0,n=v.getUint16(4);i<n;i++){const p=12+i*16;o[String.fromCharCode(...new Uint8Array(buf,p,4))]=v.getUint32(p+8)}const os=o['OS/2'];return{cff:!!(o['CFF ']||o.CFF2),lock:os!=null&&(v.getUint16(os+8)&15)===2}}catch{return null}}
async function addFont(blob,name,key='U'+uid()){const buf=await blob.arrayBuffer(),ff=new FontFace(key,buf);await ff.load();document.fonts.add(ff);const t=sfnt(buf)||{},sig=new Uint8Array(buf,0,4).join();CF[key]={n:name,b:blob,ff,...t,w2:sig==='119,79,70,50'};FONTS[key]=[name,key];if(!fontOpt.some(o=>o[0]===key))fontOpt.push([key,name]);fontUI();return key}
async function storeFont(blob,name,key){if(blob.size>40e6){toast('글꼴 파일이 너무 큽니다. 40MB까지 올릴 수 있습니다');return null}let k;try{k=await addFont(blob,name,key)}catch{toast('글꼴 파일을 읽지 못했습니다. TTF, OTF, WOFF, WOFF2 파일인지 확인해 주십시오');return null}
 try{await kv('put',{n:name,b:blob},'font:'+k);const ix=await kv('get','fonts')||{};ix[k]={n:name,size:blob.size,at:Date.now()};await kv('put',ix,'fonts')}catch{toast('글꼴을 이 브라우저에 저장하지 못했습니다. 새로고침하면 다시 올려야 합니다')}
 if(CF[k].w2)toast(`'${name}'은 WOFF2라서 PDF에는 고운바탕으로 들어갑니다. PDF에도 쓰려면 TTF나 OTF 파일을 올려 주십시오`);else if(CF[k].lock)toast(`'${name}' 파일에는 PDF에 넣지 말라는 표시가 있습니다. 글꼴 사용 허락을 확인해 주십시오`);return k}
async function loadFonts(){try{const ix=await kv('get','fonts')||{};await Promise.all(Object.keys(ix).map(async k=>{const f=await kv('get','font:'+k);if(f)await addFont(f.b,f.n,k).catch(()=>{})}))}catch{}}
function fontUI(){const e=$('#f-font');if(e)e.innerHTML='<option value="">본문 글꼴</option>'+fontOpt.map(([k,n])=>`<option value="${esc(k)}" style="font-family:${esc(k)},GB">${esc(n)}</option>`).join('')+'<option value="__up">+ 내 글꼴 올리기…</option>'}
async function dropFont(k){const f=CF[k];if(!f)return;document.fonts.delete(f.ff);delete CF[k];delete FONTS[k];fontOpt.splice(fontOpt.findIndex(o=>o[0]===k),1);try{await kv('delete','font:'+k);const ix=await kv('get','fonts')||{};delete ix[k];await kv('put',ix,'fonts')}catch{}
 for(const s of[D.S,D.base])for(const x of['fb','fn','fh'])if(s[x]===k)s[x]='GB';for(const c of[D.cover,D.cbase])for(const i of c?.items||[])if(i.font===k)i.font='GB';fontUI();panel();if(isCov())covPanel();relay();saveSoon();toast(`'${f.n}' 글꼴을 지웠습니다`)}
function myFonts(){const e=$('#myf');if(!e)return;e.innerHTML=(Object.entries(CF).map(([k,f])=>`<div class="mf"><span style="font-family:${esc(k)},GB">${esc(f.n)}</span><small>${(f.b.size/1048576).toFixed(1)}MB</small><button data-fdel="${esc(k)}" aria-label="${esc(f.n)} 지우기">${icon('trash-2')}</button></div>`).join('')||'<p class="hint">아직 올린 글꼴이 없습니다.</p>')+`<button class="line" data-fup>${icon('upload')}글꼴 파일 올리기</button><p class="hint">TTF, OTF, WOFF, WOFF2를 쓸 수 있습니다. WOFF2는 화면에만 쓰이고 PDF에는 고운바탕으로 들어가니, PDF까지 쓰려면 TTF나 OTF를 올려 주십시오. 이 브라우저에만 저장되고, 백업 파일에는 이 책에서 쓴 글꼴이 함께 들어갑니다. PDF에 넣어도 되는 글꼴인지 사용 허락을 확인해 주십시오.</p>`}
// 글꼴 목록의 '내 글꼴 올리기'를 고르면 파일을 받고, 다 올리면 그 목록에서 새 글꼴을 고른다
let upSel=null;for(const ev of['input','change'])document.addEventListener(ev,e=>{const t=e.target;if(t.tagName!=='SELECT'||t.value!=='__up')return;e.stopImmediatePropagation();if(ev==='change'){t.value=[...t.options].find(o=>o.defaultSelected)?.value??'';upSel=t;$('#d-font').showModal()}},true);
async function fontFile(f){if(!f)return;const t=upSel;upSel=null;$('#d-font').close();if(!/\.(ttf|otf|woff2?)$/i.test(f.name))return toast('TTF, OTF, WOFF, WOFF2 파일만 올릴 수 있습니다');const k=await storeFont(f,f.name.replace(/\.[^.]+$/,'').slice(0,60),undefined);if(!k)return;
 if(t?.isConnected){if(!t.querySelector(`option[value="${k}"]`))t.add(new Option(FONTS[k][0],k),t.querySelector('option[value="__up"]'));t.value=k;for(const x of['input','change'])t.dispatchEvent(new Event(x,{bubbles:true}))}
 if(t?.id!=='f-font'){panel();if(isCov())covPanel()}else myFonts();toast(`'${FONTS[k][0]}' 글꼴을 추가했습니다`)}

/* ── 조판 설정: 컨트롤 패널이 이 표에서 그려진다 ── */
const HPOS=[['out','바깥쪽'],['c','가운데'],['in','안쪽']],HF0={hl:'{책제목}',hr:'{장제목}',fl:'{지은이}',fr:'{책제목}'};
const GROUPS=[
['판형과 여백',[['size','판형','s',Object.entries(SIZES).map(([k,v])=>[k,v[0]])],['mt','위쪽',5,45,.5,'mm'],['mb','아래쪽',5,45,.5,'mm'],['mi','안쪽(제본)',8,40,.5,'mm'],['mo','바깥쪽',5,40,.5,'mm'],['sr','장은 오른쪽에서 시작','b']]],
['본문 글자',[['fb','글꼴','s',fontOpt],['fs','크기',6,18,.1,'pt'],['lh','줄 간격',1.1,2.6,.05,'배'],['ls','자간',-.1,.2,.005,'em'],['pg','문단 간격',0,8,.1,'mm'],['ti','지문 들여쓰기',0,3,.1,'자'],['al','맞춤','s',[['justify','양끝'],['left','왼쪽']]]]],
['대사와 캐릭터',[['dl','이름 위치','s',[['above','대사 위'],['play','대사 왼쪽'],['inl','대사 앞에 이어서'],['none','이름 없이']]],['fn','이름 글꼴','s',fontOpt],['nw','이름 칸 너비',10,45,.5,'mm'],['ng','이름과 대사 간격',0,12,.5,'mm'],['nb','이름 굵게','b'],['nc','로그 색 쓰기','b'],['cg','이어진 대사 간격',0,6,.1,'mm'],['rep','같은 캐릭터 이름 생략','b'],['avs','스탠딩 이미지','b'],['avz','스탠딩 크기',5,25,.5,'mm'],['ava','스탠딩 옆 글 맞춤','s',[['top','위'],['mid','가운데']]],['rm','판정 모양','s',[['box','바탕색 상자'],['line','위아래 선'],['plain','글자만'],['hide','숨기기']]],['ra','판정 정렬','s',[['name','이름에 맞춤'],['c','가운데']]],['rs','판정 크기',.6,1.2,.05,'배']]],
['장 제목과 소제목',[['fh','글꼴','s',fontOpt],['hb','굵게','b'],['h1','장 제목 크기',10,40,.5,'pt'],['h1t','장 제목 위 여백',0,90,1,'mm'],['h1b','장 제목 아래 여백',0,60,1,'mm'],['h2','소제목 크기',8,26,.5,'pt'],['hal','맞춤','s',[['left','왼쪽'],['center','가운데'],['right','오른쪽']]]]],
['머리글, 꼬리글, 쪽수',[['rh','머리글 표시','b'],['hz','머리글 위치','s',HPOS],['ft','꼬리글 표시','b'],['fz','꼬리글 위치','s',HPOS],['pn','쪽수 표시','b'],['pp','쪽수 위치','s',[['bo','아래 바깥쪽'],['bc','아래 가운데'],['to','위 바깥쪽']]],['ps','쪽수 모양','s',[['n','12'],['d','- 12 -'],['k','12쪽']]],['pns','크기',5,14,.5,'pt'],['pd','재단선에서 거리',3,20,.5,'mm'],['st','시작 번호',0,50,1,'']]],
['종이와 색',[['pc','종이색','c'],['ic','글자색','c'],['ac','강조색','c']]],
['연출 강도',[['jit','떨림',0,.3,.01,''],['wav','물결',0,.6,.01,''],['fad','흐려짐',0,1,.05,''],['blr','번짐',.02,.4,.01,''],['gli','글리치',0,.2,.005,''],['trk','벌리기',0,1.5,.05,'em'],['big','외침 크기',1,3,.05,'배'],['sml','속삭임 크기',.5,1,.05,'배']]]];
const TPOS=[['ttx','제목 가로',0,100,.5,'%'],['tty','제목 세로',0,100,.5,'%'],['tsx','부제 가로',0,100,.5,'%'],['tsy','부제 세로',0,100,.5,'%'],['tax','지은이 가로',0,100,.5,'%'],['tay','지은이 세로',0,100,.5,'%']];
const DEF={lnm:'wrap',ra:'name',ng:2,hz:'out',ft:false,fz:'in',ava:'top',ttx:50,tty:24,tsx:50,tsy:38,tax:50,tay:72,size:'sin',mt:22,mb:24,mi:22,mo:18,sr:true,fb:'GB',fs:9.6,lh:1.75,ls:-.01,pg:1.4,ti:1,al:'justify',dl:'play',fn:'GB',nw:20,nms:.95,nb:true,nc:true,cg:.4,rep:true,avs:false,avz:11,rm:'box',rs:.9,fh:'SM',hb:false,h1:21,h1t:34,h1b:16,h2:12.5,hal:'left',pn:true,pp:'bo',ps:'n',pns:7.5,pd:11,st:1,rh:true,dk:false,pc:'#fdfcfa',ic:'#1d1a1c',pcd:'#1a171c',icd:'#e9e2e6',ac:'#b3331b',jit:.08,wav:.18,fad:.85,blr:.12,gli:.05,trk:.4,big:1.5,sml:.85};
const PRE={'신국판 단행본':{},'로그 원본':{size:'a5',mt:12,mb:14,mi:14,mo:12,sr:false,fb:'NG',fn:'NG',fh:'NG',hb:true,fs:9,lh:1.5,ls:0,pg:1.2,ti:0,al:'left',dl:'inl',cg:1.2,rep:false,rm:'plain',rs:1,h1:13,h1t:0,h1b:5,h2:10.5,rh:false,pp:'bc'},'소설처럼':{size:'p46',mt:20,mb:22,mi:20,mo:16,fb:'NM',fn:'NM',fh:'NM',hb:true,fs:9.2,lh:1.85,dl:'inl',nc:false,rm:'line',hal:'center',h1:17,h1t:44,h1b:22,pg:.6,cg:.2,pp:'bc',nms:.9},'심야 서점':{size:'b6',mt:18,mb:20,mi:18,mo:15,fb:'GD',fn:'BH',nb:false,nms:.9,fh:'BH',h1:22,dl:'above',fs:9,lh:1.8,pg:2.6,cg:.5,ac:'#ff8465'}};

let D,ui={k:0,one:false,zoom:0,theme:'',presets:{}},cmp=false,M=new Map(),pages=[],flows=new Map(),lastR=null,G={};
/* 캐릭터 이름 크기(pt)와 긴 이름 처리: '캐릭터와 스탠딩'에서 모든 이름에 한꺼번에 적용. 예전 책은 nms(본문 대비 배수)에서 계산 */
const NM_SZ=['nz','이름 크기',5,14,.1,'pt'],NM_LONG=['lnm','긴 이름','s',[['wrap','띄어쓰기 기준 줄바꿈'],['shrink','한 줄로, 글자 줄이기'],['fit','이름 칸 넓히기']]];
const nzOf=s=>s.nz??Math.round(s.fs*s.nms*10)/10;
const A=()=>cmp?D.base:D.S,mk=(o={})=>({...DEF,...o});

/* ── 저장소: 이 브라우저의 IndexedDB ── */
const DB=new Promise(r=>{try{const q=indexedDB.open('logbook',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const kv=async(m,...a)=>{const d=await DB;if(!d)throw Error('nodb');return new Promise((r,j)=>{const t=d.transaction('kv',m==='get'||m==='getAllKeys'?'readonly':'readwrite'),q=t.objectStore('kv')[m](...a);t.oncomplete=()=>r(q.result);t.onabort=t.onerror=()=>j(t.error)})};
let sT;const saveSoon=()=>{$('#stat').textContent='저장 중';clearTimeout(sT);sT=setTimeout(save,700)};
async function save(){clearTimeout(sT);try{const nw=untouched();if(!nw){delete D.nw;D.at=Date.now();await kv('put',{...D,blobs:undefined},'b:'+D.id);const ix=await kv('get','index')||{};ix[D.id]={t:D.title,at:D.at};await kv('put',ix,'index')}await kv('put',{...ui,last:nw?null:D.id},'ui');if(nw)return void($('#stat').textContent='');
 $('#stat').textContent='자동저장됨 '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}catch(e){$('#stat').textContent='이 브라우저에서는 자동저장이 안 됩니다. 백업을 저장해 주십시오'}}
addEventListener('visibilitychange',()=>{if(document.hidden&&D)save()});
let tT;const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,3600)};

/* ── 되돌리기 ── */
let H=[],hi=-1,hT;
const snap=()=>({title:D.title,sub:D.sub,author:D.author,ch:D.ch.map(c=>({...c})),S:{...D.S},base:{...D.base},cover:D.cover,cbase:D.cbase,pgc:{...D.pgc},hf:{...D.hf}});
const push=()=>{clearTimeout(hT);const s=snap(),j=JSON.stringify(s);if(H[hi]?.j===j)return;H.length=hi+1;H.push({s,j});if(H.length>80)H.shift();hi=H.length-1;hist()};
const pushSoon=()=>{clearTimeout(hT);hT=setTimeout(push,450)};
const hist=()=>{$('#b-undo').disabled=hi<1;$('#b-redo').disabled=hi>=H.length-1};
function go(d){if(d<0)push();if(!H[hi+d])return;hi+=d;Object.assign(D,JSON.parse(H[hi].j));flows.forEach(f=>f.remove());flows.clear();M.clear();panel();relay();if(isCov()){ccmp=false;covPanel()}hist();saveSoon()}

/* ── 색 ── */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const lum=a=>{const f=a.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function readable(c,paper){let a=rgb(c),p=rgb(paper),to=lum(p)>.3?[0,0,0]:[255,255,255];for(let i=0;i<20&&con(a,p)<4.5;i++)a=mix(a,to,.1);return hex(a)}
const okHex=c=>{c=String(c||'').trim();if(/^#[0-9a-f]{3}$/i.test(c))c='#'+[...c.slice(1)].map(x=>x+x).join('');return/^#[0-9a-f]{6}/i.test(c)?c.slice(0,7):'#888888'};

/* ── 설정 → CSS 변수와 치수 ── */
function vars(){const s=A(),[,w,h]=SIZES[s.size],mo=Math.min(s.mo,s.mi*2);
 const paper=s.pc,ink=s.ic,p=rgb(paper),i=rgb(ink);
 G={W:w*MM,H:h*MM,mt:s.mt*MM,mi:s.mi*MM,mo:mo*MM,tw:(w-s.mi-mo)*MM,th:(h-s.mt-s.mb)*MM,P:(w+s.mi-mo)*MM,paper,ink,sub:hex(mix(i,p,.32)),dkbg:'#17131a',w,h};
 const v={W:G.W+'px',H:G.H+'px',tw:G.tw+'px',th:G.th+'px',cg:(G.P-G.tw)+'px',paper,ink,sub:G.sub,dkbg:G.dkbg,dkink:'#f1eaee',tint:hex(mix(p,i,.07)),rule:hex(mix(p,i,.35)),acc:readable(s.ac,paper),
 fb:s.fb,fn:s.fn,fh:s.fh,fs:s.fs+'pt',lh:s.lh,ls:s.ls+'em',al:s.al,ti:s.ti+'em',pg:s.pg+'mm',cgp:s.cg+'mm',nw:s.nw+'mm',nms:nzOf(s)/s.fs+'em',nmw:s.nb?700:400,avs:s.avz+'mm',rs:s.rs+'em',rl:s.fs*s.rs*s.lh+'pt',
 h1:s.h1+'pt',h1t:s.h1t+'mm',h1b:s.h1b+'mm',h2:s.h2+'pt',hal:s.hal,hw:s.hb?700:400,pns:s.pns+'pt',jit:s.jit,wav:s.wav,fad:s.fad,blr:s.blr,gli:s.gli,trk:s.trk,big:s.big,sml:s.sml,ng:s.ng+'mm',ttx:s.ttx+'%',tty:s.tty+'%',tsx:s.tsx+'%',tsy:s.tsy+'%',tax:s.tax+'%',tay:s.tay+'%'};
 let css='.bk{'+Object.entries(v).map(([k,x])=>`--${k}:${x}`).join(';')+'}';
 for(const[k,x]of Object.entries(D.sp)){if(s.nc)css+=`.flow .s-${k} .nm{color:${readable(okHex(x.c),paper)}}`;const a=x.a&&url(x.a);if(a)css+=`.s-${k} .av{background-image:url(${a})}`;else css+=`.flow .s-${k} .av{visibility:hidden}`}
 if(D.rdv&&window.dvVars)css+=`.bk{${dvVars(D.rdv,'rv')}}`;$('#vars').textContent=css;
 const c='bk '+s.dl+(s.rep?' rep':'')+(s.avs?' avs':'')+(s.ava==='mid'?' avm':'')+(s.ra==='c'?' rac':'')+' r'+s.rm;const cx=(s.lnm==='shrink'?' nshr':'')+(D.rdv?' rdv'+(window.dvTc?.(D.rdv)?' rvon':'')+(window.dvPl?.(D.rdv)?' rvp':'')+(window.dvCy?.(D.rdv)?' rvcy':''):'');$('#stage').className=c+cx;$('#meas').className=c+cx;nwFit(s);tpFix()}
const urls={};const url=id=>{const a=D.assets[id];return a?urls[id]||=URL.createObjectURL(a.b):''};
const hydrate=el=>{for(const i of $$('img[data-a]',el)){const u=url(i.dataset.a);if(u)i.src=u}};

/* ── 쪽 나누기: 장 하나가 다단 흐름 하나, 단 하나가 책 한 쪽 ── */
function measure(id,html){const f=document.createElement('div');f.className='flow';f.innerHTML=html;$('#meas').append(f);
 const x0=f.getBoundingClientRect().left,col=r=>Math.max(0,Math.floor((r.left-x0+2)/G.P));let n=0;
 for(const e of[...f.children].slice(-3))for(const r of e.getClientRects())n=Math.max(n,col(r));
 const heads=$$('h1,h2',f).map(e=>({t:e.textContent.trim(),l:e.tagName==='H1'?1:2,c:col(e.getClientRects()[0]||{left:x0}),off:e.classList.contains('nt')}));
 const solo={};for(const e of $$('.solo',f))solo[col(e.getClientRects()[0]||{left:x0})]=e.classList.contains('dark')?2:1;
 f.remove();const m={n:n+1,heads,solo,html};M.set(id,m);return m}
const titleHtml=()=>`<div class="tp"><p class="tt" data-tp="t">${esc(D.title)}</p><p class="ts" data-tp="s">${esc(D.sub||'')}</p><p class="ta" data-tp="a">${esc(D.author||'')}</p></div>`;
const pk=g=>{const p=pages[g];return p?.id?p.id+':'+p.c:'g'+g},pgc=g=>D.pgc?.[pk(g)];
const tocHtml=E=>`<h1>차례</h1>`+E.map(e=>`<p class="te${e.l>1?' s':''}" data-g="${e.g}"><span>${esc(e.t)}</span><span class="ld"></span><span>${e.n}</span></p>`).join('');
const entries=()=>{const o=[];D.ch.forEach(c=>M.get(c.id).heads.forEach(h=>{if(!h.off){const g=(c.g||0)+h.c;o.push({...h,g,n:g+A().st})}}));return o};
/* 판정 줄: 【기능】 바로 뒤에서 줄을 바꾼다 */
const rollBr=h=>h.replace(/(<p class="r[^"]*">)([\s\S]*?)(<\/p>)/g,(m,a,b,c)=>/】\s*<br>/.test(b)||!b.includes('】')?m:a+b.replace(/】\s*/,'】<br>')+c);
function paginate(){for(const c of D.ch){const h=rollBr(c.html);if(h!==c.html){c.html=h;const f=flows.get(c.id);if(f)f._h=null}}for(const c of D.ch)if(M.get(c.id)?.html!==c.html)measure(c.id,c.html);
 const s=A();let tn=measure('_c',tocHtml(entries())).n;
 pages=[];const pad=()=>{if(s.sr&&pages.length%2)pages.push({id:null,c:0})},add=(id,n)=>{for(let i=0;i<n;i++)pages.push({id,c:i,sl:M.get(id).solo[i]})};
 measure('_t',titleHtml());add('_t',1);pages.push({id:null,c:0});add('_c',tn);pad();
 for(const c of D.ch){pad();c.g=pages.length;add(c.id,M.get(c.id).n)}
 measure('_c',tocHtml(entries()));fronts={_t:M.get('_t').html,_c:M.get('_c').html}}
let fronts={};
/* 속표지: 부제가 제목 아래쪽에 있을 때 제목 영역 맨 아래에서 20px 위로는 못 올라가게, 지은이도 그 위 글에 같은 규칙 */
function tpFix(root=document){for(const tp of root.querySelectorAll('.tp')){const ps=['tt','ts','ta'].map(c=>tp.querySelector('.'+c));ps.forEach(p=>p&&(p.style.top=''));
 let prev=ps[0];for(const p of ps.slice(1)){if(!p||!prev)continue;if(!p.textContent.trim())continue;if(!prev.textContent.trim()){prev=p;continue}
  const lim=prev.offsetTop+prev.offsetHeight+20;if(p.offsetTop>=prev.offsetTop&&p.offsetTop<lim)p.style.top=Math.max(p.offsetTop,Math.min(lim,tp.offsetHeight-p.offsetHeight))+'px';prev=p}}}
function relay(){const at=pages[cur()[0]]??pages[cur()[1]],old=at&&{...at};vars();M.clear();paginate();if(old?.id){const g=pages.findIndex(p=>p.id===old.id&&p.c===Math.min(old.c,(M.get(old.id)?.n||1)-1));if(g>=0)ui.k=kOf(g)}draw();toc()}
function furn(g){const s=A(),p=pages[g];if(!p||!p.id||p.id[0]==='_'||p.sl)return[];const left=g%2===1,o=[],num=g+s.st,h=M.get(p.id).heads,first=h.some(x=>x.l===1&&x.c===p.c),d=s.pd*MM,hf={...HF0,...D.hf};
 const pos=z=>z==='c'?{x:(left?G.mo:G.mi)+G.tw/2,a:'c'}:(z==='out')===left?{x:left?G.mo:G.mi,a:'l'}:{x:left?G.W-G.mi:G.W-G.mo,a:'r'};
 let ct=D.title;for(const x of h)if(x.l===1&&x.c<=p.c)ct=x.t;const tok=v=>String(v||'').replace(/\{(책제목|장제목|부제|지은이|쪽)\}/g,(m,k)=>({책제목:D.title,장제목:ct,부제:D.sub||'',지은이:D.author||'',쪽:num}[k]+'')).trim();
 if(s.pn){const t={n:num,d:`- ${num} -`,k:num+'쪽'}[s.ps]+'';if(s.pp==='bc')o.push({t,...pos('c'),b:G.H-d});else o.push({t,...pos('out'),b:s.pp==='bo'?G.H-d:d+s.pns*PT})}
 if(s.rh&&!first&&!(s.pn&&s.pp==='to'&&s.hz==='out')){const k=left?'hl':'hr',t=tok(hf[k]);if(t)o.push({t,k,...pos(s.hz),b:d+s.pns*PT})}
 if(s.ft){const k=left?'fl':'fr',t=tok(hf[k]);if(t)o.push({t,k,...pos(s.fz),b:G.H-d})}return o}

/* ── 그리기 ── */
const narrow=()=>ui.one||$('#vp').clientWidth<620,kOf=g=>narrow()?g:Math.floor((g+1)/2);
const cur=()=>narrow()?[ui.k]:[ui.k*2-1,ui.k*2];
let wasN=null;
function draw(){const cv=isCov();for(const[q,h]of[['#stage',cv],['#bar',cv],['#cst',!cv],['#clb',!cv],['#cbar',!cv],['#cvs',!cv],['#b-prev',cv],['#rng',cv],['#b-next',cv],['#pgo',cv],['#b-one',cv]])$(q).hidden=h;if(cv)return drawCover();
 const n=narrow();if(wasN!==null&&wasN!==n)ui.k=n?Math.max(0,ui.k*2-1):Math.floor((ui.k+1)/2);wasN=n;
 const max=n?pages.length-1:Math.floor(pages.length/2);ui.k=Math.max(0,Math.min(ui.k,max));const vis=cur().filter(g=>pages[g]);
 const right=g=>g%2===0,off=n&&right(ui.k)?-G.W:0,inn=$('#in');inn.style.left=off+'px';
 $$('.pp',inn).forEach(e=>e.remove());let h='';for(const g of cur()){const p=pages[g];h+=`<div class="pp ${right(g)?'rt':'lf'}${p?p.sl===2?' dk':'':' no'}${pk(g)===ui.sp?' psel':''}" data-g="${g}" style="left:${right(g)?G.W:0}px${pgc(g)?';background:'+pgc(g):''}">${furn(g).map(f=>`<div class="fu"${f.k?` data-k="${f.k}" title="두 번 눌러 고치기"`:''} style="${f.a==='r'?`right:${G.W-f.x}px`:`left:${f.x}px`};top:${f.b}px;transform:translate(${f.a==='c'?'-50%':0},-.85em)">${esc(f.t)}</div>`).join('')}</div>`}
 inn.insertAdjacentHTML('afterbegin',h);
 const need=new Map();for(const g of vis)if(pages[g].id&&!need.has(pages[g].id))need.set(pages[g].id,g);
 for(const[id,f]of flows)if(!need.has(id)){f.remove();flows.delete(id)}
 for(const[id,g]of need){let f=flows.get(id);const html=fronts[id]??D.ch.find(c=>c.id===id).html;
  if(!f){f=document.createElement('div');f.className='flow';f.dataset.id=id;f.spellcheck=false;if(id[0]!=='_'){f.contentEditable='true';f.setAttribute('role','textbox');f.setAttribute('aria-label','본문')}flows.set(id,f);inn.append(f)}
  if(f._h!==html){f.innerHTML=html;hydrate(f);$$('.msg',f).forEach(e=>e.contentEditable='false');$$('figure',f).forEach(e=>{e.contentEditable='false';const c=e.querySelector('figcaption');if(c)c.contentEditable='true'});f._h=html}tpFix(f);{const rk=JSON.stringify(D.rdv||0);if(f._rk!==rk||f._dvh!==f._h){window.dvHydrate?.(f);f._rk=rk;f._dvh=f._h}}
  f.style.top=G.mt+'px';f.style.left=(right(g)?G.W+G.mi:G.mo)-pages[g].c*G.P+'px'}
 const vp=$('#vp'),tw=n?G.W:G.W*2,z=+ui.zoom||(window.fitW?Math.min((vp.clientWidth-(window.fitPad||40))/tw,3):Math.min((vp.clientWidth-(window.fitPad||40))/tw,(vp.clientHeight-(window.fitPad||40))/G.H,2.2));G.z=z;
 const st=$('#stage').style;st.width=tw+'px';st.height=G.H+'px';st.transform=`scale(${z})`;$('#sizer').style.cssText=`position:relative;width:${tw*z}px;height:${G.H*z}px`;
 $('#rng').max=max;$('#rng').value=ui.k;const nums=vis.map(g=>g+1);const pn=$('#pgn');pn.max=pages.length;if(document.activeElement!==pn)pn.value=nums[0]||1;$('#pgt').textContent=`${nums.length>1?'–'+nums[1]:''} / ${pages.length}쪽`;$('#b-one').setAttribute('aria-pressed',ui.one);{const n=narrow(),o=$('#b-one'),t=n?'한쪽 보기 중 (누르면 맞쪽 보기)':'맞쪽 보기 중 (누르면 한쪽 보기)';o.querySelector('use')?.setAttribute('href',n?'#i-book':'#i-book-open');o.title=t;o.setAttribute('aria-label',t)}
 $('#tag').hidden=!cmp;mark()}
const goto=g=>{ui.k=kOf(g);hidePops();draw()};
function mark(){const ids=new Set(cur().map(g=>pages[g]?.id));$$('#tl li').forEach(l=>l.classList.toggle('cur',ids.has(l.dataset.id)))}

/* ── 차례 ── */
function toc(){if($('#toc').contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
 $('#tl').innerHTML=D.ch.map((c,i)=>{const m=M.get(c.id),hs=m.heads;const row=(h,j)=>`<div class="rw${h.l>1?' s':''}${h.off?' off':''}"><input type="text" id="t-${c.id}-${j}" data-j="${j}" value="${esc(h.t)}" aria-label="제목"><button class="ic" data-eye="${j}" title="${h.off?'차례에 넣기':'차례에서 빼기'}" aria-label="${h.off?'차례에 넣기':'차례에서 빼기'}">${icon(h.off?'eye-off':'eye')}</button><button class="pg" data-g="${c.g+h.c}" title="이 쪽으로 이동">${c.g+h.c+A().st}</button></div>`;
  return`<li data-id="${c.id}" data-i="${i}" draggable="true">${hs.length?hs.map(row).join(''):`<div class="rw"><button class="pg" data-g="${c.g}">제목 없는 장 ${c.g+A().st}</button></div>`}<div class="ops"><button data-o="up">${icon('chevron-up')}위로</button><button data-o="dn">${icon('chevron-down')}아래로</button>${i?`<button data-o="mg">${icon('combine')}앞 장에 합치기</button>`:''}<button data-o="rm">${icon('trash-2')}삭제</button></div></li>`}).join('');mark()}
const edit=(c,fn)=>{const t=document.createElement('template');t.innerHTML=c.html;fn(t.content);c.html=t.innerHTML};
const changed=()=>{paginate();draw();toc();pushSoon();saveSoon()};
$('#tl').addEventListener('input',e=>{const c=D.ch.find(c=>c.id===e.target.closest('li').dataset.id);edit(c,f=>{f.querySelectorAll('h1,h2')[e.target.dataset.j].textContent=e.target.value});changed()});
$('#tl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('li').dataset.i,c=D.ch[i];
 if(b.dataset.g)return goto(+b.dataset.g);
 if(b.dataset.eye){edit(c,f=>f.querySelectorAll('h1,h2')[b.dataset.eye].classList.toggle('nt'));return changed()}
 const o=b.dataset.o,mv=d=>{if(D.ch[i+d]){[D.ch[i],D.ch[i+d]]=[D.ch[i+d],D.ch[i]]}};push();
 if(o==='up')mv(-1);if(o==='dn')mv(1);if(o==='mg'){D.ch[i-1].html+=c.html;D.ch.splice(i,1)}if(o==='rm'){if(D.ch.length<2)return toast('마지막 남은 장은 지울 수 없습니다');D.ch.splice(i,1);toast('장을 지웠습니다. 되돌리기로 살릴 수 있습니다')}
 changed();if(o==='up'||o==='dn')goto(c.g)});
let drag;$('#tl').addEventListener('dragstart',e=>{if(e.target.tagName==='INPUT')return e.preventDefault();drag=e.target.closest('li')?.dataset.i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')});
$('#tl').addEventListener('dragover',e=>{if(drag==null)return;e.preventDefault();$$('#tl li').forEach(l=>l.classList.toggle('over',l===e.target.closest('li')))});
$('#tl').addEventListener('drop',e=>{const l=e.target.closest('li');if(drag==null||!l)return;e.preventDefault();const[c]=D.ch.splice(+drag,1);D.ch.splice(+l.dataset.i,0,c);drag=null;changed()});
$('#tl').addEventListener('dragend',()=>{drag=null;$$('.over').forEach(l=>l.classList.remove('over'))});
$('#b-add').onclick=()=>{const c={id:uid(),html:'<h1>새 장</h1><p class="n">여기에 글을 쓰십시오.</p>'};D.ch.push(c);changed();goto(c.g)};

/* ── 컨트롤 패널 ── */
const num=(v,st)=>+(+v).toFixed(st<.01?3:st<1?2:0);
function ctlRow([k,l,a,b,st,u],v,pre){const id=pre+k,w=h=>`<div class="ct w"><label for="${id}">${l}</label>${h}</div>`;
 if(a==='s'&&b!==fontOpt)return w(`<select id="${id}" data-k="${k}">${b.map(([o,x])=>`<option value="${o}"${v===o?' selected':''}>${x}</option>`).join('')}</select>`);
 if(a==='b')return w(`<input id="${id}" data-k="${k}" type="checkbox"${v?' checked':''}>`);
 if(a==='c')return w(`<input id="${id}" data-k="${k}" type="color" value="${v}">`);
 if(a==='p')return w(`<button id="${id}" class="cw" data-pk="${k}" style="background:${v}" aria-label="${l} 고르기"></button>`);
 if(a==='s'&&b===fontOpt)return w(`<select id="${id}" data-k="${k}">${b.map(([o,x])=>`<option value="${esc(o)}"${v===o?' selected':''}>${esc(x)}</option>`).join('')}<option value="__up">+ 내 글꼴 올리기…</option></select>`);
 return`<div class="ct"><label for="${id}">${l}${u?` (${u})`:''}</label><input id="${id}" data-k="${k}" type="range" min="${a}" max="${b}" step="${st}" value="${v}"><input id="${id}-n" data-k="${k}" type="number" min="${a}" max="${b}" step="${st}" value="${num(v,st)}" aria-label="${l} 숫자"></div>`}
function panel(){const s=A(),open=$$('#ctl details').map(d=>d.open),grp=([t,cs],gi)=>`<details ${gi<2?'open':''}${t.startsWith('머리글')?' id="hfg"':''}><summary>${t}</summary><div class="g">${t.startsWith('머리글')?hfHtml():''}${cs.map(d=>ctlRow(d,s[d[0]],'s-')).join('')}</div></details>`;$('#ctl').innerHTML=`<details open><summary>책 정보</summary><div class="g">${[['title','제목'],['sub','부제'],['author','지은이']].map(([k,l])=>`<div class="ct w"><label for="m-${k}">${l}</label><input id="m-${k}" type="text" data-m="${k}" value="${esc(D[k]||'')}"></div>`).join('')+TPOS.map(d=>ctlRow(d,s[d[0]],'s-')).join('')}</div></details>${grp(GROUPS[0],0)}<details open><summary>선택한 쪽</summary><div class="g" id="pgsel"></div></details>${grp(GROUPS[1],1)}<details><summary>글 찾아 바꾸기</summary><div class="g" id="frp"></div></details><details><summary>캐릭터와 스탠딩</summary><div class="g" id="spl"></div></details><details><summary>판정 꾸미기</summary><div class="g" id="rdvp"></div></details>`+GROUPS.slice(2).map((g,i)=>grp(g,i+2)).join('')+'<details><summary>내 글꼴</summary><div class="g" id="myf"></div></details>';myFonts();pgUI();spUI();frUI();window.rdvUI?.();
 if(open.length)$$('#ctl details').forEach((d,i)=>d.open=open[i]);presets();$('#ttl').value=D.title}
function presets(){const j=JSON.stringify(D.S),all={...PRE,...ui.presets};$('#ps').innerHTML=Object.entries(all).map(([n,p])=>{const m=mk(p),on=JSON.stringify(m)===j;return`<li class="${on?'on':''}"><button data-p="${esc(n)}" aria-current="${on}"><span class="pn">${esc(n)}</span><small>${esc(SIZES[m.size]?.[0].split(' ')[0]||'')} · ${esc(FONTS[m.fb]?.[0]||'')} ${m.fs}pt</small></button>${PRE[n]?'':`<button class="x" data-del="${esc(n)}" aria-label="${esc(n)} 스타일 삭제">${icon('x')}</button>`}</li>`}).join('')}
let rf;const relaySoon=()=>{cancelAnimationFrame(rf);rf=requestAnimationFrame(relay)};
$('#ctl').addEventListener('input',e=>{const t=e.target;if(t.dataset.hf){D.hf={...HF0,...D.hf,[t.dataset.hf]:t.value.slice(0,80)};draw();pushSoon();saveSoon();return}if(t.dataset.m){D[t.dataset.m]=t.value;$('#ttl').value=D.title;changed();return}
 const k=t.dataset.k;if(!k)return;let v=t.type==='checkbox'?t.checked:t.type==='range'||t.type==='number'?+t.value:t.value;
 if(t.type==='number'){if(t.value===''||!isFinite(v))return;v=Math.max(+t.min,Math.min(+t.max,v))}
 if(cmp){cmp=false;D.S[k]=v;panel()}else D.S[k]=v;
 const r=$('#s-'+k),n=$('#s-'+k+'-n');if(n){if(t!==r)r.value=v;if(t!==n)n.value=num(v,+n.step)}relaySoon();presets();pushSoon();saveSoon()});
$('#ps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del){delete ui.presets[b.dataset.del];presets();return saveSoon()}push();cmp=false;D.S=mk(PRE[b.dataset.p]||ui.presets[b.dataset.p]);panel();relay();push();saveSoon()});
$('#b-ps').onclick=()=>{const n=$('#pn').value.trim();if(!n)return toast('스타일 이름을 먼저 적어 주십시오');if(PRE[n])return toast('기본 스타일과 다른 이름을 써 주십시오');ui.presets[n]={...D.S};$('#pn').value='';presets();save();toast(`'${n}' 작성 스타일을 저장했습니다`)};
const setCmp=v=>{if(cmp===v)return;cmp=v;panel();relay()};
$('#ttl').oninput=e=>{D.title=e.target.value;const m=$('#m-title');if(m)m.value=D.title;changed()};

/* ── 본문 편집 ── */
const flowOf=n=>(n?.nodeType===1?n:n?.parentElement)?.closest?.('#in .flow[contenteditable]');
const blockOf=n=>{const f=flowOf(n);if(!f)return null;while(n&&n.parentNode!==f)n=n.parentNode;return n?.nodeType===1?n:null};
function serial(f){const c=f.cloneNode(true);$$('img[data-a]',c).forEach(i=>i.removeAttribute('src'));$$('figure,figcaption,.msg,.dvd',c).forEach(e=>e.removeAttribute('contenteditable'));$$('.dvg',c).forEach(e=>e.remove());$$('.sel',c).forEach(e=>e.classList.remove('sel'));return c.innerHTML}
function sync(f){if(!f)return;if(!f.firstElementChild)f.innerHTML='<p class="n"><br></p>';const c=D.ch.find(c=>c.id===f.dataset.id);c.html=f._h=serial(f);saveSoon();pushSoon()}
let eT;const settle=()=>{clearTimeout(eT);eT=setTimeout(()=>{const g0=pages.length;paginate();draw();toc();follow()},220)};
function follow(){const s=getSelection();if(!s.rangeCount||!flowOf(s.anchorNode))return;const f=flowOf(s.anchorNode),r=s.getRangeAt(0).cloneRange();r.collapse(false);let b=r.getClientRects()[0]||blockOf(s.anchorNode)?.getClientRects()[0];if(!b)return;
 const c=Math.floor(((b.left-f.getBoundingClientRect().left)/G.z+2)/G.P),g=pages.findIndex(p=>p.id===f.dataset.id&&p.c===c);if(g>=0&&!cur().includes(g)){ui.k=kOf(g);draw()}}
$('#in').addEventListener('input',e=>{const f=flowOf(e.target);if(f){sync(f);settle()}});
$('#in').addEventListener('paste',e=>{e.preventDefault();const im=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(im)return addImage(im);document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))});
$('#in').addEventListener('keyup',e=>{if(/Arrow|Page|Home|End/.test(e.key))follow()});
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount||!flowOf(s.anchorNode))return;lastR=s.getRangeAt(0).cloneRange();fsShow();
 const b=blockOf(s.anchorNode);if(b)$('#f-kind').value=b.tagName==='P'?['r','o','l','n'].find(k=>b.classList.contains(k))||'n':b.tagName==='FIGURE'?'n':b.tagName.toLowerCase();
 for(const[i,c]of[['bold','bold'],['italic','italic'],['under','underline']])$('#b-'+i).classList.toggle('on',document.queryCommandState(c))});
function sel(){if(!lastR||!flowOf(lastR.startContainer)){toast('책 본문에서 글을 먼저 선택해 주십시오');return null}const f=flowOf(lastR.startContainer);f.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();s.addRange(lastR);return f}
const cmd=(c,v,css=false)=>{const f=sel();if(!f)return;document.execCommand('styleWithCSS',false,css);document.execCommand(c,false,v);sync(f);settle()};
// 선택 범위 안의 글자 노드를 하나씩 돌려준다
function texts(){const r=lastR,f=sel();if(!f)return null;if(r.collapsed){toast('꾸밀 글을 먼저 선택해 주십시오');return null}
 const root=r.commonAncestorContainer.nodeType===3?r.commonAncestorContainer.parentNode:r.commonAncestorContainer,w=document.createTreeWalker(root,4),o=[];let n;while(n=w.nextNode())if(r.intersectsNode(n))o.push(n);
 const{startContainer:sc,startOffset:so,endContainer:ec,endOffset:eo}=r;const out=[];for(let t of o){let a=t===sc?so:0,b=t===ec?eo:t.length;if(b<=a)continue;if(b<t.length)t.splitText(b);if(a)t=t.splitText(a);if(t.data.trim())out.push(t)}return{f,out}}
function styled(fn){const t=texts();if(!t)return;const ns=t.out.map(n=>{const p=n.parentNode;let s;if(p.tagName==='SPAN'&&p.childNodes.length===1&&!p.className)s=p;else{s=document.createElement('span');n.replaceWith(s);s.append(n)}fn(s.style);return s});reselect(ns);sync(t.f);settle()}
function reselect(ns){if(!ns.length)return;const r=document.createRange();r.setStartBefore(ns[0]);r.setEndAfter(ns.at(-1));lastR=r;const s=getSelection();s.removeAllRanges();s.addRange(r)}

/* 텍스트 연출 */
const FX=[['shake','떨림'],['wave','물결'],['fade','흐려짐'],['blur','번짐'],['glitch','글리치'],['gap','벌리기'],['loud','외침'],['soft','속삭임'],['redact','먹칠'],['dot','방점']],PER={shake:1,wave:1,fade:1};
function fxHtml(k,t){if(!PER[k])return`<span class="fx ${k}">${esc(t)}</span>`;const N=[...t.replace(/\s/g,'')].length;let i=0;
 return`<span class="fx ${k}">`+t.split(/(\s+)/).map(w=>!w?'':/^\s/.test(w)?w:`<span class="w">`+[...w].map(c=>{const a=k==='shake'?Math.sin(i*12.9898)*.9:k==='wave'?Math.sin(i*.8):i/Math.max(1,N-1),b=Math.cos(i*78.233)*.9;i++;return`<span class="k" style="--a:${a.toFixed(2)};--b:${b.toFixed(2)}">${esc(c)}</span>`}).join('')+'</span>').join('')+'</span>'}
const unfx=e=>{const t=document.createTextNode(e.textContent);e.replaceWith(t);return t};
$('#fxp').innerHTML='<h3>선택한 글에</h3>'+FX.map(([k,n])=>`<button data-fx="${k}">${fxHtml(k,n)}</button>`).join('')+'<button data-fx="" class="full">연출 지우기</button><h3>문단 전체에</h3><button data-solo="1" class="full">한 쪽 독백 (이 문단만 한 쪽에)</button><button data-solo="2" class="full">암전 (검은 쪽에 한 문장)</button><button data-solo="0" class="full">문단 연출 지우기</button><h3>블록 넣기</h3><button data-msg="1" class="full">메시지 대화 (카톡, DM, 아이메시지)</button>';
$('#fxpop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.msg){hidePops();return msgOpen()}
 if(b.dataset.solo!=null){const f=sel(),p=f&&blockOf(lastR.startContainer);if(!p||p.tagName!=='P')return;p.classList.toggle('solo',b.dataset.solo>0);p.classList.toggle('dark',b.dataset.solo==='2');sync(f);hidePops();return settle()}
 const k=b.dataset.fx;const inside=lastR&&(lastR.startContainer.nodeType===1?lastR.startContainer:lastR.startContainer.parentElement)?.closest('.fx');
 if(inside&&(lastR.collapsed||inside.contains(lastR.endContainer))){const f=sel(),same=inside.classList.contains(k),t=unfx(inside);if(k&&!same){const s=document.createElement('template');s.innerHTML=fxHtml(k,t.data);const n=s.content.firstChild;t.replaceWith(n);reselect([n])}else reselect([t]);sync(f);hidePops();return settle()}
 const t=texts();if(!t)return;const seen=new Set(),ns=[];for(const n of t.out){if(!n.isConnected)continue;const o=n.parentElement.closest('.fx');if(o){if(!seen.has(o)){seen.add(o);const x=unfx(o);if(k){const s=document.createElement('template');s.innerHTML=fxHtml(k,x.data);const y=s.content.firstChild;x.replaceWith(y);ns.push(y)}else ns.push(x)}continue}
  if(!k)continue;const s=document.createElement('template');s.innerHTML=fxHtml(k,n.data);const y=s.content.firstChild;n.replaceWith(y);ns.push(y)}
 reselect(ns);sync(t.f);hidePops();settle()});

/* 문단 종류 */
$('#f-kind').onchange=e=>{const k=e.target.value,f=sel();if(!f)return;const a=blockOf(lastR.startContainer),z=blockOf(lastR.endContainer)||a,bs=[];for(let b=a;b;b=b.nextElementSibling){bs.push(b);if(b===z)break}
 for(const b of bs){if(b.tagName==='FIGURE')continue;const n=document.createElement(k[0]==='h'?k:'p');const nm=b.querySelector(':scope>.nm');if(k[0]==='h'||k==='n'){nm?.remove();b.querySelector(':scope>.av')?.remove()}n.className=k[0]==='h'?'':(k==='o'?'l o':k)+[...b.classList].filter(c=>k==='n'?/^s-/.test(c):/^(s-|c$)/.test(c)).map(c=>' '+c).join('');
  n.append(...b.childNodes);if((k==='l'||k==='o'||k==='r')&&!n.querySelector('.nm')){const x=document.createElement('b');x.className='nm';x.textContent=D.sp[[...n.classList].find(c=>/^s-/.test(c))?.slice(2)]?.n||'이름';n.prepend(x);if(k!=='r')n.prepend(Object.assign(document.createElement('span'),{className:'av'}))}b.replaceWith(n);const r=document.createRange();r.selectNodeContents(n);r.collapse(false);lastR=r}
 sel();sync(f);settle()};
fontUI();$('#fontf').onchange=e=>{const f=e.target.files[0];e.target.value='';fontFile(f)};{const d=$('#fdrop');d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');d.ondrop=e=>{e.preventDefault();d.classList.remove('over');fontFile(e.dataTransfer.files[0])}}$('#d-font').addEventListener('close',()=>upSel=null);
$('#ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.fup!=null){upSel=null;$('#d-font').showModal()}if(b.dataset.fdel){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말 지우기';b.classList.add('on');return}dropFont(b.dataset.fdel)}});
$('#f-font').onchange=e=>{const v=e.target.value;styled(s=>s.fontFamily=v?v+',GB,JP':'')};
$('#f-size').onchange=e=>{const v=parseFloat(e.target.value);styled(s=>s.fontSize=v>0?Math.min(72,Math.max(4,v))+'pt':'');fsShow()};
/* 손가락 화면: 브라우저가 그리는 datalist 목록은 키보드 위로 길게 넘쳐서, 스크롤되는 작은 크기 목록을 따로 띄운다 */
if(matchMedia('(pointer:coarse)').matches){const i=$('#f-size'),dl=$('#f-sizes');i.removeAttribute('list');
 const b=document.createElement('button');b.id='b-fsz';b.type='button';b.title='글 크기 목록';b.setAttribute('aria-label','글 크기 목록');b.setAttribute('aria-expanded','false');b.innerHTML=icon('chevron-down');i.after(b);
 const p=document.createElement('div');p.id='fszpop';p.hidden=true;p.setAttribute('role','listbox');p.setAttribute('aria-label','글 크기 (pt)');
 p.innerHTML=[...dl.options].map(o=>`<button type="button" role="option" data-v="${o.value}">${o.value}</button>`).join('')+'<button type="button" role="option" data-v="" class="w">본문 크기</button>';document.body.append(p);
 const close=()=>{p.hidden=true;b.setAttribute('aria-expanded','false')};
 for(const e of[b,p])e.addEventListener('pointerdown',x=>x.preventDefault());
 b.onclick=()=>{if(!p.hidden)return close();p.hidden=false;b.setAttribute('aria-expanded','true');const r=i.getBoundingClientRect();
  p.style.top=r.bottom+4+'px';p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left))+'px';p.style.maxHeight=Math.max(120,innerHeight-r.bottom-16)+'px'};
 p.onclick=e=>{const o=e.target.closest('[data-v]');if(!o)return;i.value=o.dataset.v;i.dispatchEvent(new Event('change'));close()};
 document.addEventListener('pointerdown',e=>{if(!p.hidden&&!p.contains(e.target)&&!b.contains(e.target))close()});addEventListener('resize',close)}
/* 선택한 글의 지금 크기를 pt로 보여 줌 */
const fsShow=()=>{const i=$('#f-size');if(!i||document.activeElement===i||!lastR)return;let n=lastR.startContainer;if(n.nodeType===1)n=n.childNodes[lastR.startOffset]||n;const e=n.nodeType===1?n:n.parentElement;i.value=e?Math.round(parseFloat(getComputedStyle(e).fontSize)*7.5)/10:''};
const on=(i,f)=>$('#b-'+i).onclick=f;$('#bar').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});$$('.pop').forEach(p=>p.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()}));
on('bold',()=>cmd('bold'));on('italic',()=>cmd('italic'));on('under',()=>cmd('underline'));
const align=v=>{const f=sel();if(!f)return;let b=blockOf(lastR.startContainer);const z=blockOf(lastR.endContainer)||b;for(;b;b=b.nextElementSibling){b.style.textAlign=b.style.textAlign===v?'':v;if(b===z)break}sync(f);settle()};
on('left',()=>align('left'));on('center',()=>align('center'));on('right',()=>align('right'));
on('clear',()=>{const t=texts();if(!t)return;const seen=new Set();for(const n of t.out){const o=n.isConnected&&n.parentElement.closest('.fx');if(o&&!seen.has(o)){seen.add(o);unfx(o)}}sel();document.execCommand('removeFormat');sync(t.f);settle()});
on('split',()=>{const f=sel();if(!f)return;const b=blockOf(lastR.startContainer);if(!b||!b.previousElementSibling)return toast('장의 첫 문단에서는 나눌 수 없습니다');push();const rest=[];for(let x=b;x;x=x.nextElementSibling)rest.push(x);const d=document.createElement('div');if(rest[0].tagName!=='H1')d.innerHTML='<h1>새 장</h1>';d.append(...rest);const c={id:uid(),html:serial(d)};sync(f);D.ch.splice(D.ch.findIndex(x=>x.id===f.dataset.id)+1,0,c);changed();goto(c.g);toast('새 장으로 나눴습니다. 왼쪽 차례에서 제목을 고칠 수 있습니다')});

/* 색 팔레트 */
const PAL='#1d1a1c #5c5358 #9a8f95 #ffffff #8c1d18 #c0341d #e8663c #f2a65a #7a4b12 #b8860b #e0b62f #ffe27a #2f5d34 #4c8c4a #8fbf6a #cfe8b4 #0f4c5c #1f7a8c #6bb6c4 #c9e8ee #1f2f6b #3a5bbf #7d9be8 #d3defa #4a2560 #7b3f98 #b483cc #ead6f3 #7a1f4a #c2417c #ea8fb3 #fbd9e5'.split(' ');let cpm='color';
const sws=a=>a.map(c=>`<button data-c="${c}" style="background:${c}" title="${c}" aria-label="색 ${c}"></button>`).join('');
function pickColor(m,b){cpm=m;const f=typeof m==='function';$('#cpx').hidden=f;$('#cph').textContent=f?'색 고르기':m==='color'?'글자 색':'형광펜 색';$('#sw1').innerHTML=sws(PAL);$('#sw2').innerHTML=sws([...new Set(Object.values(D.sp).map(s=>okHex(s.c)))].slice(0,16));showPop('#cp',b)}
const paint=c=>{const m=cpm;if(typeof m==='function'){m(c);return hidePops()}$(m==='color'?'#swc':'#swh').style.background=c||'transparent';styled(s=>s[m==='color'?'color':'backgroundColor']=c);hidePops()};
$('#cp').addEventListener('click',e=>{const c=e.target.dataset?.c;if(c){$('#cpi').value=c;paint(c)}});$('#cpa').onclick=()=>paint($('#cpi').value);$('#cpx').onclick=()=>paint('');
on('color',e=>pickColor('color',e.currentTarget));on('hl',e=>pickColor('hl',e.currentTarget));on('fx',e=>showPop('#fxpop',e.currentTarget));
function showPop(id,b){const p=$(id),was=!p.hidden;hidePops();if(was)return;p.hidden=false;const r=b.getBoundingClientRect(),q=p.getBoundingClientRect();p.style.left=Math.max(12,Math.min(r.left,innerWidth-q.width-12))+'px';p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-q.height-8))+'px'}
function hidePops(){$$('.pop').forEach(p=>p.hidden=true);$$('.sel').forEach(e=>e.classList.remove('sel'))}
addEventListener('pointerdown',e=>{if(!e.target.closest('.pop,#bar,figure'))hidePops()});

/* 이미지 */
async function shrink(blob,max=2000){const u=URL.createObjectURL(blob),i=new Image;i.src=u;try{await i.decode()}finally{URL.revokeObjectURL(u)}const w0=i.naturalWidth||1200,h0=i.naturalHeight||760,k=Math.min(1,max/Math.max(w0,h0)),c=document.createElement('canvas');c.width=Math.round(w0*k);c.height=Math.round(h0*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const png=/png|webp|gif/.test(blob.type);
 return{b:await new Promise(r=>c.toBlob(r,png?'image/png':'image/jpeg',.9)),w:c.width,h:c.height}}
const figHtml=(id,a,cap='',w=100)=>`<figure data-al="c" style="--w:${w}%;--ar:${(a.w/a.h).toFixed(4)}"><img data-a="${id}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`;
async function addImage(file,at){try{const a=await shrink(file),id='a'+uid();D.assets[id]=a;let f=at?flowOf(at):lastR&&flowOf(lastR.startContainer),b=f&&blockOf(at||lastR.startContainer);
 if(!f){const p=cur().map(g=>pages[g]).find(p=>p?.id&&p.id[0]!=='_');if(!p)return toast('본문이 있는 쪽을 먼저 열어 주십시오');f=flows.get(p.id)}
 const h=figHtml(id,a);if(b)b.insertAdjacentHTML('afterend',h);else f.insertAdjacentHTML('beforeend',h);sync(f);f._h=null;paginate();draw();toc();toast('이미지를 넣었습니다. 누르면 크기와 위치를 바꿀 수 있습니다')}catch{toast('이 이미지는 열 수 없습니다. PNG나 JPG로 다시 시도해 주십시오')}}
on('img',()=>$('#imgf').click());$('#imgf').onchange=e=>{if(e.target.files[0])addImage(e.target.files[0]);e.target.value=''};
let fig;$('#in').addEventListener('click',e=>{const t=e.target.closest('.te');if(t)return goto(+t.dataset.g);const g=e.target.closest('figure');if(!g||e.target.closest('figcaption'))return;hidePops();fig=g;const w=parseFloat(g.style.getPropertyValue('--w'))||100;$('#iw').value=w;$('#iwo').textContent=w+'%';showPop('#impop',g);g.classList.add('sel')});
const figDone=()=>{const f=flowOf(fig);sync(f);settle()};
$('#iw').oninput=e=>{fig.style.setProperty('--w',e.target.value+'%');$('#iwo').textContent=e.target.value+'%';figDone()};
for(const[b,v]of[['il','l'],['ic','c'],['ir','r']])on(b,()=>{fig.dataset.al=v;figDone()});
on('iup',()=>{const p=fig.previousElementSibling;if(p){p.before(fig);figDone()}});on('idn',()=>{const p=fig.nextElementSibling;if(p){p.after(fig);figDone()}});on('idel',()=>{const f=flowOf(fig);fig.remove();hidePops();sync(f);settle()});
$('#vp').addEventListener('dragover',e=>e.preventDefault());$('#vp').addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f)return;if(f.type.startsWith('image/')&&isCov())coverImage(f,'item');else if(f.type.startsWith('image/'))addImage(f,flowOf(e.target)?e.target:null);else openFile(f)});

/* ── 코코포리아 로그 읽기 ── */
const lines=e=>{const c=e.cloneNode(true);c.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return c.textContent.replace(/\r/g,'').split('\n').map(s=>s.trim()).join('\n').trim()};
function parseLog(html){const d=new DOMParser().parseFromString(html,'text/html'),out=[],av={};
 for(const s of d.querySelectorAll('style'))for(const m of s.textContent.matchAll(/\.avatar-image-([\w-]+)\s*\{[^}]*?url\(\s*["']?(data:image\/[^"')\s]+)/gi))av[m[1]]=m[2];
 const arts=d.querySelectorAll('article.message');
 for(const a of arts){const q=s=>a.querySelector(s),sp=q('.speaker'),r=q('.roll-result'),t=q('.message-text'),tm=q('time'),ac=[...(q('.avatar')?.classList||[])].map(c=>c.match(/^avatar-image-(.+)/)?.[1]).find(Boolean);
  out.push({tab:(q('.channel-name')?.textContent||a.dataset.channel||'main').trim().replace(/^\[|\]$/g,'').trim(),ch:a.dataset.channel,n:(sp?.textContent||'').trim(),c:okHex(sp?.style.getPropertyValue('--speaker-color')||sp?.style.color),t:t?lines(t):'',roll:r&&{t:lines(r).replace(/^[＞>→\s]+/,''),bad:/fail|fumble/.test(r.className)||(!/success|critical/.test(r.className)&&/실패|失敗|펌블|ファンブル/.test(r.textContent))},at:Date.parse(tm?.getAttribute('datetime')||''),av:ac&&av[ac]?ac:null})}
 if(!arts.length)for(const p of d.querySelectorAll('p')){const s=[...p.children].filter(e=>e.tagName==='SPAN');if(s.length<3)continue;const m={tab:s[0].textContent.trim().replace(/^\[|\]$/g,'').trim(),n:s[1].textContent.trim(),c:okHex((p.getAttribute('style')||'').match(/color:\s*(#[0-9a-f]{3,6})/i)?.[1]),t:lines(s[2]),at:NaN};
  const i=m.t.search(/\s*[＞→]\s*[^＞→]*$/);if(i>0&&/\d*[dD]\d+|CCB?|RES|成功|失敗|성공|실패/.test(m.t)){const r=m.t.slice(i).replace(/^[\s＞→]+/,'');m.roll={t:r,bad:/失敗|실패|ファンブル|펌블/.test(r)};m.t=m.t.slice(0,i)}out.push(m)}
 let title=(d.querySelector('.log-title')?.textContent||d.title||'').replace(/\s*\[[^\]]*\]\s*$/,'').trim();if(/^ccfolia\s*-\s*logs$/i.test(title))title='';
 return{title,msgs:out.filter(m=>m.t||m.roll),av}}
const nl=s=>esc(s).replace(/\n/g,'<br>');
function bookFrom(msgs,{title,sub='',author='',narr='',split='time'}){const sp={},ids={};let ch=[],cur=null,prev=null,cnt=0;const sid=m=>ids[m.n]??=(sp[Object.keys(sp).length]={n:m.n,c:m.c,av:m.av},Object.keys(sp).length-1);
 const list=split==='tab'?[...new Set(msgs.map(m=>m.tab))].flatMap(t=>msgs.filter(m=>m.tab===t)):msgs;
 for(const m of list){const brk=!cur||cnt>=300||(split==='time'&&m.at-prev?.at>108e5)||(split==='tab'&&m.tab!==prev.tab);
  if(brk){cur={id:uid(),h:[`<h1>${split==='tab'&&m.tab!==prev?.tab?esc(m.tab):ch.length+1+'장'}</h1>`]};ch.push(cur);cnt=0;prev=null}
  const k=sid(m);if(m.av&&!sp[k].av)sp[k].av=m.av;const side=/雑談|잡담|other/i.test(m.tab)||m.ch==='other',same=prev&&prev.n===m.n&&!prev.nar&&prev.side===side&&!prev.roll&&!m.roll;m.nar=m.n===narr&&!m.roll;m.side=side;
  const nm=`<span class="av"></span><b class="nm">${esc(m.n)}</b>`;
  if(m.nar)m.t.split(/\n+/).forEach((t,i)=>cur.h.push(`<p class="n s-${k}${i?' nj':''}${side?' oz':''}">${esc(t)}</p>`));
  else if(m.roll)cur.h.push(`<p class="r s-${k}"><b class="nm">${esc(m.n)}</b>${nl(m.t)} <span class="${m.roll.bad?'ng':'ok'}">${nl(m.roll.t)}</span></p>`);
  else cur.h.push(`<p class="l s-${k}${same?' c':''}${side?' o':''}">${nm}${nl(m.t)}</p>`);
  prev=m;cnt++}
 return{v:1,id:uid(),title,sub,author,sp,assets:{},ch:ch.map(c=>({id:c.id,html:c.h.join('')})),S:mk(),base:mk(PRE['로그 원본'])}}
let IMP;async function openFile(f){hidePops();try{const t=await f.text();if(/\.json$/i.test(f.name))return await openBackup(t);IMP=parseLog(t);if(!IMP.msgs.length)return toast('이 파일에서 대화를 찾지 못했습니다. 코코포리아의 로그 출력으로 받은 html인지 확인해 주십시오');
 const tabs={},ns={};for(const m of IMP.msgs){(tabs[m.tab]??={n:0,ch:m.ch}).n++;ns[m.n]=(ns[m.n]||0)+1}
 $('#d-open').close();$('#im-s').textContent=`${f.name}에서 메시지 ${IMP.msgs.length.toLocaleString()}개, 캐릭터 ${Object.keys(ns).length}명을 찾았습니다. 지금 편집 중인 책은 '로그 불러오기' 목록에 그대로 남습니다.`;
 $('#im-t').value=IMP.title||f.name.replace(/\.html?$/i,'').replace(/\s*\[[^\]]*\]$/,'');$('#im-tabs').innerHTML=Object.entries(tabs).map(([t,x],i)=>`<label><input type="checkbox" id="im-tab${i}" value="${esc(t)}"${/雑談|잡담|other/i.test(t)||x.ch==='other'?'':' checked'}>${esc(t)} (${x.n.toLocaleString()}개)</label>`).join('');
 const o=Object.entries(ns).sort((a,b)=>b[1]-a[1]),g=o.find(([n])=>/^(kp|gm|dm|마스터|키퍼|나레이션|내레이션|지문)$/i.test(n)||!n);$('#im-n').innerHTML='<option value="">없음 (모두 대사로)</option>'+o.map(([n,c])=>`<option value="${esc(n)}"${g&&g[0]===n&&n?' selected':''}>${esc(n||'(이름 없음)')} (${c})</option>`).join('');
 $('#im-c').value=IMP.msgs.some(m=>m.at)?'time':'none';$('#d-imp').showModal()}catch(e){console.error(e);toast('파일을 읽지 못했습니다')}}
$('#im-go').onclick=async()=>{const tabs=new Set($$('#im-tabs input:checked').map(i=>i.value)),ms=IMP.msgs.filter(m=>tabs.has(m.tab));if(!ms.length)return toast('담을 탭을 하나 이상 골라 주십시오');await save();
 const b=bookFrom(ms,{title:$('#im-t').value.trim()||'제목 없는 책',sub:'세션 로그북',narr:$('#im-n').value,split:$('#im-c').value});b.S=mk(D.S);
 for(const s of Object.values(b.sp)){if(!s.av)continue;try{const bl=dataBlob(IMP.av[s.av]),u=URL.createObjectURL(bl),i=new Image;i.src=u;await i.decode();const c=document.createElement('canvas'),q=Math.min(i.naturalWidth,i.naturalHeight);c.width=c.height=200;c.getContext('2d').drawImage(i,(i.naturalWidth-q)/2,0,q,q,0,0,200,200);URL.revokeObjectURL(u);const id='a'+uid();b.assets[id]={b:await new Promise(r=>c.toBlob(r,'image/png')),w:200,h:200};s.a=id}catch{}delete s.av}
 $('#d-imp').close();load(b);save();toast(`${b.ch.length}개 장, ${pages.length}쪽으로 옮겼습니다`)};
function dataBlob(u){const[h,b]=u.split(','),m=h.match(/data:([^;]+)/)[1],s=/base64/.test(h)?atob(b):decodeURIComponent(b);return new Blob([Uint8Array.from(s,c=>c.charCodeAt(0))],{type:m})}
const toData=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});

/* 백업 */
/* 백업 속 글은 남이 만든 것일 수 있어 태그, 속성, 스타일 값을 허용한 것만 남긴다. 메시지와 구분선은 자료를 검사한 뒤 새로 그린다 */
const CSSOK=/^(color|background-color|font-(size|family|weight|style)|text-(align|decoration|decoration-line|indent)|letter-spacing|line-height|--[a-z]{1,3})$/,CSSBAD=/[\\@{}<>]|(url|image|set|src|element|expression|attr|var)\s*\(/i;
function clean(h){const t=document.createElement('template');t.innerHTML=DOMPurify.sanitize(h,{ALLOWED_TAGS:['p','h1','h2','b','strong','i','em','u','span','br','figure','figcaption','img','font','div'],ALLOWED_ATTR:['class','style','data-a','data-al','data-m','data-d','alt','color'],ALLOW_DATA_ATTR:false,ALLOW_ARIA_ATTR:false});
 for(const e of t.content.querySelectorAll('[style]')){const o=[];for(const k of e.style){const v=e.style.getPropertyValue(k);if(CSSOK.test(k)&&v.length<200&&!CSSBAD.test(v))o.push([k,v])}e.removeAttribute('style');for(const[k,v]of o)e.style.setProperty(k,v)}
 const re=(q,k,f)=>{for(const e of t.content.querySelectorAll(q)){let n=null;try{n=f(JSON.parse(e.dataset[k]))}catch{}if(n)e.replaceWith(n);else e.remove()}};
 re('.msg','m',d=>msgEl(okMsg(d)));re('.dvd','d',d=>dvEl(okDv(d)));
 for(const e of t.content.querySelectorAll('[data-m],[data-d]'))if(!e.matches('.msg,.dvd')){e.removeAttribute('data-m');e.removeAttribute('data-d')}
 return t.innerHTML}
async function openBackup(t){const j=JSON.parse(t);if(j.kind!=='logbook'||!Array.isArray(j.ch)||!j.ch.length)return toast('로그북 백업 파일이 아닙니다');await save();
 for(const[k,f]of Object.entries(j.fonts||{}).slice(0,30))if(/^U\w{6,20}$/.test(k)&&!CF[k]&&typeof f?.d==='string'&&/^data:[\w/+.-]*;base64,/.test(f.d))await storeFont(dataBlob(f.d),String(f.n||'내 글꼴').slice(0,60),k).catch(()=>{});
 const okS=s=>{const o=mk();for(const k in DEF)if(typeof s?.[k]===typeof DEF[k]&&(typeof s[k]!=='string'||/^#[0-9a-f]{6}$|^\w{1,24}$/i.test(s[k])))o[k]=s[k];if(!SIZES[o.size])o.size='sin';for(const k of['fb','fn','fh'])if(!FONTS[o[k]])o[k]='GB';return o};
 const b={v:1,id:uid(),title:String(j.title||''),sub:String(j.sub||''),author:String(j.author||''),sp:{},assets:{},ch:j.ch.map(c=>({id:uid(),html:clean(String(c.html))})),S:okS(j.S),base:okS(j.base)};
 for(const[k,s]of Object.entries(j.sp||{}))if(/^\d+$/.test(k))b.sp[k]={n:String(s.n),c:okHex(s.c),a:/^a\w+$/.test(s.a)?s.a:undefined};
 for(const[k,a]of Object.entries(j.assets||{}))if(/^a\w+$/.test(k)&&/^data:image\/(png|jpeg);/.test(a.d))b.assets[k]={b:dataBlob(a.d),w:+a.w||1,h:+a.h||1};
 b.hf=Object.fromEntries(Object.keys(HF0).map(k=>[k,typeof j.hf?.[k]==='string'?j.hf[k].slice(0,80):HF0[k]]));b.pgc=Object.fromEntries(Object.entries(j.pgc&&typeof j.pgc==='object'?j.pgc:{}).filter(([k,v])=>/^[\w:]{1,40}$/.test(k)&&/^#[0-9a-f]{6}$/i.test(v)).slice(0,3000));if(j.rdv&&typeof j.rdv==='object')b.rdv=okDv(j.rdv);if([1,2,3,4].includes(j.cyv))b.cyv=j.cyv;b.cover=okCover(j.cover,b.assets);b.cbase=okCover(j.cbase,b.assets);
 $('#d-open').close();load(b);save();toast('백업한 책을 열었습니다')}
const dlP=(async()=>{try{return await window.claude?.use?.('downloads')}catch{return null}})();
async function saveFile(name,blob){const dl=window.claude?.use?await dlP:null;if(dl){try{await dl.save({filename:name,data:blob});return true}catch(e){toast(e.code==='declined'?'저장을 취소했습니다':'여기서는 파일을 저장할 수 없습니다 ('+(e.code||'오류')+')');return false}}
 if(window.claude?.use){toast('이 화면에서는 파일 저장을 쓸 수 없습니다. claude.ai에서 페이지를 직접 열어 주십시오');return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return true}
const fname=x=>(D.title||'로그북').replace(/[\\/:*?"<>|]/g,' ').trim()+x;
on('bak',async()=>{const as={};for(const[k,a]of Object.entries(D.assets))as[k]={d:await toData(a.b),w:a.w,h:a.h};const{title,sub,author,sp,ch,S,base,cover,cbase,pgc,hf,rdv,cyv}=D,used=JSON.stringify({ch,S,base,cover,cbase}),fonts={};for(const k in CF)if(used.includes(k))fonts[k]={n:CF[k].n,d:await toData(CF[k].b)};await saveFile(fname(' 백업.json'),new Blob([JSON.stringify({kind:'logbook',v:1,title,sub,author,sp,ch:ch.map(c=>({html:c.html})),S,base,cover,cbase,pgc,hf,rdv,cyv,assets:as,fonts})],{type:'application/json'}))});

/* 열기 대화상자 */
const books=ix=>Object.entries(ix).sort((a,b)=>b[1].at-a[1].at);
async function bookList(){let ix={};try{ix=await kv('get','index')||{}}catch{}$('#bks').innerHTML=books(ix).map(([k,v])=>`<div><button data-b="${esc(k)}"><span>${esc(v.t||'제목 없는 책')}${k===D.id?' (편집 중)':''}</span><span>${new Date(v.at).toLocaleDateString('ko-KR')}</span></button><button data-rm="${esc(k)}" aria-label="${esc(v.t||'제목 없는 책')} 삭제">${icon('trash-2')}</button></div>`).join('')||'<p>아직 없습니다.</p>'}
on('open',async()=>{$('#d-open').showModal();await save();bookList()});
/* 편집 중인 책을 지우면 가장 최근에 고친 다른 책을, 없으면 빈 책을 연다 */
async function bookDel(k){const me=k===D.id;if(me){clearTimeout(sT);clearTimeout(hT)}await kv('delete','b:'+k);const ix=await kv('get','index')||{},t=ix[k]?.t||'제목 없는 책';delete ix[k];await kv('put',ix,'index');
 if(me){let d;for(const[n]of books(ix))if(d=await kv('get','b:'+n))break;load(d||blank());await save()}
 await bookList();toast(`'${t}' 삭제를 마쳤습니다${me?`. 지금 열린 책은 '${D.title||'제목 없는 책'}'입니다`:''}`)}
$('#bks').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.rm){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말 삭제';b.classList.add('on');return}if(b.disabled)return;b.disabled=true;return bookDel(b.dataset.rm).catch(()=>{toast('책을 삭제하지 못했습니다. 다시 시도해 주십시오');bookList()})}const d=await kv('get','b:'+b.dataset.b);if(d){$('#d-open').close();load(d);save()}});
$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openFile(f)};
const dr=$('#drop');dr.ondragover=e=>{e.preventDefault();dr.classList.add('over')};dr.ondragleave=()=>dr.classList.remove('over');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('over');if(e.dataTransfer.files[0])openFile(e.dataTransfer.files[0])};
$$('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

/* ── 상단·이동·단축키 ── */
on('undo',()=>go(-1));on('redo',()=>go(1));
const step=d=>{hidePops();ui.k+=d;draw()};on('prev',()=>step(-1));on('next',()=>step(1));$('#rng').oninput=e=>{ui.k=+e.target.value;hidePops();draw()};
on('one',()=>{ui.one=!ui.one;draw();saveSoon()});$('#zoom').onchange=e=>{ui.zoom=e.target.value;draw()};
const isDark=()=>getComputedStyle(document.documentElement).colorScheme==='dark'||(getComputedStyle(document.documentElement).colorScheme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);
const theme=()=>{if(ui.theme)document.documentElement.dataset.ui=ui.theme;$('#b-ui use').setAttribute('href',isDark()?'#i-sun':'#i-moon');ucApply()};
on('ui',()=>{ui.theme=isDark()?'light':'dark';theme();saveSoon()});
const small=()=>innerWidth<840,lbl=()=>{const o=!$('#app').classList.contains('noside'),b=$('#b-side');b.dataset.tip=o?'사이드바 접기':'사이드바 펼치기';b.setAttribute('aria-label',b.dataset.tip);b.setAttribute('aria-expanded',o)},side=v=>{$('#app').classList.toggle('noside',!v);lbl();hideTip();draw()};on('side',()=>side($('#app').classList.contains('noside')));
function tab(t){ui.tab=t;for(const k of['toc','pan','cov','uic']){const o=k===t;$('#'+k).hidden=!o;const b=$('#t-'+k);b.setAttribute('aria-selected',o);b.tabIndex=o?0:-1}$('#sh').textContent={toc:'차례',pan:'조판 패널',cov:'표지',uic:'화면 색'}[t];if(t==='uic')ucPanel();$('#b-add').hidden=t!=='toc';hidePops();if(D){if(t==='cov')covPanel();draw()}}
for(const k of['toc','pan','cov','uic'])$('#t-'+k).onclick=()=>{const o=!$('#app').classList.contains('noside');if(o&&ui.tab===k)side(false);else{if(ui.tab!==k)tab(k);if(!o)side(true)}saveSoon()};
/* 아이콘 막대의 이름표 */
const tip=$('#tip');let tipT;const hideTip=()=>{clearTimeout(tipT);tip.hidden=true},showTip=b=>{clearTimeout(tipT);tipT=setTimeout(()=>{tip.textContent=b.dataset.tip;tip.hidden=false;const r=b.getBoundingClientRect();tip.style.left=r.right+10+'px';tip.style.top=r.top+r.height/2-tip.offsetHeight/2+'px'},tip.hidden?300:0)};
$('#rail').addEventListener('pointerover',e=>{const b=e.target.closest('[data-tip]');if(b&&e.pointerType!=='touch')showTip(b)});$('#rail').addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('#rail [data-tip]'))hideTip()});
$('#rail').addEventListener('focusin',e=>{const b=e.target.closest('[data-tip]');if(b?.matches(':focus-visible'))showTip(b)});$('#rail').addEventListener('focusout',hideTip);$('#rail').addEventListener('click',hideTip);
$('#tabs').addEventListener('keydown',e=>{if(!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();e.stopPropagation();const o=['toc','pan','cov'],k=o[(o.indexOf(ui.tab)+(e.key==='ArrowDown'?1:2))%3];tab(k);$('#t-'+k).focus();saveSoon()});
addEventListener('keydown',e=>{const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),inF=e.target.matches?.('input[type=text],input[type=number]');if(e.key==='Escape')hidePops();if($('dialog[open]'))return;
 if(m&&k==='z'&&!inF){e.preventDefault();go(e.shiftKey?1:-1)}else if(m&&k==='y'&&!inF){e.preventDefault();go(1)}else if(m&&k==='s'){e.preventDefault();save()}else if(m&&flowOf(e.target)&&'biu'.includes(k)&&k.length===1){e.preventDefault();cmd({b:'bold',i:'italic',u:'underline'}[k])}
 else if(e.key==='PageDown'){e.preventDefault();step(1)}else if(e.key==='PageUp'){e.preventDefault();step(-1)}else if(!inF&&!flowOf(e.target)&&!e.target.matches?.('input,select')){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}});
matchMedia('(max-width:839.98px)').addEventListener('change',e=>side(!e.matches));
const ro=new ResizeObserver(()=>{if(pages.length)draw()});ro.observe($('#vp'));

function load(d){d.pgc||={};window.rdvMig?.(d);d.hf={...HF0,...d.hf};for(const k in urls){URL.revokeObjectURL(urls[k]);delete urls[k]}D=d;D.S=mk(D.S);D.base=mk(D.base);cmp=false;lastR=null;ui.k=0;flows.forEach(f=>f.remove());flows.clear();pages=[];H=[];hi=-1;panel();vars();M.clear();paginate();coverInit();if(isCov())covPanel();draw();toc();push()}
/* 처음 화면은 빈 책이다. nw는 아직 손대지 않았다는 표시로, 그동안은 책 목록에 저장하지 않는다 */
const blank=()=>({v:1,id:uid(),nw:1,title:'제목 없는 책',sub:'',author:'',sp:{},assets:{},ch:[{id:uid(),html:'<h1>1장</h1><p class="n">여기에 글을 쓰십시오.</p>'}],S:mk(),base:mk(PRE['로그 원본'])});
const untouched=()=>D.nw&&hi<1&&(!H[0]||JSON.stringify(snap())===H[0].j);
/* 예전 판이 브라우저에 저장해 둔 예시 책을 지운다. 글, 그림, 표지 글을 고친 흔적이 있으면 사용자의 책으로 보고 남긴다 */
async function dropOld(){const k='b:sample',d=await kv('get',k);if(!d)return;const t=[d.title,d.sub,d.author,...d.ch.map(c=>c.html.replace(/<[^>]*>/g,''))].join('|');let h=0;for(const c of t)h=(h*31+c.codePointAt(0))|0;
 if(h!==-936531258||Object.keys(d.assets||{}).some(a=>a!=='asample'&&a!=='aperson')||(d.cover?.items||[]).some(i=>i.k==='t'&&!i.bind&&!/^여기에 뒤표지 글을/.test(i.t)))return;
 await kv('delete',k);const ix=await kv('get','index')||{};delete ix.sample;await kv('put',ix,'index')}
async function boot(){if(small())$('#app').classList.add('noside');lbl();let d;try{await dropOld();const u=await kv('get','ui');if(u){Object.assign(ui,u,{k:0});d=u.last&&await kv('get','b:'+u.last)}}catch{}const fresh=!d;await loadFonts();d||=blank();theme();tab(['pan','cov','uic'].includes(ui.tab)?ui.tab:'toc');$('#zoom').value=ui.zoom;load(d);if(fresh){goto(pages.findIndex(p=>p.id===D.ch[0].id));$('#b-open').click()}else save();
 // 글꼴이 도착하면 쪽을 다시 나눈다
 const need=()=>Promise.all(Object.keys(FONTS).flatMap(k=>[document.fonts.load(`16px ${k}`,'가'),FONTS[k][2]&&document.fonts.load(`700 16px ${k}`,'가')]));need().then(relay,()=>{});window.ready=true}

/* ── 선택한 쪽의 종이색 ── */
function pgUI(){const e=$('#pgsel');if(!e)return;const g=ui.sp?pages.findIndex((p,i)=>pk(i)===ui.sp):-1;
 if(g<0){e.innerHTML='<p class="hint">책에서 쪽을 누르면 그 쪽의 종이색만 따로 바꿀 수 있습니다.</p>';return}
 const v=D.pgc[ui.sp]||'';e.innerHTML=`<p class="hint">${g+A().st}쪽을 골랐습니다.</p><div class="ct w"><label for="pg-hex">종이색</label><div class="hx"><button id="pg-sw" class="cw" style="background:${v||G.paper}" aria-label="팔레트에서 종이색 고르기"></button><input id="pg-hex" type="text" maxlength="7" spellcheck="false" autocomplete="off" placeholder="${G.paper}" value="${v}"></div></div><div class="rowx"><button id="pg-rs"${v?'':' disabled'}>기본 종이색으로</button></div>`}
function setPg(v,typing){if(!ui.sp)return;if(v)D.pgc[ui.sp]=v.toLowerCase();else delete D.pgc[ui.sp];draw();if(typing){const w=$('#pg-sw');if(w)w.style.background=v||G.paper;$('#pg-rs').disabled=!v}else pgUI();pushSoon();saveSoon()}
$('#ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='pg-sw')pickColor(v=>{if(v)setPg(v)},b);else if(b.id==='pg-rs')setPg(null)});
$('#ctl').addEventListener('input',e=>{if(e.target.id!=='pg-hex')return;const m=e.target.value.trim().match(/^#?([0-9a-f]{6})$/i);if(m)setPg('#'+m[1],true);else if(!e.target.value.trim())setPg(null,true)});
$('#stage').addEventListener('pointerdown',e=>{if(isCov())return;const r=$('#stage').getBoundingClientRect(),x=(e.clientX-r.left)/G.z,c=cur(),g=narrow()||x<G.W?c[0]:c[1];if(!pages[g])return;const k=pk(g);if(k!==ui.sp){ui.sp=k;$$('#in .pp').forEach(p=>p.classList.toggle('psel',pk(+p.dataset.g)===k));pgUI()}},true);
/* ── 속표지 글 끌어서 옮기기 ── */
$('#stage').addEventListener('pointerdown',e=>{const t=e.target.closest('[data-tp]');if(!t||isCov()||e.button)return;e.preventDefault();const k='t'+t.dataset.tp,S=D.S,x0=S[k+'x'],y0=S[k+'y'],sx=e.clientX,sy=e.clientY,Z=G.z,TW=G.tw,TH=G.th,cl=v=>Math.round(Math.max(0,Math.min(100,v))*2)/2;push();
 let moved=false;const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;moved=true;S[k+'x']=cl(x0+(ev.clientX-sx)/Z/TW*100);S[k+'y']=cl(y0+(ev.clientY-sy)/Z/TH*100);vars();G.z=Z;for(const a of['x','y'])for(const q of['','-n']){const i=$('#s-'+k+a+q);if(i)i.value=S[k+a]}};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!moved)return tpEdit(t);presets();push();saveSoon()};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
/* 속표지 글: 끌면 옮기고, 누르기만 하면 그 자리에서 고친다 (Enter로 끝, Esc로 취소) */
function tpEdit(p){const key={t:'title',s:'sub',a:'author'}[p.dataset.tp];if(!key)return;p.contentEditable='true';p.focus();const r=document.createRange();r.selectNodeContents(p);const sl=getSelection();sl.removeAllRanges();sl.addRange(r);
 const fin=()=>{p.removeEventListener('blur',fin);p.contentEditable='false';p.onkeydown=null;setTimeout(()=>window.mbState?.(),80);const v=p.textContent.replace(/\s+/g,' ').trim().slice(0,120);
  if(v!==(D[key]||'')){D[key]=v;$('#ttl').value=D.title;const i=$(`#ctl [data-m="${key}"]`);if(i)i.value=v;changed()}else p.textContent=D[key]||''};
 p.addEventListener('blur',fin);p.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();p.blur()}else if(e.key==='Escape'){p.textContent=D[key]||'';p.blur()}}}

/* ── 머리글과 꼬리글 내용 ── */
function hfHtml(){const hf={...HF0,...D.hf};return[['hl','머리글 (왼쪽 쪽)'],['hr','머리글 (오른쪽 쪽)'],['fl','꼬리글 (왼쪽 쪽)'],['fr','꼬리글 (오른쪽 쪽)']].map(([k,l])=>`<div class="ct w"><label for="hf-${k}">${l}</label><input id="hf-${k}" type="text" maxlength="80" data-hf="${k}" value="${esc(hf[k])}"></div>`).join('')+'<p class="hint">{책제목} {장제목} {부제} {지은이} {쪽} 은 자동으로 바뀝니다. 비우면 그 쪽에는 나오지 않습니다. 책에서 머리글이나 꼬리글을 두 번 누르면 여기로 옵니다.</p>'}
$('#stage').addEventListener('dblclick',e=>{const f=e.target.closest('.fu[data-k]');if(!f)return;const k=f.dataset.k;if(ui.tab!=='pan')tab('pan');if($('#app').classList.contains('noside'))side(true);const g=$('#hfg');if(g)g.open=true;const i=$('#hf-'+k);if(i){i.scrollIntoView({block:'center'});i.focus();i.select()}});
/* ── 쪽 번호로 이동 ── */
$('#pgn').addEventListener('change',e=>{const n=Math.round(+e.target.value);if(!isFinite(n)||!pages.length)return;goto(Math.max(1,Math.min(pages.length,n))-1)});
$('#pgn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.dispatchEvent(new Event('change'));e.target.blur()}e.stopPropagation()});
/* ── 화면 색 ── */
const UIK=[['red','강조색'],['desk','작업대 바탕'],['pan','패널'],['tx','글자'],['mut','보조 글자'],['ln','구분선']];
const UID={light:{red:'#cc3517',desk:'#532f48',pan:'#ffffff',tx:'#2a1722',mut:'#735f6c',ln:'#dfd3db'},dark:{red:'#ff7a5c',desk:'#160e14',pan:'#241a21',tx:'#f4eaf0',mut:'#b7a3b0',ln:'#43333e'}};
const UIP={'자두 (기본)':{light:{},dark:{}},
 '바다':{light:{red:'#1f6feb',desk:'#24364d',tx:'#16202c',mut:'#5b6b7c',ln:'#d5dde6'},dark:{red:'#6aa8ff',desk:'#0c131c',pan:'#16202b',tx:'#e6edf5',mut:'#94a3b4',ln:'#2c3a49'}},
 '숲':{light:{red:'#2f7d4f',desk:'#2f4a3a',tx:'#17241c',mut:'#5d6e63',ln:'#d4ddd6'},dark:{red:'#6fd39a',desk:'#0d1611',pan:'#17221b',tx:'#e5efe8',mut:'#97ab9e',ln:'#2c3b31'}},
 '모래':{light:{red:'#b5651d',desk:'#7a6248',pan:'#fffdf9',tx:'#2b2118',mut:'#7a6a5a',ln:'#e4d9cc'},dark:{red:'#f0a35e',desk:'#1a140e',pan:'#261e16',tx:'#f3ebe2',mut:'#b8a796',ln:'#3d3226'}},
 '먹':{light:{red:'#222222',desk:'#3a3a3a',tx:'#1a1a1a',mut:'#6b6b6b',ln:'#dddddd'},dark:{red:'#ededed',desk:'#0f0f0f',pan:'#1c1c1c',tx:'#ededed',mut:'#a0a0a0',ln:'#333333'}}};
const ucOf=m=>({...UID[m],...ui.uc?.[m]}),onC=c=>{const[r,g,b]=rgb(c);return(.299*r+.587*g+.114*b)>150?'#1d1418':'#ffffff'};
function ucApply(){const L=ucOf('light'),K=ucOf('dark'),ld=(a,b)=>`light-dark(${a},${b})`;let css=':root{'+UIK.map(([k])=>`--${k}:${ld(L[k],K[k])}`).join(';');
 css+=`;--redbg:${ld(`color-mix(in srgb,${L.red} 13%,${L.pan})`,`color-mix(in srgb,${K.red} 24%,${K.pan})`)};--onred:${ld(onC(L.red),onC(K.red))};--deskink:${ld(onC(L.desk),onC(K.desk))};--desk2:${ld(`color-mix(in srgb,${L.desk} 84%,#fff)`,`color-mix(in srgb,${K.desk} 88%,#fff)`)};--pan2:${ld(`color-mix(in srgb,${L.pan} 93%,${L.tx})`,`color-mix(in srgb,${K.pan} 90%,${K.tx})`)}}`;let e=$('#uiv');if(!e){e=document.createElement('style');e.id='uiv';document.head.append(e)}e.textContent=css}
const hsl=h=>{let[r,g,b]=rgb(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0,S=0;if(d){S=d/(1-Math.abs(2*l-1));H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H=(H*60+360)%360}return[Math.round(H),Math.round(S*100),Math.round(l*100)]};
const fromHsl=(H,S,L)=>{S/=100;L/=100;const k=n=>(n+H/30)%12,a=S*Math.min(L,1-L),f=n=>Math.round(255*(L-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1))));return'#'+[0,8,4].map(n=>f(n).toString(16).padStart(2,'0')).join('')};
function ucPanel(){const m=isDark()?'dark':'light',c=ucOf(m),sel=ui.uck&&c[ui.uck]?ui.uck:'red',[H,S,L]=hsl(c[sel]),all={...UIP,...ui.ucp},cur=JSON.stringify(c);
 $('#ups').innerHTML=Object.entries(all).map(([n,p])=>{const v={...UID[m],...p[m]},on=JSON.stringify(v)===cur;return`<li class="${on?'on':''}"><button data-up="${esc(n)}" aria-current="${on}"><span class="pn">${esc(n)}</span><small><i class="dots">${['desk','pan','red','tx'].map(k=>`<b style="background:${v[k]}"></b>`).join('')}</i></small></button>${UIP[n]?'':`<button class="x" data-updel="${esc(n)}" aria-label="${esc(n)} 화면 색 삭제">${icon('x')}</button>`}</li>`}).join('');
 $('#uctl').innerHTML=`<details open><summary>${m==='dark'?'다크':'라이트'} 화면 색</summary><div class="g"><p class="hint">지금 화면 모드의 색만 바뀝니다. 위쪽 화면 모드 버튼으로 바꾸면 다른 모드의 색을 고칠 수 있습니다.</p><ul class="ucl">${UIK.map(([k,l])=>`<li class="${k===sel?'on':''}"><button class="cw" data-uk="${k}" style="background:${c[k]}" aria-label="${l} 팔레트에서 고르기"></button><button class="un" data-us="${k}">${l}</button><input type="text" maxlength="7" spellcheck="false" data-uh="${k}" value="${c[k]}" aria-label="${l} 헥스 코드"></li>`).join('')}</ul>
 <p class="lh" style="margin:8px 0 0">${UIK.find(x=>x[0]===sel)[1]} 다듬기</p>${[['h','색상',0,360,1,'°',H],['s','채도',0,100,1,'%',S],['l','밝기',0,100,1,'%',L]].map(([k,l,a,b,st,u,v])=>`<div class="ct"><label for="uc-${k}">${l} (${u})</label><input id="uc-${k}" data-uv="${k}" type="range" min="${a}" max="${b}" step="${st}" value="${v}"><input id="uc-${k}-n" data-uv="${k}" type="number" min="${a}" max="${b}" step="${st}" value="${v}" aria-label="${l} 숫자"></div>`).join('')}
 <div class="rowx"><button data-ur="1">${m==='dark'?'다크':'라이트'} 색 기본으로</button></div></div></details>`}
function ucSet(k,v,re=true){const m=isDark()?'dark':'light';ui.uc||={};ui.uc[m]={...ui.uc[m],[k]:v};ucApply();if(re)ucPanel();else{const b=$(`#uctl [data-uk="${k}"]`);if(b)b.style.background=v;const h=$(`#uctl [data-uh="${k}"]`);if(h&&document.activeElement!==h)h.value=v}saveSoon()}
$('#uctl').addEventListener('input',e=>{const t=e.target,m=isDark()?'dark':'light';if(t.dataset.uh){const x=t.value.trim().match(/^#?([0-9a-f]{6})$/i);if(x)ucSet(t.dataset.uh,'#'+x[1].toLowerCase(),false);return}
 if(t.dataset.uv){const sel=ui.uck&&UID[m][ui.uck]?ui.uck:'red',v={};for(const k of['h','s','l']){const r=$('#uc-'+k);v[k]=+(t.dataset.uv===k?t.value:r.value);if(t.dataset.uv===k){r.value=t.value;$('#uc-'+k+'-n').value=t.value}}ucSet(sel,fromHsl(v.h,v.s,v.l),false);$$('#ups li').forEach(l=>l.classList.remove('on'))}});
$('#uctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.uk){ui.uck=b.dataset.uk;return pickColor(v=>{if(v)ucSet(b.dataset.uk,v)},b)}if(b.dataset.us){ui.uck=b.dataset.us;ucPanel();return}
 if(b.dataset.ur){const m=isDark()?'dark':'light';if(ui.uc)delete ui.uc[m];ucApply();ucPanel();saveSoon();toast('화면 색을 기본으로 되돌렸습니다')}});
$('#ups').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.updel){delete ui.ucp[b.dataset.updel];ucPanel();return saveSoon()}const p={...UIP,...ui.ucp}[b.dataset.up];if(!p)return;ui.uc={light:{...p.light},dark:{...p.dark}};ucApply();ucPanel();saveSoon()});
$('#b-ups').onclick=()=>{const n=$('#upn').value.trim();if(!n)return toast('화면 색 이름을 먼저 적어 주십시오');if(UIP[n])return toast('기본 화면 색과 다른 이름을 써 주십시오');ui.ucp||={};ui.ucp[n]={light:ucOf('light'),dark:ucOf('dark')};$('#upn').value='';ucPanel();saveSoon();toast(`'${n}' 화면 색을 저장했습니다`)};
$('#b-ui').addEventListener('click',()=>{if(ui.tab==='uic')ucPanel()});

/* ── 메시지 대화 블록 (카톡, DM, 아이메시지) ── */
const PALS=[['하늘',['#6cb1c9','#ffdeaa','#f0f0f0','#bf8e68']],['깊은 숲',['#022b22','#275d46','#569578','#101c13']],['잿빛',['#e4e8e8','#c8d0d1','#6b757d','#1a1d25']],['풀잎',['#eae9e0','#063104','#77a160','#618669']],['금빛',['#19171b','#d29f22','#252628','#5d0018']],['남색',['#1f2c5d','#3a539f','#c2ccdf','#829fb6']],['라벤더',['#bfaada','#d3cff1','#201f28','#c4c1f1']],['자연',['#8fb0a9','#c7d1bd','#a8c297','#d6d6ab']],['안개',['#c4cdd8','#b0c8db','#90a5b8','#738698']],['물빛',['#9dcbde','#83b0ba','#e9dec7','#aa9084']],['청량',['#ebe8ef','#6ccee7','#296aa2','#252f66']],['장미 밤',['#241a22','#e5a9bf','#372d36','#fdd6dd']],['흰 금',['#fcfbf8','#282828','#e7e6e4','#c79a42']],['보라 밤',['#474045','#855f87','#c9c7cd','#3b3039']],['회청',['#627981','#7f979b','#ccd7dc','#edf0ef']],['남금',['#09171f','#cea17a','#3e4e5a']],['자줏빛',['#680e2c','#cd8e92','#2b0000']],['상아',['#dbd0c0','#1d1d1d','#dcba92']],
 ['모래빛',['#e3e4dc','#f5f5f5','#e5d9c7','#99836e']],['연보라',['#f2f2f4','#e0dde9','#938fb2','#b7bbd7']],['붉은 밤',['#730c1e','#210207','#480415','#140f17']],['노랑',['#fff1b1','#edd269','#f5f5f5','#474f5b']],['은빛',['#f7fafd','#e2e7e7','#003672','#5c6f8b']],['분홍',['#f9e9ef','#f2808f','#e8d6d0','#eebcc2']],['밤하늘',['#293355','#af6681','#c4a28b','#09172c']],['초록',['#e0e4e6','#77a49f','#d0e3d9','#68a083']],['핑크골드',['#f7d1c4','#efcbb6','#fff9ed','#e8b4a8']],['파랑',['#98cfe3','#d0ecf7','#e5f4fb','#048db7']],['갈색',['#482404','#e9cc96','#814e0d','#f6efd3']],['흰빛',['#f1f2f2','#c8d8e1','#89bdd3','#c6d3d0']],['베이지 녹',['#0e4833','#d3c7b7','#006741','#b9a47b']],['청주황',['#3d4f7e','#fefef3','#e18546','#262236']]];
const byL=c=>[...c].sort((a,b)=>lum(rgb(b))-lum(rgb(a))),satOf=x=>hsl(x)[1];
/* 배색 → 화면 색 스타일 */
for(const[n,c]of PALS){const s=byL(c),lt=s[0],dk=s.at(-1),[dh,ds,dl]=hsl(dk),mid=c.filter(x=>{const l=hsl(x)[2];return l>18&&l<80}),acc=(mid.length?mid:c).slice().sort((a,b)=>satOf(b)-satOf(a))[0],[ah,as,al]=hsl(acc);
 UIP['배색 · '+n]={light:{red:fromHsl(ah,as,Math.min(al,46)),desk:dl<30?dk:fromHsl(dh,ds,22),pan:hex(mix(rgb(lt),[255,255,255],.6)),tx:fromHsl(dh,Math.min(ds,35),14),mut:fromHsl(dh,Math.min(ds,18),40),ln:hex(mix(mix(rgb(lt),[255,255,255],.6),rgb(dk),.13))},
  dark:{red:fromHsl(ah,Math.max(as,35),Math.max(al,64)),desk:fromHsl(dh,Math.min(ds,40),8),pan:fromHsl(dh,Math.min(ds,30),14),tx:fromHsl(dh,10,93),mut:fromHsl(dh,10,68),ln:fromHsl(dh,Math.min(ds,25),25)}}}
const MST={ios:{lb:'아이메시지',me:'#0a84ff',mt:'#ffffff',ot:'#e9e9eb',ott:'#111111',bg:'#ffffff',nc:'#8e8e93',r:4.5},kakao:{lb:'카카오톡',me:'#fee500',mt:'#191919',ot:'#ffffff',ott:'#191919',bg:'#b2c7da',nc:'#3c4a57',r:2},insta:{lb:'인스타 DM',me:'#3797f0',mt:'#ffffff',ot:'#efefef',ott:'#111111',bg:'#ffffff',nc:'#737373',r:5}};
const MSK=[['me','내 말풍선'],['mt','내 글자'],['ot','상대 말풍선'],['ott','상대 글자'],['bg','배경'],['nc','이름, 방 이름']];
const MSL=[['r','모서리',0,8,.5,'mm'],['fs','글자 크기',6,14,.5,'pt'],['w','말풍선 너비',40,95,1,'%'],['gap','말풍선 간격',.5,5,.25,'mm'],['pad','안쪽 여백',1,5,.25,'mm']];
const mStyle=d=>{const o={};for(const k of['st',...MSK.map(x=>x[0]),...MSL.map(x=>x[0]),'hd','nm'])o[k]=d[k];return o};
const M0=()=>{const{lb,...k}=MST.kakao;return{st:'kakao',...k,fs:9,w:72,gap:1.5,pad:2,hd:1,ti:'대화방',nm:1,list:[{me:0,n:'상대',t:'지금 어디야?'},{me:1,n:'나',t:'거의 다 왔어!'},{me:0,n:'상대',t:'빨리 와'}]}};
/* 저장된 메시지 자료를 아는 값으로만 채운다: 숫자는 범위 안으로, 색은 헥스로, 글은 문자열로 */
const okMsg=j=>{const o=M0();if(!j||typeof j!=='object')return o;if(typeof j.st==='string'&&Object.hasOwn(MST,j.st))o.st=j.st;for(const[k]of MSK)if(k in j)o[k]=okHex(j[k]);for(const[k,,a,b]of MSL){const v=+j[k];if(j[k]!=null&&isFinite(v))o[k]=Math.max(a,Math.min(b,v))}for(const k of['hd','nm'])if(k in j)o[k]=j[k]?1:0;if('ti'in j)o.ti=String(j.ti??'').slice(0,200);if(Array.isArray(j.list))o.list=j.list.slice(0,300).map(m=>({me:m?.me?1:0,n:String(m?.n??'').slice(0,100),t:String(m?.t??'').slice(0,5000)}));return o};
function msgEl(d){const e=document.createElement('div');e.className='msg ms-'+d.st;e.dataset.m=JSON.stringify(d);
 e.style.cssText=`--qb:${okHex(d.bg)};--qme:${okHex(d.me)};--qmt:${okHex(d.mt)};--qo:${okHex(d.ot)};--qot:${okHex(d.ott)};--qn:${okHex(d.nc)};--qr:${+d.r}mm;--qf:${+d.fs}pt;--qw:${+d.w}%;--qg:${+d.gap}mm;--qp:${+d.pad}mm`;
 let pv=null;e.innerHTML=(d.hd&&d.ti?`<div class="qh">${esc(d.ti)}</div>`:'')+d.list.map(m=>{const who=m.me?'\u0000':m.n,show=d.nm&&!m.me&&m.n&&pv!==who;pv=who;return`<div class="qm${m.me?' me':''}">${show?`<b class="qn">${esc(m.n)}</b>`:''}<span class="qt">${nl(m.t||' ')}</span></div>`}).join('');return e}
let mEd=null,mD=null;
function msgOpen(el){mEd=el||null;try{mD=el?okMsg(JSON.parse(el.dataset.m)):M0()}catch{mD=M0()}if(!el&&ui.msl){const p={...ui.msp}[ui.msl];if(p)Object.assign(mD,p)}
 $('#ms-go').textContent=el?'고치기':'넣기';$('#ms-rm').hidden=!el;msgUI();$('#d-msg').showModal()}
function msgUI(){const d=mD;
 $('#ms-st').innerHTML=Object.entries(MST).map(([k,v])=>`<button data-st="${k}" aria-pressed="${d.st===k}">${v.lb}</button>`).join('');
 $('#ms-pal').innerHTML=PALS.map(([n,c],i)=>`<button data-pal="${i}" title="${esc(n)}" aria-label="배색 ${esc(n)}">${c.map(x=>`<b style="background:${x}"></b>`).join('')}</button>`).join('');
 msgCol();
 $('#ms-sl').innerHTML=MSL.map(([k,n,a,b,s,u])=>`<label class="ms"><span>${n}</span><input type="range" data-ms="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]}"><output>${d[k]}${u}</output></label>`).join('');
 $('#ms-ti').value=d.ti||'';$('#ms-hd').checked=!!d.hd;$('#ms-nm').checked=!!d.nm;msgList();msgPs();msgPv()}
function msgCol(){$('#ms-col').innerHTML=MSK.map(([k,n])=>`<label class="mc"><span>${n}</span><input type="color" data-mc="${k}" value="${okHex(mD[k])}" aria-label="${n}"><input type="text" data-mh="${k}" value="${okHex(mD[k])}" maxlength="7" spellcheck="false" aria-label="${n} 헥스 코드"></label>`).join('')}
function msgList(){$('#ms-ls').innerHTML=mD.list.map((m,i)=>`<li data-i="${i}"><select data-k="me" aria-label="보낸 쪽"><option value="0"${m.me?'':' selected'}>상대</option><option value="1"${m.me?' selected':''}>나</option></select><input type="text" data-k="n" value="${esc(m.n||'')}" placeholder="이름" aria-label="이름"><textarea data-k="t" rows="2" aria-label="내용">${esc(m.t||'')}</textarea><span class="mbt"><button data-mv="-1" aria-label="위로" title="위로">${icon('chevron-up')}</button><button data-mv="1" aria-label="아래로" title="아래로">${icon('chevron-down')}</button><button data-del aria-label="지우기" title="지우기">${icon('x')}</button></span></li>`).join('')}
function msgPs(){const a=Object.keys(ui.msp||{});$('#ms-ps').innerHTML=a.length?a.map(n=>`<li><button data-mp="${esc(n)}" aria-pressed="${ui.msl===n}">${esc(n)}</button><button data-mpd="${esc(n)}" aria-label="${esc(n)} 지우기" title="지우기">${icon('trash-2')}</button></li>`).join(''):'<li><small>저장한 메시지 스타일이 없습니다</small></li>'}
const msgPv=()=>$('#ms-pv').replaceChildren(msgEl(mD));
function palMsg(c){const s=byL(c),bg=s[0];let ot=s[1];const rest=s.slice(2),me=(rest.length?rest:[s.at(-1)]).sort((a,b)=>satOf(b)-satOf(a))[0];
 if(con(rgb(bg),rgb(ot))<1.15)ot=hex(mix(rgb(ot),rgb(s.at(-1)),.2));Object.assign(mD,{bg,ot,me,mt:onC(me),ott:onC(ot),nc:readable(s.at(-1),bg)})}
{const d=$('#d-msg');
 d.addEventListener('input',e=>{const t=e.target,x=t.dataset;
  if(x.mc){mD[x.mc]=t.value;d.querySelector(`[data-mh="${x.mc}"]`).value=t.value}
  else if(x.mh){if(!/^#[0-9a-f]{6}$/i.test(t.value))return;mD[x.mh]=t.value.toLowerCase();d.querySelector(`[data-mc="${x.mh}"]`).value=mD[x.mh]}
  else if(x.ms){mD[x.ms]=+t.value;t.nextElementSibling.textContent=t.value+MSL.find(m=>m[0]===x.ms)[5]}
  else if(t.id==='ms-ti')mD.ti=t.value;
  else if(x.k){const i=+t.closest('li').dataset.i;mD.list[i][x.k]=x.k==='me'?+t.value:t.value}
  else return;msgPv()});
 d.addEventListener('change',e=>{const t=e.target;if(t.id==='ms-hd')mD.hd=t.checked?1:0;else if(t.id==='ms-nm')mD.nm=t.checked?1:0;else if(t.dataset.k==='me')mD.list[+t.closest('li').dataset.i].me=+t.value;else return;msgPv()});
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset,li=b.closest('#ms-ls li'),i=li?+li.dataset.i:-1;
  if(x.st){const{lb,...k}=MST[x.st];Object.assign(mD,k,{st:x.st});msgUI()}
  else if(x.pal!=null){palMsg(PALS[+x.pal][1]);msgCol();msgPv()}
  else if(x.mv){const j=i+ +x.mv;if(j<0||j>=mD.list.length)return;[mD.list[i],mD.list[j]]=[mD.list[j],mD.list[i]];msgList();msgPv()}
  else if(x.del!=null){mD.list.splice(i,1);msgList();msgPv()}
  else if(b.id==='ms-add'){const l=mD.list.at(-1);mD.list.push(l?{me:l.me?0:1,n:l.me?(mD.list.find(m=>!m.me)?.n||'상대'):(mD.list.find(m=>m.me)?.n||'나'),t:''}:{me:0,n:'상대',t:''});msgList();msgPv();d.querySelector('#ms-ls li:last-child textarea').focus()}
  else if(b.id==='ms-sv'){const n=$('#ms-pn').value.trim();if(!n)return toast('저장할 이름을 적어 주십시오');ui.msp={...ui.msp,[n]:mStyle(mD)};ui.msl=n;$('#ms-pn').value='';msgPs();saveSoon();toast(`'${n}' 메시지 스타일을 저장했습니다`)}
  else if(x.mp){const p=ui.msp?.[x.mp];if(!p)return;Object.assign(mD,p);ui.msl=x.mp;saveSoon();msgUI()}
  else if(x.mpd){delete ui.msp[x.mpd];if(ui.msl===x.mpd)ui.msl=null;saveSoon();msgPs()}
  else if(b.id==='ms-go')msgApply();
  else if(b.id==='ms-rm'&&mEd){const f=flowOf(mEd);mEd.remove();sync(f);f._h=null;paginate();draw();toc();d.close();toast('메시지 대화를 지웠습니다')}})}
function msgApply(){mD.list=mD.list.filter(m=>(m.t||'').trim());if(!mD.list.length)return toast('메시지를 한 줄 이상 적어 주십시오');const e=msgEl(mD);e.contentEditable='false';let f;
 if(mEd&&mEd.isConnected){f=flowOf(mEd);mEd.replaceWith(e)}else{f=lastR&&flowOf(lastR.startContainer);const b=f&&blockOf(lastR.startContainer);if(!f){const p=cur().map(g=>pages[g]).find(p=>p?.id&&p.id[0]!=='_');if(!p)return toast('본문이 있는 쪽을 먼저 열어 주십시오');f=flows.get(p.id)}if(b)b.after(e);else f.append(e)}
 sync(f);f._h=null;paginate();draw();toc();$('#d-msg').close();toast(mEd?'메시지 대화를 고쳤습니다':'메시지 대화를 넣었습니다. 누르면 다시 고칠 수 있습니다')}
$('#in').addEventListener('click',e=>{const m=e.target.closest('.msg');if(m){hidePops();msgOpen(m)}});

/* ── 캐릭터와 초상 ── */
const PERSON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dcdfe4"/><circle cx="32" cy="25" r="11" fill="#a4aab4"/><path d="M10 64c0-13 10-21 22-21s22 8 22 21z" fill="#a4aab4"/></svg>';
let personA=null,spK=null;
async function personAsset(){return personA||=await shrink(new Blob([PERSON],{type:'image/svg+xml'}),256)}
function spUI(){const e=$('#spl');if(!e)return;const s=A(),on=s.avs;
 e.innerHTML=`<p class="lh">모든 캐릭터 이름에 일괄 적용됩니다.</p>${ctlRow(NM_SZ,nzOf(s),'s-')}${ctlRow(NM_LONG,s.lnm,'s-')}<p class="lh">캐릭터별</p>`+Object.entries(D.sp).map(([k,x])=>{const u=x.a&&url(x.a);return`<div class="spr"><button class="spa" data-spa="${k}" title="스탠딩 바꾸기" aria-label="${esc(x.n)} 스탠딩 바꾸기"${u?` style="background-image:url(${u})"`:''}>${u?'':icon('image')}</button><input type="text" data-spn="${k}" value="${esc(x.n)}" aria-label="캐릭터 이름"><input type="color" data-spc="${k}" value="${okHex(x.c)}" aria-label="${esc(x.n)} 이름 색"><button data-spx="${k}" title="${x.a?'스탠딩 지우기':'기본 인물 그림 넣기'}" aria-label="${esc(x.n)} ${x.a?'스탠딩 지우기':'기본 인물 그림 넣기'}">${icon(x.a?'x':'plus')}</button></div>`}).join('')+
 `<p class="hint">스탠딩은 코코포리아 로그에 든 그림을 가져옵니다. 동그란 그림을 누르면 다른 그림으로 바꿀 수 있고, 이름을 고치면 책 속 이름도 모두 바뀝니다.${on?'':' 지금은 스탠딩이 꺼져 있습니다. \'대사와 캐릭터\'의 \'스탠딩 이미지\'를 켜면 보입니다.'}</p>${narUI()}<input type="file" id="avf" accept="image/*" hidden>`}
/* 지문으로 볼 캐릭터: 불러온 뒤에도 대사와 지문을 오간다. 지문 문단은 s-번호로 누구의 글인지, nj로 앞 문단과 한 메시지였는지, oz로 잡담이었는지 기억한다.
   이 표시가 없는 지문(전에 만든 책, 직접 쓴 지문)은 캐릭터를 골라 대사로 바꾼다 */
const pCls=/<p\b[^>]*?\bclass="([^"]*)"[^>]*>(?!\s*(?:<br\/?>)?\s*<\/p>)/g;
function narCnt(){const o={},free={n:0};for(const c of D.ch)for(const[,cl]of c.html.matchAll(pCls)){const a=cl.split(/\s+/),k=a.find(x=>/^s-/.test(x))?.slice(2),t=a.includes('n')?'n':a.includes('l')?'l':0;if(!t)continue;if(D.sp[k])(o[k]??={n:0,l:0})[t]++;else if(t==='n'&&!a.includes('solo'))free.n++}return{o,free:free.n}}
function narUI(){const{o,free}=narCnt();return`<p class="lh">지문으로 볼 캐릭터</p>`+Object.keys(o).map(k=>`<label class="nrw"><input type="checkbox" data-nar="${k}"${o[k].n&&!o[k].l?' checked':''}><span>${esc(D.sp[k].n||'(이름 없음)')}</span><small>${(o[k].n+o[k].l).toLocaleString()}문단</small></label>`).join('')+
 (free?`<div class="ct w"><label for="nar-f">캐릭터 표시가 없는 지문 ${free.toLocaleString()}문단</label><select id="nar-f"><option value="">지문으로 두기</option>${Object.entries(D.sp).map(([k,x])=>`<option value="${k}">${esc(x.n||'(이름 없음)')}의 대사로 바꾸기</option>`).join('')}</select></div>`:'')+
 `<p class="hint">고른 캐릭터의 대사가 이름 없는 지문으로 바뀌고, 풀면 다시 대사가 됩니다. 판정은 그대로입니다.</p>`}
function narSet(k,on,free){const x=D.sp[k],cl='s-'+k;if(!x)return;
 for(const c of D.ch){const t=document.createElement('template');t.innerHTML=c.html;const ps=[...t.content.children].filter(p=>p.tagName==='P'&&(on?p.matches('.l')&&p.classList.contains(cl):p.matches('.n:not(.solo)')&&(free?![...p.classList].some(q=>D.sp[q.slice(2)]&&/^s-/.test(q))&&p.textContent.trim():p.classList.contains(cl))));if(!ps.length)continue;
  for(const p of ps){if(on){p.querySelectorAll(':scope>.nm,:scope>.av').forEach(e=>e.remove());p.className=`n ${cl}${p.classList.contains('o')?' oz':''}`;
    let q=p;for(let n=p.firstChild;n;){const nx=n.nextSibling;if(n.nodeName==='BR'&&nx){n.remove();if(q.childNodes.length){const w=p.cloneNode(false);w.classList.add('nj');q.after(w);q=w}}else if(q!==p)q.append(n);n=nx}}
   else{const v=p.previousElementSibling;if(p.matches('.nj')&&v?.matches('.l')&&v.classList.contains(cl)){v.append(document.createElement('br'),...p.childNodes);p.remove();continue}
    const o=p.matches('.oz'),same=v?.matches('.l')&&v.classList.contains(cl)&&v.matches('.o')===o;p.className=`l ${cl}${same?' c':''}${o?' o':''}`;p.prepend(Object.assign(document.createElement('span'),{className:'av'}),Object.assign(document.createElement('b'),{className:'nm',textContent:x.n}));
    const w=p.nextElementSibling;if(w?.matches('.l')&&w.classList.contains(cl)&&w.matches('.o')===o)w.classList.add('c')}}
  c.html=t.innerHTML}
 flows.forEach(f=>f._h=null);lastR=null;spDone();toc();toast(on?`'${x.n}'의 대사를 지문으로 바꿨습니다`:`지문을 '${x.n}'의 대사로 바꿨습니다`)}
const spDone=()=>{vars();paginate();draw();spUI();pushSoon();saveSoon()};
function spRename(k,n){n=n.trim().slice(0,40);const o=D.sp[k];if(!n||n===o.n)return spUI();o.n=n;
 for(const c of D.ch){const t=document.createElement('template');t.innerHTML=c.html;const b=t.content.querySelectorAll(`.s-${k} .nm`);if(!b.length)continue;b.forEach(x=>x.textContent=n);c.html=t.innerHTML}
 flows.forEach(f=>f._h=null);spDone();toc();toast(`이름을 '${n}'(으)로 바꿨습니다`)}
$('#ctl').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.spa!=null){spK=x.spa;$('#avf').click()}
 else if(x.spx!=null){const s=D.sp[x.spx];if(s.a)delete s.a;else{try{D.assets.aperson=await personAsset();s.a='aperson'}catch{return toast('기본 그림을 만들지 못했습니다')}}spDone()}
 else if(x.frg){const g=pages.findIndex(p=>p.id===x.frg);if(g>=0)goto(g)}
 else if(b.id==='fr-go')frAll()});
$('#ctl').addEventListener('change',async e=>{const t=e.target;
 if(t.id==='avf'&&t.files[0]&&spK!=null){try{const a=await shrink(t.files[0],600),id='a'+uid();D.assets[id]=a;D.sp[spK].a=id;spDone();toast('스탠딩을 바꿨습니다')}catch{toast('이 그림은 열 수 없습니다. PNG나 JPG로 다시 시도해 주십시오')}t.value=''}
 else if(t.dataset.spn!=null)spRename(t.dataset.spn,t.value);
 else if(t.dataset.nar!=null)narSet(t.dataset.nar,t.checked);else if(t.id==='nar-f'&&t.value)narSet(t.value,false,true)});
$('#ctl').addEventListener('input',e=>{const t=e.target;if(t.dataset.spc!=null){D.sp[t.dataset.spc].c=t.value;vars();saveSoon()}else if(t.id==='fr-q')frFind()});
/* ── 글 찾아 바꾸기 (오탈자 고치기) ── */
function frUI(){const e=$('#frp');if(!e)return;e.innerHTML=`<div class="ct w"><label for="fr-q">찾을 글</label><input id="fr-q" type="text" spellcheck="false"></div><div class="ct w"><label for="fr-r">바꿀 글</label><input id="fr-r" type="text" spellcheck="false"></div><p class="hint" id="fr-n"></p><ol id="fr-l" class="frl"></ol><div><button id="fr-go" class="main">모두 바꾸기</button></div>`}
const frTx=(html,fn)=>{const t=document.createElement('template');t.innerHTML=html;const w=document.createTreeWalker(t.content,4);let n;while(n=w.nextNode())fn(n);return t.innerHTML};
function frFind(){const q=$('#fr-q').value,l=$('#fr-l'),m=$('#fr-n');if(!q){m.textContent='찾을 글을 적어 주십시오.';l.innerHTML='';return 0}let cnt=0;const hits=[];
 D.ch.forEach((c,ci)=>frTx(c.html,n=>{let i=n.data.indexOf(q);while(i>=0){cnt++;if(hits.length<30)hits.push({id:c.id,ci,s:n.data.slice(Math.max(0,i-10),i),e:n.data.slice(i+q.length,i+q.length+10)});i=n.data.indexOf(q,i+q.length)}}));
 m.textContent=cnt?`${cnt}곳을 찾았습니다.${cnt>30?' 앞의 30곳만 보입니다.':''} 누르면 그 장으로 갑니다.`:'찾는 글이 없습니다.';
 l.innerHTML=hits.map(h=>`<li><button data-frg="${h.id}"><small>${h.ci+1}장</small> …${esc(h.s)}<mark>${esc(q)}</mark>${esc(h.e)}…</button></li>`).join('');return cnt}
function frAll(){const q=$('#fr-q').value,r=$('#fr-r').value;if(!q)return toast('찾을 글을 적어 주십시오');const cnt=frFind();if(!cnt)return toast('찾는 글이 없습니다');
 for(const c of D.ch)c.html=frTx(c.html,n=>{if(n.data.includes(q))n.data=n.data.split(q).join(r)});flows.forEach(f=>f._h=null);paginate();draw();toc();pushSoon();saveSoon();frFind();toast(`${cnt}곳을 바꿨습니다. 되돌리기로 취소할 수 있습니다`)}

/* 긴 이름: 가장 긴 이름에 맞춰 이름 칸을 넓힌다 (글자 크기는 그대로) */
/* 긴 이름 '한 줄로, 긴 이름만 글자 줄이기': 이름 칸보다 긴 이름만 캐릭터별로 글자를 줄인다 */
function nmShrink(s){const y=document.getElementById('nmfit')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'nmfit'}));y.textContent='';
 if(s.lnm!=='shrink'||s.dl!=='play'||!D?.sp)return;const t=document.createElement('div');t.className='flow';t.style.cssText='position:absolute;visibility:hidden;left:0;top:0;width:max-content;height:auto;columns:auto';
 const ks=Object.keys(D.sp);t.innerHTML=ks.map(k=>`<b class="nm" style="float:none;display:inline-block;width:auto;margin:0;white-space:nowrap">${esc(D.sp[k].n)}</b>`).join('<br>');$('#meas').append(t);
 const av=(s.nw-s.ng)*MM;let css='';t.querySelectorAll('b').forEach((b,i)=>{const w=b.getBoundingClientRect().width;if(w>av)css+=`.flow .s-${ks[i]} .nm{font-size:calc(var(--nms)*${Math.max(.55,av/w*.98).toFixed(3)})}`});t.remove();y.textContent=css}
function nwFit(s){const st=[$('#stage'),$('#meas')];st.forEach(e=>e.style.removeProperty('--nw'));nmShrink(s);if(s.lnm!=='fit'||s.dl!=='play'||!D?.sp)return;
 const t=document.createElement('div');t.className='flow';t.style.cssText='position:absolute;visibility:hidden;left:0;top:0;width:max-content;height:auto;columns:auto';
 t.innerHTML=Object.values(D.sp).map(x=>`<b class="nm" style="float:none;display:inline-block;width:auto;margin:0;white-space:nowrap">${esc(x.n)}</b>`).join('<br>');$('#meas').append(t);
 let w=0;for(const b of t.querySelectorAll('b'))w=Math.max(w,b.getBoundingClientRect().width);t.remove();
 const nw=Math.min(Math.max(s.nw*MM,w+s.ng*MM+1.5*MM),G.tw*.45);st.forEach(e=>e.style.setProperty('--nw',nw+'px'))}
