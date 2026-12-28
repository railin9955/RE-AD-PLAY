#!/usr/bin/env node
// 디자인 점검: 토큰을 벗어난 값을 찾고, 데스크톱/태블릿/모바일로 렌더링해 스크린샷과 문제 목록을 만든다.
// 사용: node check.mjs [--out 폴더] [--lint]   (저장소 루트에서 실행, Playwright 필요)
import {createServer} from 'node:http';import {readFileSync,mkdirSync,existsSync} from 'node:fs';import {join,extname,resolve,sep,dirname} from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {tmpdir} from 'node:os';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../../..'),arg=k=>{const i=process.argv.indexOf(k);return i<0?'':process.argv[i+1]};
const out=arg('--out')||join(tmpdir(),'re-ad-check');let bad=0;const say=(w,m)=>{bad++;console.log(`✗ [${w}] ${m}`)};

/* 1. 토큰 검사: tokens.css를 쓰는 파일만 본다. 책 그림의 기하 값처럼 꼭 필요한 예외는 같은 줄에 ds-ok 주석을 단다 */
const BP=['599.98px','600px','839.98px','840px','1199.98px','1200px'];
for(const f of['renew.css','themes.css','mobile.css','lab.css']){if(!existsSync(join(root,f)))continue;
 readFileSync(join(root,f),'utf8').split('\n').forEach((l,i)=>{if(l.includes('ds-ok'))return;const at=`${f}:${i+1}`,t=l.replace(/\/\*.*?\*\//g,'');
  for(const m of t.matchAll(/(?<![\w-])((?:padding|margin|gap|column-gap|font-size|border-radius)(?:-\w+)*)\s*:([^;}]*)/g))if(/(?<![\w.-])(?!0px)\d*\.?\d+px/.test(m[2]))say(at,`토큰 대신 숫자: ${m[0].trim()}`);
  for(const m of t.matchAll(/#[0-9a-f]{3,8}\b(?=[\s,;)}])/gi))if(!/^#0000$|^#000$|^#0002$|^#0003$/.test(m[0]))say(at,`토큰 대신 색: ${m[0]}`);
  for(const m of t.matchAll(/@media\([^)]*width:([^)]+)\)/g))if(!BP.includes(m[1]))say(at,`정하지 않은 브레이크포인트: ${m[1]}`)})}
console.log(`토큰 검사: ${bad?bad+'건':'통과'}`);if(process.argv.includes('--lint'))process.exit(bad?1:0);

/* 2. 렌더링 */
let pw;const req=createRequire(import.meta.url);try{pw=req('playwright')}catch{console.log('Playwright가 없습니다: npm i -g playwright 뒤에 npx playwright install chromium');process.exit(2)}
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const srv=createServer((q,r)=>{const p=resolve(root,'.'+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!p.startsWith(root+sep)||!existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MT[extname(p)]||'application/octet-stream'});r.end(readFileSync(p))});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`;mkdirSync(out,{recursive:true});
const VIEW=[['desktop',1440,900,false],['tablet',768,1024,true],['mobile',390,844,true]];
/* 점검용 책: 배포하는 화면에는 예시 책이 없으므로 여기서 만들어 연다 */
const LINE=(k,n,t,c='')=>`<p class="l s-${k}${c}"><span class="av"></span><b class="nm">${n}</b>${t}</p>`,CH=n=>({html:`<h1>${n}장 점검용 제목</h1>`+Array.from({length:9},(_,i)=>`<p class="n">지문 자리입니다. 줄바꿈과 여백을 보려고 조금 길게 적은 문장이 이어집니다.</p>`+LINE(0,'진행자','짧은 대사입니다.')+LINE(1,'이름이 긴 캐릭터','조금 더 긴 대사로 두 줄이 되는지, 이름 칸과 글이 어긋나지 않는지 봅니다.')+LINE(1,'이름이 긴 캐릭터','이어지는 대사입니다.',' c')+(i%3?'':`<h2>소제목 ${i/3+1}</h2><p class="r s-1"><b class="nm">이름이 긴 캐릭터</b>관찰력 65 <span class="ok">44 → 보통 성공</span></p>`)).join('')});
const BOOK=JSON.stringify({kind:'logbook',v:1,title:'화면 점검용 책',sub:'세션 로그북',author:'편집부',sp:{0:{n:'진행자',c:'#555555'},1:{n:'이름이 긴 캐릭터',c:'#3566c8'}},ch:[1,2,3].map(CH),S:{},base:{},assets:{}});
/* 화면마다 볼 상태: [이름, 준비] */
const open=t=>p=>p.evaluate(t=>{if(document.querySelector('#app').classList.contains('noside'))document.querySelector('#b-side').click();if(document.querySelector('#t-'+t).getAttribute('aria-selected')!=='true')document.querySelector('#t-'+t).click()},t);
const close=p=>p.evaluate(()=>{if(!document.querySelector('#app').classList.contains('noside'))document.querySelector('#b-side').click()});
const STATE=[['book',close],['toc',open('toc')],['panel',open('pan')],['cover',open('cov')],['color',open('uic')],['pdf',async p=>{await close(p);await p.click('#b-pdf')}]];
/* 자동 점검: 넘침, 잘린 글자, 작은 누름 영역, 겹친 버튼, 왼쪽 맞춤 */
const audit=touch=>{const o=[],vis=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>0,nm=e=>(e.id?'#'+e.id:e.className?.baseVal??('.'+String(e.className).trim().split(/\s+/)[0]))+' "'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,16)+'"';
 const top=document.querySelector('dialog[open]')||document.querySelector('#app'),D=document.documentElement;
 if(D.scrollWidth>innerWidth)o.push(`가로 넘침 ${D.scrollWidth}px`);
 const scr=e=>{for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX+s.overflowY))return p}return null};
 /* 다른 층(아래쪽 시트, 대화상자)에 가려진 것은 빼고 본다 */
 const seen=e=>{const r=e.getBoundingClientRect(),x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)),h=document.elementFromPoint(x,y);return!h||e.contains(h)||h.contains(e)||!h.closest('#side,dialog,.pop,#lab')||e.closest('#side,dialog,.pop,#lab')===h.closest('#side,dialog,.pop,#lab')};
 const ui=[...top.querySelectorAll('button,select,input:not([type=hidden])')].filter(e=>vis(e)&&!e.closest('#stage,#cst,#meas')&&seen(e));
 for(const e of ui){const r=e.getBoundingClientRect(),sc=scr(e);if(!sc&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1))o.push(`화면 밖 ${nm(e)}`);
  if(sc){const q=sc.getBoundingClientRect();if(r.right>q.right+1&&!/auto|scroll/.test(getComputedStyle(sc).overflowX)||r.right>q.right+1&&sc.matches('#pan,#cov,#uic,#tl'))o.push(`패널 밖으로 넘침 ${nm(e)}`)}
  if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1&&!e.closest('#chs'))o.push(`글자 잘림 ${nm(e)}`);
  const lb=e.labels?.[0]?.getBoundingClientRect(),h=Math.max(r.height,lb?.height||0),w=Math.max(r.width,lb?.width||0),min=touch&&e.closest('#top,#bar,#cbar,#rail,#nav')&&!e.closest('#edge')?44:24;
  if((h<min-.5||w<min-.5)&&e.type!=='range'&&!e.closest('.swatch'))o.push(`누름 영역 ${Math.round(w)}×${Math.round(h)} ${nm(e)}`)}
 const bs=ui.filter(e=>!scr(e)&&!e.closest('#edge'));for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i].getBoundingClientRect(),b=bs[j].getBoundingClientRect(),x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>1&&y>1&&!bs[i].contains(bs[j])&&!bs[j].contains(bs[i]))o.push(`겹침 ${nm(bs[i])} / ${nm(bs[j])}`)}
 /* 같은 패널 안의 제목, 묶음 이름, 라벨은 왼쪽 끝이 같아야 한다 */
 const sd=document.querySelector('#side');if(top.id==='app'&&vis(sd)){const L={};for(const e of sd.querySelectorAll('#sh,.lh,summary,.g>.ct>label')){if(!vis(e))continue;const g=document.createRange();g.selectNodeContents(e);const x=Math.round(g.getBoundingClientRect().left-sd.getBoundingClientRect().left);(L[x]||=[]).push(e.textContent.trim().slice(0,12))}const k=Object.keys(L);if(k.length>1)o.push('왼쪽 맞춤이 어긋남 '+k.map(x=>`${x}px: ${L[x][0]}`).join(', '))}
 return[...new Set(o)]};
const b=await pw.chromium.launch();try{for(const[n,w,h,touch]of VIEW){const found={},c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await c.newPage();p.on('pageerror',e=>say(n,'스크립트 오류: '+e.message));
 await p.goto(url);await p.waitForFunction(()=>window.ready);await p.evaluate(b=>openBackup(b),BOOK);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 for(const[s,go]of STATE){await go(p);await p.waitForTimeout(350);await p.screenshot({path:join(out,`${n}-${s}.png`)});for(const m of await p.evaluate(audit,touch))(found[m]||=[]).push(s)}
 for(const[m,s]of Object.entries(found))say(`${n}/${s.length===STATE.length?'전체':s.join(',')}`,m);
 await c.close()}}finally{await b.close();srv.close()}
console.log(`\n스크린샷: ${out}\n${bad?`문제 ${bad}건`:'문제 없음'}`);process.exit(bad?1:0);
