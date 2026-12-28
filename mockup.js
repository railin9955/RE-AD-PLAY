'use strict';
/* 실물 책 미리보기: 지금 표지를 실제 판형과 책등 두께의 입체 책에 입혀 돌려 본다.
   표지는 PDF와 같은 배치(coverHtml의 요소)를 재서 캔버스에 그리고, 책은 WebGL2로 그린다. 외부 라이브러리는 쓰지 않는다. */
{
const DF={lay:0,yw:-34,pt:9,zm:.95,fv:26,la:10,lh:38,am:.7,gl:.25,cr:.6,sh:.6,pc:'#f3eee1',bg:'#d8d5cc',tr:false,ar:'1:1'};
const VW=[['앞표지',{lay:0,yw:-34,pt:9}],['뒤표지',{lay:0,yw:-146,pt:9}],['책등',{lay:0,yw:-78,pt:6}],['눕혀서',{lay:1,yw:-28,pt:34}],['위에서',{lay:1,yw:0,pt:80}]];
const SL=[['mk-g1',[['yw','좌우 돌리기',-180,180,1,'°'],['pt','위아래 돌리기',0,85,1,'°'],['zm','크기',.5,2.2,.01,'배'],['fv','원근',8,60,1,'°']]],
 ['mk-g2',[['la','빛 방향',-180,180,1,'°'],['lh','빛 높이',15,80,1,'°'],['am','바탕 밝기',.2,1,.01,''],['sh','그림자',0,1,.01,''],['gl','코팅 광택',0,1,.01,''],['cr','접은 자국',0,1,.01,'']]]];
const AR={'1:1':[1,1],'16:9':[16,9],'4:5':[4,5]},LONG=2400,BGS=['#d8d5cc','#ffffff','#2b2f31','#c9d6c2'];
const $m=s=>document.querySelector(s),dl=$m('#d-mk');let cv=$m('#mk-cv'),m={...DF},gl=null,pr,tex,geoB=null,anim=0,raf=0;

/* ── 표지를 캔버스에 그리기 (재단선 안쪽만). k = 1mm당 px ── */
async function coverCanvas(k){const c=D.cover,g=geo(c),cn=document.createElement('canvas'),z=k/MM;cn.width=Math.round(g.tw*k);cn.height=Math.round(g.h*k);
 const x=cn.getContext('2d');x.scale(z,z);x.imageSmoothingQuality='high';x.fillStyle=c.bg;x.fillRect(0,0,g.tw*MM,g.h*MM);
 const pic=async(a,l)=>{const i=new Image;i.src=url(a);await i.decode();return l&&hasFx(l)?fxCanvas(i,l,3000):i};
 for(const s of LK){const b=bgRect(c,g,s);if(!b)continue;const l=fxL(b.l),r=[b.r.x,b.r.y,b.r.w,b.r.h].map(v=>v*MM);x.save();x.beginPath();x.rect(...r);x.clip();
  x.globalAlpha=l.op;x.globalCompositeOperation=l.bl==='normal'?'source-over':l.bl;x.drawImage(await pic(l.a,l),b.x*MM,b.y*MM,b.w*MM,b.h*MM);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(l.dim){const q=a=>`rgba(${rgb(c.dimc).join()},${a})`;if(c.dimm==='g'){const d=x.createLinearGradient(0,r[1],0,r[1]+r[3]);d.addColorStop(.35,q(0));d.addColorStop(.9,q(l.dim));x.fillStyle=d}else x.fillStyle=q(l.dim);x.fillRect(...r)}x.restore()}
 const f=document.createElement('div');f.className='cvx';f.innerHTML=c.items.map(i=>itemHtml(i,g)).join('');$m('#meas').append(f);
 try{await Promise.all(c.items.filter(i=>i.k==='t').map(i=>document.fonts.load(`${i.bold?700:400} 20px ${i.font}`,itemText(i)||'가').catch(()=>{})));tpFix(f);
  const o=f.getBoundingClientRect(),rg=document.createRange();
  for(const e of f.children){const i=c.items.find(v=>v.id===e.dataset.i),R=e.getBoundingClientRect(),x0=R.left-o.left,y0=R.top-o.top;x.save();x.globalAlpha=i.op;
   if(i.k==='b'){x.fillStyle=i.color;x.fillRect(x0,y0,R.width,R.height)}
   else if(i.k==='i'){if(D.assets[i.a])x.drawImage(await pic(i.a),x0,y0,R.width,R.height)}
   else{const cs=getComputedStyle(e),t=document.createElement('div');t.style.cssText=`position:absolute;white-space:nowrap;line-height:2;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight}`;t.innerHTML='가<i style="display:inline-block;width:1px;height:0"></i>';$m('#meas').append(t);
    rg.selectNodeContents(t.firstChild);const asc=t.lastChild.getBoundingClientRect().bottom-rg.getBoundingClientRect().top;t.remove();
    x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.fillStyle=i.color;const ls=i.dir==='v'?0:i.ls*i.size*PT,one=ls&&!('letterSpacing'in x);if(ls&&!one)x.letterSpacing=ls+'px';
    const cx=x0+R.width/2,cy=y0+R.height/2;if(i.dir==='r'){x.translate(cx,cy);x.rotate(Math.PI/2);x.translate(-cx,-cy)}
    const w=document.createTreeWalker(e,4),put=(s,r)=>x.fillText(s,r.left-o.left,r.top-o.top+asc);let n;
    while(n=w.nextNode())for(const h of n.data.matchAll(/\S+/g)){const box=(a,b)=>{rg.setStart(n,a);rg.setEnd(n,b);return[...rg.getClientRects()].filter(r=>r.width)};const rs=box(h.index,h.index+h[0].length);
     if(rs.length===1&&!one)put(h[0],rs[0]);else{let p=h.index;for(const ch of h[0]){const r=box(p,p+=ch.length)[0];if(r)put(ch,r)}}}}
   x.restore()}
 }finally{f.remove()}
 return cn}

/* ── 입체 책 ── */
const VS=`#version 300 es
in vec3 p,n;in vec2 t,d;in float f;uniform mat4 M;uniform float lay;out vec3 N,P;out vec2 T,Q;flat out int F;
void main(){vec3 a=p,b=n;if(lay>.5&&f<4.5){a=vec3(p.x,p.z,-p.y);b=vec3(n.x,n.z,-n.y);}N=b;P=a;T=t;Q=d;F=int(f+.5);gl_Position=M*vec4(a,1.);}`;
/* F: 0 앞뒤 표지, 1 책등, 2 책배와 위아래(종이), 5 바닥 그림자 */
const FS=`#version 300 es
precision highp float;in vec3 N,P;in vec2 T,Q;flat in int F;uniform sampler2D X;uniform vec3 L,E,pc,box;uniform float am,gls,cr,sh;out vec4 o;
float hash(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){
 if(F==5){vec2 dir=-normalize(L.xz+1e-5);float len=min(box.y*length(L.xz)/L.y,box.y*1.6),a=0.;
  for(int i=0;i<64;i++){float k=float(i)/63.;vec2 q=abs(P.xz-dir*len*k)-box.xz;float s=length(max(q,0.))+min(max(q.x,q.y),0.),b=2.5+k*(10.+len*.2);a=max(a,(1.-smoothstep(-b,b,s))*(1.-k*.72)*.62);}
  vec2 q=abs(P.xz)-box.xz;float s=length(max(q,0.));a=max(a,.75*exp(-s/2.2));a=max(a,.24*exp(-s/22.));o=vec4(0.,0.,0.,a*sh);return;}
 vec3 n=normalize(N),v=normalize(E-P),c;float g=gls;
 if(F==2){float l=Q.x*9.;c=pc*(.9+.1*mix(hash(floor(l)),hash(floor(l)+1.),fract(l)));g=0.;}
 else{c=texture(X,T).rgb;
  if(F==0){float e=Q.x;c*=1.-cr*(.42*exp(-pow((e-5.5)/.55,2.))+.3*exp(-e/1.1));c+=cr*.09*exp(-pow((e-6.9)/.8,2.));}
  else{float e=min(Q.x,Q.y);c*=1.-cr*.22*exp(-e/.8);}}
 float df=max(dot(n,L),0.),li=min(am+(1.12-am)*df,1.06);c*=li;
 float sp=pow(max(dot(reflect(-L,n),v),0.),mix(5.,38.,g))*g*.55+pow(1.-max(dot(n,v),0.),4.)*g*.25;
 o=vec4(min(c+sp,1.),1.);}`;
const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r};
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],rad=v=>v*Math.PI/180;
function init(){gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return false;
 cv.addEventListener('webglcontextlost',()=>{gl=null;const n=cv.cloneNode();cv.replaceWith(n);cv=n;bind();if(dl.open)load()},{once:true});
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());let o=0;for(const[k,n]of[['p',3],['n',3],['t',2],['d',2],['f',1]]){const a=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,44,o);o+=n*4}
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);tex=gl.createTexture();return true}
/* 면마다 네 점: 자리, 법선, 표지 그림 좌표, 표면 좌표(mm) */
function mesh(){const g=geo(D.cover),W=g.p.f.w,S=g.p.s.w,H=g.h,w=W/2,h=H/2,s=S/2,u=v=>v/g.tw,V=[];
 const q=(f,n,a)=>{for(const i of[0,1,2,0,2,3])V.push(...a[i][0],...n,...a[i][1],...a[i][2],f)};
 const f0=u(g.p.f.x),f1=u(g.p.f.x+W),b0=u(g.p.b.x),b1=u(g.p.b.x+W),s0=u(g.p.s.x),s1=u(g.p.s.x+S);
 q(0,[0,0,1],[[[-w,-h,s],[f0,1],[0,0]],[[w,-h,s],[f1,1],[W,0]],[[w,h,s],[f1,0],[W,H]],[[-w,h,s],[f0,0],[0,H]]]);
 q(0,[0,0,-1],[[[w,-h,-s],[b0,1],[W,0]],[[-w,-h,-s],[b1,1],[0,0]],[[-w,h,-s],[b1,0],[0,H]],[[w,h,-s],[b0,0],[W,H]]]);
 q(1,[-1,0,0],[[[-w,-h,-s],[s0,1],[0,S]],[[-w,-h,s],[s1,1],[S,0]],[[-w,h,s],[s1,0],[S,0]],[[-w,h,-s],[s0,0],[0,S]]]);
 q(2,[1,0,0],[[[w,-h,s],[0,0],[S,0]],[[w,-h,-s],[0,0],[0,0]],[[w,h,-s],[0,0],[0,H]],[[w,h,s],[0,0],[S,H]]]);
 q(2,[0,1,0],[[[-w,h,s],[0,0],[S,0]],[[w,h,s],[0,0],[S,W]],[[w,h,-s],[0,0],[0,W]],[[-w,h,-s],[0,0],[0,0]]]);
 q(2,[0,-1,0],[[[-w,-h,-s],[0,0],[0,0]],[[w,-h,-s],[0,0],[0,W]],[[w,-h,s],[0,0],[S,W]],[[-w,-h,s],[0,0],[S,0]]]);
 geoB={W,H,S,V}}
function render(w,h){const{W,H,S,V}=geoB,lay=m.lay>.5,y0=lay?-S/2:-H/2,B=(W+H)*4,fl=[[-B,-B],[B,-B],[B,B],[-B,B]],F=[];for(const i of[0,2,1,0,3,2])F.push(fl[i][0],y0,fl[i][1],0,1,0,0,0,0,0,5);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 gl.viewport(0,0,w,h);const c=m.tr?[0,0,0]:rgb(m.bg).map(v=>v/255);gl.clearColor(...c,m.tr?0:1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...F,...V]),gl.STATIC_DRAW);
 /* 돌려도 크기가 흔들리지 않도록 책을 감싸는 공을 기준으로 거리를 잡는다 */
 const fv=rad(m.fv),as=w/h,R=Math.hypot(W,H,S)/2,half=as<1?Math.atan(Math.tan(fv/2)*as):fv/2,ds=R/Math.sin(half)/m.zm,y=rad(m.yw),p=rad(m.pt),e=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)],E=e.map(v=>v*ds);
 const zx=norm(cross([0,1,0],e)),yx=cross(e,zx),n=Math.max(1,ds-R*1.5),f=ds+B*2,k=1/Math.tan(fv/2);
 const view=[zx[0],yx[0],e[0],0,zx[1],yx[1],e[1],0,zx[2],yx[2],e[2],0,-dot(zx,E),-dot(yx,E),-dot(e,E),1],proj=[k/as,0,0,0,0,k,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];
 /* 빛은 보는 쪽을 따라온다: 어느 쪽을 봐도 보이는 면이 밝다 */
 const a=rad(m.la+m.yw),l=rad(m.lh),L=[Math.sin(a)*Math.cos(l),Math.sin(l),Math.cos(a)*Math.cos(l)],U=k=>gl.getUniformLocation(pr,k);
 gl.uniformMatrix4fv(U('M'),false,mul(proj,view));gl.uniform1f(U('lay'),lay?1:0);gl.uniform3f(U('L'),...L);gl.uniform3f(U('E'),...E);gl.uniform3f(U('pc'),...rgb(m.pc).map(v=>v/255));gl.uniform3f(U('box'),W/2,lay?S:H,(lay?H:S)/2);
 for(const[k,v]of[['am',m.am],['gls',m.gl],['cr',m.cr],['sh',m.sh]])gl.uniform1f(U(k),v);
 gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,6,V.length/11)}
function draw3(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!gl||!geoB||!dl.open)return;const b=cv.parentElement,[aw,ah]=AR[m.ar],k=Math.min(b.clientWidth/aw,b.clientHeight/ah),r=Math.min(2,devicePixelRatio||1);if(!(k>0))return;
 cv.style.width=aw*k+'px';cv.style.height=ah*k+'px';render(Math.round(aw*k*r),Math.round(ah*k*r))})}
async function load(){const no=$m('#mk-no');try{if(!gl&&!init()){no.hidden=false;return}no.hidden=true;const g=geo(D.cover),mx=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)),c=await coverCanvas(Math.min(10,mx/Math.max(g.tw,g.h)));
 mesh();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(16,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));draw3()}
 catch(e){console.error(e);no.hidden=false}}

/* ── 조정 패널 ── */
const fmt=(v,st,u)=>+(+v).toFixed(st<1?2:0)+u,row=([k,l,a,b,st,u])=>`<div class="ct"><label for="mk-${k}">${l}</label><input id="mk-${k}" data-mk="${k}" type="range" min="${a}" max="${b}" step="${st}" value="${m[k]}"><output for="mk-${k}">${fmt(m[k],st,u)}</output></div>`;
const viewOn=v=>Object.entries(v).every(([k,x])=>Math.round(m[k])===x);
function sync3(){for(const[,L]of SL)for(const[k,,,,st,u]of L){const e=$m('#mk-'+k);e.value=m[k];e.nextElementSibling.textContent=fmt(m[k],st,u)}$m('#mk-pc').value=m.pc;$m('#mk-bg').value=m.bg;$m('#mk-tr').checked=m.tr;$m('#mk-ar').value=m.ar;marks()}
function marks(){dl.querySelectorAll('[data-vw]').forEach((b,i)=>b.setAttribute('aria-pressed',viewOn(VW[i][1])));dl.querySelectorAll('[data-bg]').forEach(b=>b.setAttribute('aria-pressed',!m.tr&&b.dataset.bg===m.bg))}
function list(){const a=Object.keys(ui.mkp||{});$m('#mk-ps').innerHTML=a.length?a.map(n=>`<li><button data-mp="${esc(n)}">${esc(n)}</button><button data-mpd="${esc(n)}" aria-label="${esc(n)} 지우기" title="지우기">${icon('trash-2')}</button></li>`).join(''):'<li><small>저장한 프리셋이 없습니다</small></li>'}
function info(){const c=D.cover,g=geo(c),s=spineCalc(c),[n]=SIZES[D.S.size];$m('#mk-in').textContent=`${n}mm, 책등 ${g.p.s.w}mm${c.spa?` (${cbk()}쪽으로 계산)`:`. 지금 ${cbk()}쪽이면 책등은 약 ${s}mm입니다`}`}
const keep=()=>{ui.mk={...m};saveSoon()};
/* 보기 단추를 누르면 그 각도로 돌아간다. 움직임 줄이기 설정이면 바로 바뀐다 */
function turn(to){cancelAnimationFrame(anim);const a={yw:m.yw,pt:m.pt},same=to.lay===m.lay;let dy=((to.yw-a.yw)%360+540)%360-180;m.lay=to.lay;const end=()=>{Object.assign(m,to);sync3();draw3();keep()};
 if(!same||matchMedia('(prefers-reduced-motion:reduce)').matches)return end();const t0=performance.now(),go=t=>{const k=Math.min(1,(t-t0)/320),e=1-(1-k)**3;if(k>=1)return end();m.yw=a.yw+dy*e;m.pt=a.pt+(to.pt-a.pt)*e;sync3();draw3();anim=requestAnimationFrame(go)};anim=requestAnimationFrame(go)}
const wrap=v=>((v+180)%360+360)%360-180;
function bind(){let s=null;cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);s={x:e.clientX,y:e.clientY,yw:m.yw,pt:m.pt};try{cv.setPointerCapture(e.pointerId)}catch{}});
 cv.addEventListener('pointermove',e=>{if(!s)return;m.yw=Math.round(wrap(s.yw-(e.clientX-s.x)*.45));m.pt=Math.round(Math.max(0,Math.min(85,s.pt+(e.clientY-s.y)*.35)));sync3();draw3()});
 for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>{if(s){s=null;keep()}});
 cv.addEventListener('keydown',e=>{const d={ArrowLeft:[5,0],ArrowRight:[-5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(!d)return;e.preventDefault();cancelAnimationFrame(anim);m.yw=wrap(m.yw+d[0]);m.pt=Math.max(0,Math.min(85,m.pt+d[1]));sync3();draw3();keep()})}
bind();
for(const[id,L]of SL)$m('#'+id).innerHTML=L.map(row).join('');
$m('#mk-vw').innerHTML=VW.map(([n],i)=>`<button data-vw="${i}">${n}</button>`).join('');
$m('#mk-sw').innerHTML=BGS.map(c=>`<button class="swatch" data-bg="${c}" style="background:${c}" aria-label="배경 ${c}"></button>`).join('');
dl.addEventListener('input',e=>{const t=e.target,k=t.dataset.mk;if(!k)return;cancelAnimationFrame(anim);m[k]=t.type==='range'?+t.value:t.type==='checkbox'?t.checked:t.value;if(k==='bg')m.tr=false;sync3();draw3();keep()});
async function save3(){if(!gl||!geoB)return;const[a,b]=AR[m.ar],k=LONG/Math.max(a,b);render(Math.round(a*k),Math.round(b*k));const p=new Promise(r=>cv.toBlob(r,'image/png'));const bl=await p;draw3();if(!bl)return toast('이미지를 만들지 못했습니다');
 if(await saveFile((D.title||'로그북').replace(/[\\/:*?"<>|]/g,' ').trim()+' 실물 미리보기.png',bl))toast('PNG를 저장했습니다')}
dl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.vw)turn(VW[+x.vw][1]);
 else if(x.bg){m.bg=x.bg;m.tr=false;sync3();draw3();keep()}
 else if(x.mp){const p=ui.mkp?.[x.mp];if(p){cancelAnimationFrame(anim);m={...DF,...p};sync3();draw3();keep()}}
 else if(x.mpd){delete ui.mkp[x.mpd];saveSoon();list()}
 else if(b.id==='mk-ps-sv'){const n=$m('#mk-pn').value.trim();if(!n)return toast('저장할 이름을 적어 주십시오');ui.mkp={...ui.mkp,[n]:{...m}};$m('#mk-pn').value='';list();saveSoon();toast(`'${n}' 프리셋을 저장했습니다`)}
 else if(b.id==='mk-rs'){m={...DF};sync3();draw3();keep()}
 else if(b.id==='mk-go')save3()});
new ResizeObserver(draw3).observe(cv.parentElement);
for(const i of['b-mk','b-mk2'])document.getElementById(i).onclick=()=>{hidePops();m={...DF,...ui.mk};if(!AR[m.ar])m.ar=DF.ar;sync3();list();info();dl.showModal();load()};
window.coverCanvas=coverCanvas;
}
