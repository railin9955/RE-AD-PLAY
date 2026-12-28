'use strict';
/* PDF 내보내기: 화면과 같은 조판을 재서 글자를 벡터로 옮긴다. 글꼴은 쓰인 글자만 심는다. */
{
const script=s=>new Promise((r,j)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=()=>j(Error('라이브러리를 불러오지 못했습니다'));document.head.append(e)});
const tick=()=>new Promise(r=>setTimeout(r));
const parseCol=c=>{const m=c.match(/[\d.]+/g)?.map(Number)||[0,0,0];return{c:m.slice(0,3),a:m[3]??1}};
let out=null;

/* fontkit은 글자 자료가 4바이트에 맞지 않으면 추려 넣을 때 글자를 빠뜨리고, 힌트 표(cvt 등)가 있으면 멈춘다.
   배포하는 글꼴 파일은 원본 그대로 두고, 읽은 뒤 메모리에서만 힌트를 빼고 자리를 맞춘다. 글자 모양은 그대로다 */
function plainTtf(buf){const v=new DataView(buf),n=v.getUint16(4),T=[],HINT=['fpgm','prep','cvt '];if(![0x10000,0x74727565].includes(v.getUint32(0)))return buf;
 for(let i=0;i<n;i++){const p=12+i*16;T.push({t:String.fromCharCode(...new Uint8Array(buf,p,4)),p,o:v.getUint32(p+8),l:v.getUint32(p+12)})}
 const tb=k=>T.find(x=>x.t===k),glyf=tb('glyf'),loca=tb('loca'),head=tb('head'),maxp=tb('maxp');if(!glyf||!loca||!head||!maxp)return buf;
 const N=v.getUint16(maxp.o+4),lg=v.getInt16(head.o+50),L=Array.from({length:N+1},(_,i)=>lg?v.getUint32(loca.o+i*4):v.getUint16(loca.o+i*2)*2);if(!T.some(x=>HINT.includes(x.t))&&L.every(x=>x%4===0))return buf;
 const G=new Uint8Array(glyf.l+N*4),g=new DataView(G.buffer),S=[];let e=0;
 for(let i=0;i<N;i++){S.push(e);const a=glyf.o+L[i],l=L[i+1]-L[i];if(l<=0)continue;const src=new Uint8Array(buf,a,l),nc=v.getInt16(a);let q=l;
  if(nc>=0){const p=10+nc*2,il=v.getUint16(a+p);G.set(src.subarray(0,p),e);g.setUint16(e+p,0);G.set(src.subarray(p+2+il),e+p+2);q=l-il}
  else{let p=10,f;do{f=v.getUint16(a+p);p+=4+(f&1?4:2)+(f&8?2:f&64?4:f&128?8:0)}while(f&32);G.set(src.subarray(0,p),e);for(let r=10,h;r<p;r+=4+(h&1?4:2)+(h&8?2:h&64?4:h&128?8:0)){h=v.getUint16(a+r);g.setUint16(e+r,h&~0x100)}q=p}
  e+=(q+3)&~3}
 S.push(e);const at=(buf.byteLength+3)&~3,lo=at+e,out=new Uint8Array(lo+S.length*4),w=new DataView(out.buffer);out.set(new Uint8Array(buf));out.set(G.subarray(0,e),at);S.forEach((s,i)=>w.setUint32(lo+i*4,s));w.setInt16(head.o+50,1);
 const K=T.filter(x=>!HINT.includes(x.t));w.setUint16(4,K.length);K.forEach((x,i)=>{const p=12+i*16;out.set(new Uint8Array(buf,x.p,16),p);if(x===glyf){w.setUint32(p+8,at);w.setUint32(p+12,e)}if(x===loca){w.setUint32(p+8,lo);w.setUint32(p+12,S.length*4)}});return out.buffer}
async function build({range,bg,bleed,progress}){
 if(!window.PDFLib)await script('lib/pdf-lib.min.js');if(!window.fontkit)await script('lib/fontkit.min.js');
 const L=PDFLib,doc=await L.PDFDocument.create();doc.registerFontkit(fontkit);doc.setTitle(D.title||'로그북');if(D.author)doc.setAuthor(D.author);doc.setCreator('로그북 편집기');
 const S=D.S,K=.75,BL=bleed?3*MM:0,PH=(G.H+2*BL)*K,fc={},ic={};
 const warn=new Set();
 const font=async file=>fc[file]??=(async()=>{const u=CF[file];if(u?.w2){warn.add(u.n);return null}let buf;if(u)buf=await u.b.arrayBuffer();else{const r=await fetch(`fonts/${file}.ttf`);if(!r.ok)throw Error('글꼴을 불러오지 못했습니다');buf=await r.arrayBuffer()}
  if(!u?.cff)buf=plainTtf(buf);
  let f;try{f=await doc.embedFont(buf,{subset:!u?.cff,features:{liga:false,kern:false}})}catch(e){if(!u)throw e;warn.add(u.n);return null}f.set=new Set(f.getCharacterSet());return f})();
 const pageSet=pages.map((p,g)=>({p,g})).filter(({p})=>range==='all'||range==='ebook'||p.id===range),P=new Map();
 for(const{p,g}of pageSet){const pg=doc.addPage([(G.W+2*BL)*K,PH]);if(BL)pg.setTrimBox(BL*K,BL*K,G.W*K,G.H*K);P.set(g,{pg,f:new Map(),o:new Map()});
  const dark=p.sl===2,pc=pgc(g),c=pc||(dark?G.dkbg:G.paper);if(pc||p.id&&(dark||bg)||!p.id&&bg)box(P.get(g),-BL,-BL,G.W+2*BL,G.H+2*BL,{c:rgb(c),a:1})}
 function gs(q,a){if(a>=.995)return null;const k=a.toFixed(2);if(!q.o.has(k))q.o.set(k,q.pg.node.newExtGState('GS',doc.context.obj({Type:'ExtGState',ca:+k,CA:+k})));return q.o.get(k)}
 function rr(X,Y,W,H,r){r=Math.min(r,W/2,H/2);if(!(r>.1))return[L.rectangle(X,Y,W,H)];const k=r*.5523,b=L.appendBezierCurve;return[L.moveTo(X+r,Y),L.lineTo(X+W-r,Y),b(X+W-r+k,Y,X+W,Y+r-k,X+W,Y+r),L.lineTo(X+W,Y+H-r),b(X+W,Y+H-r+k,X+W-r+k,Y+H,X+W-r,Y+H),L.lineTo(X+r,Y+H),b(X+r-k,Y+H,X,Y+H-r+k,X,Y+H-r),L.lineTo(X,Y+r),b(X,Y+r-k,X+r-k,Y,X+r,Y),L.closePath()]}
 /* 단 사이에 걸친 요소는 getBoundingClientRect가 여러 단을 합친 큰 상자가 되므로, 첫 조각의 위치와 원래 크기를 쓴다 */
 function box1(e){const R=e.getClientRects()[0];return R?{left:R.left,top:R.top,width:e.offsetWidth,height:e.offsetHeight}:{left:0,top:0,width:0,height:0}}
 function box(q,x,y,w,h,col){if(!col.a)return;const s=gs(q,col.a),o=[L.pushGraphicsState()];if(s)o.push(L.setGraphicsState(s));o.push(L.setFillingRgbColor(...col.c.map(v=>v/255)),...rr((x+BL)*K,PH-(y+h+BL)*K,w*K,h*K,(col.rad||0)*K),L.fill(),L.popGraphicsState());q.pg.pushOperators(...o)}
 // x,y는 기준선 왼쪽 끝(px)
 function text(q,f,str,x,y,size,col,{bold,ital,ls=0,rot=0}={}){if(!col.a)return;let k=q.f.get(f);if(!k)q.f.set(f,k=q.pg.node.newFontDictionary(f.name,f.ref));
  const s=gs(q,col.a),rg=col.c.map(v=>v/255),cs=Math.cos(-rot),sn=Math.sin(-rot),sk=ital?.25:0,o=[L.pushGraphicsState()];if(s)o.push(L.setGraphicsState(s));o.push(L.setFillingRgbColor(...rg));
  if(bold)o.push(L.setStrokingRgbColor(...rg),L.setLineWidth(size*K*.028),L.setTextRenderingMode(L.TextRenderingMode.FillAndOutline));
  o.push(L.beginText(),L.setFontAndSize(k,size*K),L.setCharacterSpacing(ls*K),L.setTextMatrix(cs,sn,sk*cs-sn,sk*sn+cs,(x+BL)*K,PH-(y+BL)*K),L.showText(f.encodeText(str)),L.endText(),L.popGraphicsState());q.pg.pushOperators(...o)}
 // 글자마다 그 글자를 가진 글꼴을 고른다
 const chain=async(fam,bold)=>{const F=FONTS[fam]||FONTS.GB,a=[{f:await font(bold&&F[2]?F[2]:F[1]),syn:bold&&!F[2]}];if(fam!=='GB')a.push({f:await font(bold?'gb7':'gb4'),syn:false});return a.filter(x=>x.f)};
 const missing=new Set();
 const pick=async(ch,a)=>{const cp=ch.codePointAt(0);for(const x of a)if(x.f.set.has(cp))return x;const j=await font('jp4');if(j.set.has(cp))return{f:j,syn:a[0].syn};missing.add(ch);return null};
 const emo={};async function emoji(q,ch,x,y,size){const c=document.createElement('canvas'),z=Math.ceil(size*5);c.width=c.height=z*1.5;const t=c.getContext('2d');t.font=`${z}px sans-serif`;t.textBaseline='alphabetic';t.fillText(ch,0,z*1.1);const im=await(emo[ch+z]??=doc.embedPng(c.toDataURL('image/png')));const s=size*1.5*K;q.pg.drawImage(im,{x:(x+BL)*K,y:PH-(y+BL)*K-size*.4*K,width:s,height:s})}
 // 면주(쪽수·머리글)
 {const a=await chain(S.fb,false),sz=S.pns*PT,col={c:rgb(G.sub),a:1};for(const{g}of pageSet)for(const f of furn(g)){let rs=[],w=0;for(const ch of f.t){const x=await pick(ch,a);if(!x)continue;const l=rs.at(-1);l?.f===x.f?l.s+=ch:rs.push({f:x.f,s:ch})}for(const r of rs)w+=r.w=r.f.widthOfTextAtSize(r.s,sz);let x=f.x-(f.a==='r'?w:f.a==='c'?w/2:0);for(const r of rs){text(P.get(g),r.f,r.s,x,f.b,sz,col);x+=r.w}}}
 const baseC=new Map();function base(cs,host){const k=cs.fontFamily+cs.fontSize+cs.fontWeight;if(!baseC.has(k)){const s=document.createElement('div');s.style.cssText=`position:absolute;white-space:nowrap;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};line-height:2`;s.innerHTML='가<i style="display:inline-block;width:1px;height:0"></i>';host.append(s);const r=document.createRange();r.selectNodeContents(s.firstChild);baseC.set(k,s.lastChild.getBoundingClientRect().bottom-r.getBoundingClientRect().top);s.remove()}return baseC.get(k)}
 // 표지: side가 없으면 펼친 한 장, 있으면 그 면만 한 쪽으로
 async function cover(side){const c=D.cover,g=geo(c),v=side?g.p[side]:{x:0,w:g.tw},sh=v.x*MM,wd=[(v.w*MM+2*BL)*K,PH],pg=side==='f'?doc.insertPage(0,wd):doc.addPage(wd),q={pg,f:new Map(),o:new Map()};if(BL)pg.setTrimBox(BL*K,BL*K,v.w*MM*K,G.H*K);
  box(q,-BL,-BL,v.w*MM+2*BL,G.H+2*BL,{c:rgb(c.bg),a:1});for(const k of LK){const b=bgRect(c,g,k);if(!b)continue;const X=(b.r.x*MM-sh+BL)*K,Y=PH-((b.r.y+b.r.h)*MM+BL)*K,W=b.r.w*MM*K,Hh=b.r.h*MM*K;pg.pushOperators(L.pushGraphicsState(),L.rectangle(X,Y,W,Hh),L.clip(),L.endPath());await img({q,x:b.x*MM-sh,y:b.y*MM},b.w*MM,b.h*MM,b.l.a,fxL(b.l).op,b.l);
   if(!b.l.dim);else if(c.dimm==='a')box(q,b.r.x*MM-sh,b.r.y*MM,b.r.w*MM,b.r.h*MM,{c:rgb(c.dimc),a:b.l.dim});else{const cn=document.createElement('canvas');cn.width=2;cn.height=512;const x=cn.getContext('2d'),gr=x.createLinearGradient(0,0,0,512),[r,e,u]=rgb(c.dimc);gr.addColorStop(.35,`rgba(${r},${e},${u},0)`);gr.addColorStop(.9,`rgba(${r},${e},${u},${b.l.dim})`);x.fillStyle=gr;x.fillRect(0,0,2,512);pg.drawImage(await doc.embedPng(cn.toDataURL('image/png')),{x:X,y:Y,width:W,height:Hh})}
   pg.pushOperators(L.popGraphicsState())}
  const f=document.createElement('div');f.className='cvx';f.innerHTML=c.items.map(i=>itemHtml(i,g)).join('');$('#meas').append(f);tpFix(f);
  try{const o=f.getBoundingClientRect(),rg=document.createRange();for(const e of f.children){const i=c.items.find(x=>x.id===e.dataset.i),R=e.getBoundingClientRect(),x0=R.left-o.left-sh,y0=R.top-o.top;
   if(i.k==='b'){/* 재단선에 닿은 상자는 도련까지 늘린다 */const X=v.w*MM,l=x0<1?-BL:x0,t=y0<1?-BL:y0,r=x0+R.width>X-1?Math.max(X+BL,x0+R.width):x0+R.width,d=y0+R.height>G.H-1?Math.max(G.H+BL,y0+R.height):y0+R.height;box(q,l,t,r-l,d-t,{c:rgb(i.color),a:i.op});continue}if(i.k==='i'){await img({q,x:x0,y:y0},R.width,R.height,i.a,i.op);continue}
   const cs=getComputedStyle(e),sz=i.size*PT,asc=base(cs,$('#meas')),a=await chain(i.font,i.bold),col={c:rgb(i.color),a:i.op},cx=x0+R.width/2,cy=y0+R.height/2,rot=i.dir==='r'?Math.PI/2:0,ls=i.dir==='v'?0:i.ls*sz;
   const put=async(str,r)=>{let x=r.left-o.left-sh,y=r.top-o.top+asc;const runs=[];for(const ch of str){const z=await pick(ch,a),l=runs.at(-1);if(l&&z&&l.g?.f===z.f)l.s+=ch;else runs.push({g:z,s:ch})}
    for(const u of runs){const[px,py]=rot?[cx-(y-cy),cy+(x-cx)]:[x,y];if(!u.g){await emoji(q,u.s,px,py,sz);x+=sz*1.3;continue}text(q,u.g.f,u.s,px,py,sz,col,{bold:u.g.syn,ls,rot});x+=u.g.f.widthOfTextAtSize(u.s,sz)+ls*[...u.s].length}};
   const w=document.createTreeWalker(e,4);let n;while(n=w.nextNode())for(const m of n.data.matchAll(/\S+/g)){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const rs=[...rg.getClientRects()].filter(r=>r.width);if(rs.length===1){await put(m[0],rs[0]);continue}let k=m.index;for(const ch of m[0]){rg.setStart(n,k);rg.setEnd(n,k+=ch.length);const r=[...rg.getClientRects()].find(r=>r.width);if(r)await put(ch,r)}}
  }}finally{f.remove()}}
 const ids=[...new Set(pageSet.map(({p})=>p.id).filter(Boolean))];let done=0;
 for(const id of ids){const f=document.createElement('div');f.className='flow xp';f.innerHTML=fronts[id]??D.ch.find(c=>c.id===id).html;$('#meas').append(f);
  try{const g0=pages.findIndex(p=>p.id===id),o=f.getBoundingClientRect();
  const at=r=>{const c=Math.max(0,Math.floor((r.left-o.left+2)/G.P)),g=g0+c,q=P.get(g);return q&&{q,x:r.left-o.left-c*G.P+(g%2?G.mo:G.mi),y:r.top-o.top+G.mt}};
  const cc=new Map(),css=e=>{let v=cc.get(e);if(!v){const s=getComputedStyle(e);let a=1;for(let p=e;p&&p!==f;p=p.parentElement){const x=+getComputedStyle(p).opacity;if(x<1)a*=x}v={fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,size:parseFloat(s.fontSize),col:parseCol(s.color),bold:+s.fontWeight>=600,ital:s.fontStyle==='italic',ls:parseFloat(s.letterSpacing)||0,op:a,disp:s.display,bg:parseCol(s.backgroundColor),s,fam:s.fontFamily.split(',')[0].replace(/["' ]/g,'')};cc.set(e,v)}return v};
  // 바탕, 선, 이미지
  for(const e of f.querySelectorAll('*')){const v=css(e);if(e.tagName==='IMG'){const a=D.assets[e.dataset.a],r=box1(e),p=a&&r.width&&at(r);if(p)await img(p,r.width,r.height,e.dataset.a);continue}
   if(e.className==='av'){if(v.disp!=='none'&&v.s.visibility!=='hidden'||v.disp!=='none'){const k=[...e.parentElement.classList].find(c=>c.startsWith('s-'))?.slice(2),a=D.sp[k]?.a,r=box1(e),p=a&&D.assets[a]&&r.width&&at(r);if(p)await img(p,r.width,r.height,a)}continue}
   const bt=parseFloat(v.s.borderTopWidth),bb=parseFloat(v.s.borderBottomWidth);if(v.bg.a||bt||bb)for(const r of e.getClientRects()){const p=at(r);if(!p)continue;if(v.bg.a)box(p.q,p.x,p.y,r.width,r.height,{c:v.bg.c,a:v.bg.a*v.op,rad:parseFloat(v.s.borderTopLeftRadius)||0});
    if(bt)box(p.q,p.x,p.y,r.width,.6,parseCol(v.s.borderTopColor));if(bb){const c=parseCol(v.s.borderBottomColor),y=p.y+r.height;if(v.s.borderBottomStyle==='dotted'){const yy=y-v.size*.25;for(let x=p.x;x<p.x+r.width;x+=3)box(p.q,x,yy,1,1,c)}else box(p.q,p.x,y-.6,r.width,.6,c)}}
   if(e.classList.contains('dvd')||D.rdv&&e.classList.contains('r'))await dvImg(e);
  }
  async function dvImg(e){const s=window.dvSvgFor?.(e);if(!s)return;const r=e.getBoundingClientRect(),c=at({left:r.left+r.width/2,top:r.top});if(!c)return;const p={q:c.q,x:c.x-r.width/2,y:c.y};const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.svg);try{await im.decode()}catch{return}
   const k=4,cn=document.createElement('canvas');cn.width=Math.ceil((s.W+2*s.M)*k);cn.height=Math.ceil((s.H+2*s.M)*k);cn.getContext('2d').drawImage(im,0,0,cn.width,cn.height);
   p.q.pg.drawImage(await doc.embedPng(cn.toDataURL('image/png')),{x:(p.x-s.M+BL)*K,y:PH-(p.y+s.H+s.M+BL)*K,width:(s.W+2*s.M)*K,height:(s.H+2*s.M)*K})}
  // 글자
  const w=document.createTreeWalker(f,4),rg=document.createRange();let n,cnt=0;
  /* 특수문자 장식은 책 글꼴에 없는 글자가 많아, 화면과 같은 글꼴과 너비로 그림을 만들어 넣는다 */
  async function ornImg(e,v){const r=e.getBoundingClientRect(),c=at(r);if(!c||!r.width||!r.height)return;const k=6,m=2,cn=document.createElement('canvas');cn.width=Math.ceil((r.width+2*m)*k);cn.height=Math.ceil((r.height+2*m)*k);const x=cn.getContext('2d');x.scale(k,k);x.translate(m,m);x.beginPath();x.rect(0,-m,r.width,r.height+2*m);x.clip();
   x.font=`${v.fontWeight} ${v.fontSize} ${v.fontFamily}`;x.fillStyle=v.s.color;const dg=parseFloat(v.s.getPropertyValue('--dvg'))||0;if(dg){x.shadowColor=okHex(v.s.getPropertyValue('--dvgc').trim())+Math.round(dg*255).toString(16).padStart(2,'0');x.shadowBlur=dg*.5*v.size*k}
   const g=x.measureText(e.textContent),h=g.fontBoundingBoxAscent+g.fontBoundingBoxDescent;x.fillText(e.textContent,0,(r.height-h)/2+g.fontBoundingBoxAscent);
   c.q.pg.drawImage(await doc.embedPng(cn.toDataURL('image/png')),{x:(c.x-m+BL)*K,y:PH-(c.y+r.height+m+BL)*K,width:(r.width+2*m)*K,height:(r.height+2*m)*K,opacity:v.op})}
  while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement,v=css(e);if(v.disp==='none')continue;if(e.classList.contains('dvo')){await ornImg(e,v);continue}if(++cnt%250===0){progress((done+.5)/ids.length);await tick()}
   const asc=base(v,$('#meas')),a=await chain(v.fam,v.bold),fx=e.closest('.fx'),is=k=>fx?.classList.contains(k),kk=e.classList.contains('k')?e:null,und=!!e.closest('u'),dot=is('dot'),col={c:v.col.c,a:v.col.a*v.op};
   if(is('blur')){const dk=e.closest('.dark');col.c=rgb(dk?'#f1eaee':G.ink);col.a=v.op}
   const put=async(str,r)=>{const p=at(r);if(!p)return;let x=p.x,y=p.y+asc,rot=0;if(kk){const av=+kk.style.getPropertyValue('--a')||0,bv=+kk.style.getPropertyValue('--b')||0;if(is('shake')){y+=av*S.jit*v.size;rot=bv*S.jit*120*Math.PI/180;/* 글자 가운데를 축으로 돌린다 */const cx=r.width/2,cy=-v.size*.35,c=Math.cos(rot),s=Math.sin(rot);x+=cx-(cx*c-cy*s);y+=cy-(cx*s+cy*c)}if(is('wave'))y+=av*S.wav*v.size}
    const runs=[];for(const ch of str){const g=await pick(ch,a);const l=runs.at(-1);if(l&&g&&l.g?.f===g.f)l.s+=ch;else runs.push({g,s:ch})}
    for(const u of runs){if(!u.g){await emoji(p.q,u.s,x,y,v.size);x+=v.size*1.3;continue}const op={bold:u.g.syn,ital:v.ital,ls:v.ls,rot},T=(dx,dy,c)=>text(p.q,u.g.f,u.s,x+dx,y+dy,v.size,c,op);
     if(is('blur')){const R=S.blr*v.size;for(const[k,m]of[[.25,6],[.6,10],[1,12]])for(let i=0;i<m;i++)T(Math.cos(i/m*6.283)*R*k,Math.sin(i/m*6.283)*R*k,{c:col.c,a:col.a*.055})}
     else{const dvb=e.closest('.dvd'),dg=dvb||D.rdv&&e.closest('.r')?parseFloat(v.s.getPropertyValue(dvb?'--dvg':'--rvg'))||0:0;if(dg>0){const gc=rgb(okHex(v.s.getPropertyValue(dvb?'--dvgc':'--rvgc').trim())),R=dg*.3*v.size;for(let i=0;i<12;i++)T(Math.cos(i/12*6.283)*R,Math.sin(i/12*6.283)*R,{c:gc,a:.03+.05*dg})}
      if(is('glitch')){T(-S.gli*v.size,0,{c:[224,36,94],a:.67});T(S.gli*v.size,0,{c:[18,165,200],a:.67})}T(0,0,col)}
     if(runs.length>1)x+=u.g.f.widthOfTextAtSize(u.s,v.size)+v.ls*[...u.s].length}
    if(dot){const d=v.size*.13;p.q.pg.drawCircle({x:(p.x+r.width/2+BL)*K,y:PH-(p.y+BL-v.size*.12)*K,size:d*K,color:L.rgb(...col.c.map(z=>z/255))})}};
   for(const m of n.data.matchAll(/\S+/g)){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const rs=[...rg.getClientRects()].filter(r=>r.width);if(!rs.length)continue;
    if(rs.length===1&&!dot)await put(m[0],rs[0]);else{let i=m.index;for(const ch of m[0]){rg.setStart(n,i);rg.setEnd(n,i+=ch.length);const r=[...rg.getClientRects()].find(r=>r.width);if(r)await put(ch,r)}}}
   if(und){rg.selectNodeContents(n);for(const r of rg.getClientRects()){const p=at(r);if(p)box(p.q,p.x,p.y+asc+v.size*.1,r.width,Math.max(.6,v.size*.055),col)}}
  }}finally{f.remove()}
  progress(++done/ids.length);await tick()}
 async function img(p,w,h,id,opacity=1,l){const a=D.assets[id],f=l&&hasFx(l),key=f?fxKey(l):id,png=a.b.type==='image/png';
  ic[key]??=await(async()=>{let buf;if(f){const bm=await createImageBitmap(a.b),cv=fxCanvas(bm,l,1e5);bm.close?.();buf=await(await new Promise(r=>cv.toBlob(r,png?'image/png':'image/jpeg',.93))).arrayBuffer()}else buf=await a.b.arrayBuffer();return png?doc.embedPng(buf):doc.embedJpg(buf)})();
  const bm={multiply:'Multiply',screen:'Screen',overlay:'Overlay','soft-light':'SoftLight',darken:'Darken',lighten:'Lighten'}[l?fxL(l).bl:''];p.q.pg.drawImage(ic[key],{x:(p.x+BL)*K,y:PH-(p.y+h+BL)*K,width:w*K,height:h*K,opacity,...(bm?{blendMode:L.BlendMode[bm]}:{})})}
 if(range==='cover')await cover();if(range==='ebook'){await cover('f');await cover('b')}
 return{bytes:await doc.save(),n:doc.getPageCount(),missing:[...missing],warn:[...warn]}
}
window.buildPdf=build;

$('#b-pdf').onclick=()=>{hidePops();out=null;$('#x-sv').hidden=true;$('#x-go').hidden=false;$('#x-p').hidden=true;if(isCov())xs('cover');else if(xv()==='cover')xs('all');xr();$('#x-m').textContent='글자는 선택하고 검색할 수 있는 상태로 저장됩니다.';$('#d-pdf').showModal()};
const xv=()=>$('#x-r input:checked')?.value||'all',xs=v=>{const i=$(`#x-r input[value="${v}"]`);if(i)i.checked=true},xch=()=>xv()==='all'&&$('#x-ch').checked;
const xr=()=>{const v=xv(),c=v==='cover';$('#x-chl').hidden=v!=='all';$('#x-bg').closest('label').hidden=c;$('#x-bl').checked=c};$('#x-r').addEventListener('change',xr);
for(const i of['x-r','x-ch','x-bg','x-bl'])$('#'+i).addEventListener('change',()=>{out=null;$('#x-sv').hidden=true;$('#x-go').hidden=false});
$('#x-go').onclick=async()=>{const b=$('#x-go'),m=$('#x-m'),p=$('#x-p');
 const cid=cur().map(g=>pages[g]?.id).find(i=>i&&i[0]!=='_');if(xch()&&!cid){m.textContent='지금 보는 쪽에는 본문 장이 없습니다. 본문으로 이동한 뒤 다시 눌러 주십시오.';return}
 b.disabled=true;p.hidden=false;p.value=0;m.textContent='글자를 앉히는 중입니다.';if(cmp)setCmp(false);if(ccmp)cset(false);
 try{await document.fonts.ready;vars();M.clear();paginate();draw();const r=await build({range:xch()?cid:xv(),bg:$('#x-bg').checked,bleed:$('#x-bl').checked,progress:v=>p.value=v});out=new Blob([r.bytes],{type:'application/pdf'});
  m.textContent=`${r.n}쪽, ${(out.size/1048576).toFixed(1)}MB로 만들었습니다. 저장을 눌러 주십시오.`+(r.missing.length?` 글꼴에 없는 글자 ${r.missing.slice(0,8).join(' ')} 는 그림으로 넣었습니다.`:'')+(r.warn.length?` ${r.warn.join(', ')} 글꼴은 PDF에 넣지 못해서 고운바탕으로 바꿨습니다. TTF나 OTF 파일로 다시 올려 보십시오.`:'');b.hidden=true;$('#x-sv').hidden=false}
 catch(e){console.error(e);m.textContent='PDF를 만들지 못했습니다: '+e.message}finally{b.disabled=false;p.hidden=true}};
$('#x-sv').onclick=async()=>{if(out&&await saveFile(fname(xv()==='cover'?' 표지.pdf':xv()==='ebook'?' 표지와 본문.pdf':'.pdf'),out)){$('#d-pdf').close();toast('PDF를 저장했습니다')}};
}
