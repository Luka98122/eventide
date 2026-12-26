// ---- engine ----
window.DBG={};const cnv=document.querySelector('canvas'),ui=document.querySelector('p');
const gl=cnv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
const die=m=>{ui.textContent=m;throw Error(m)};
gl&&gl.getExtension('EXT_color_buffer_float')||die('This intro needs WebGL 2 with float render targets.');
const PC=gl.getExtension('KHR_parallel_shader_compile');
const VS='#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0,1);}';
const SRC={};('\n'+S.post).split('\n//@').slice(1).forEach(s=>{const i=s.indexOf('\n');SRC[s.slice(0,i)]=s.slice(i+1)});
for(const k of['sea','nave','frac'])SRC[k]=S.common+S.hole+S[k];SRC.void=S.common+S.hole+S.void;
const PR={},mk=(n,v,f)=>{const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);p[t]=h}gl.linkProgram(p);PR[n]=p};
for(const k in SRC)if(k!='pv'&&k!='pf')mk(k,VS,SRC[k]);mk('part',SRC.pv,SRC.pf);
const fin=(n,p)=>{if(!gl.getProgramParameter(p,35714))die(n+': '+gl.getProgramInfoLog(p)+gl.getShaderInfoLog(p[35632])+gl.getShaderInfoLog(p[35633]));
 p.u={};for(let i=gl.getProgramParameter(p,35718);i--;){const a=gl.getActiveUniform(p,i);p.u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type]}};
let cur;const use=(n,u)=>{gl.useProgram(cur=PR[n]);let tu=0;for(const k in u){const l=cur.u[k];if(!l)continue;const v=u[k];
 switch(l[1]){case 5126:gl.uniform1f(l[0],v);break;case 35664:gl.uniform2fv(l[0],v);break;case 35665:gl.uniform3fv(l[0],v.flat());break;case 35666:gl.uniform4fv(l[0],v);break;case 35675:gl.uniformMatrix3fv(l[0],false,v);break;case 5124:gl.uniform1i(l[0],v);break;
 default:gl.activeTexture(33984+tu);gl.bindTexture(l[1]==35679?32879:3553,v.t||v);gl.uniform1i(l[0],tu++)}}};
const vao=gl.createVertexArray();gl.bindVertexArray(vao);
const tex=(w,h,ty)=>{const t=gl.createTexture();gl.bindTexture(3553,t);ty?gl.texStorage2D(3553,1,34842,w,h):0;for(const[a,b]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,a,b);return t};
const rt=(w,h)=>{const t=tex(w,h,1),f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);return{t,f,w,h}};
const to=r=>{gl.bindFramebuffer(36160,r?r.f:null);gl.viewport(0,0,r?r.w:cnv.width,r?r.h:cnv.height)},tri=()=>gl.drawArrays(4,0,3);
// noise volume
const n3=gl.createTexture();{let s=1;const d=new Uint8Array(64**3);for(let i=0;i<d.length;i++){s=Math.imul(s,1664525)+1013904223|0;d[i]=s>>>24}
gl.bindTexture(32879,n3);gl.pixelStorei(3317,1);gl.texImage3D(32879,0,33321,64,64,64,0,6403,5121,d);gl.texParameteri(32879,10240,9729);gl.texParameteri(32879,10241,9729)}
let B,scale=.8,fr=0,last=-1,pc=null;
function alloc(){if(B)[B.s,B.a,B.b,B.d,...B.m,...B.n].forEach(r=>{gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f)});
 const w=Math.max(320,cnv.width*scale&~1),h=Math.max(134,cnv.height*scale&~1);B={s:rt(w,h),a:rt(w,h),b:rt(w,h),d:rt(w,h),m:[],n:[]};
 for(let i=1;i<8;i++){const x=Math.max(2,w>>i),y=Math.max(2,h>>i);B.m.push(rt(x,y));B.n.push(rt(x,y))}pc=null}
function size(){const a=2.39,d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight,w=Math.min(W,H*a);cnv.style.width=w+'px';cnv.style.height=w/a+'px';
 const px=Math.min(window.FW||1920,w*d)&~1;if(cnv.width!=px){cnv.width=px;cnv.height=px/a&~1;alloc()}}
// ---- little maths ----
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,t)=>a.length?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;
const key=(k,t)=>{let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const p=k[Math.max(0,i-1)],a=k[i],b=k[i+1],q=k[Math.min(k.length-1,i+2)],h=b[0]-a[0],u=cl((t-a[0])/h),m=(b[1]-p[1])/(b[0]-p[0])*h,n=(q[1]-a[1])/(q[0]-a[0])*h,u2=u*u,u3=u2*u;
 return a[1]*(2*u3-3*u2+1)+m*(u3-2*u2+u)+b[1]*(3*u2-2*u3)+n*(u3-u2)};
const {sin,cos,exp,PI}=Math;
// ---- direction ----
const fly=s=>[s,.86+.11*sin(s*1.1),1.05+.13*sin(.83*s)];
const SH=[45,50,55,60,65,70],F0=[.4,9.1,17.3,25,34],FV=[.42,.55,.6,.8,1.25];
const fs=t=>{let i=0;while(i<4&&t>=SH[i+1])i++;return F0[i]+(t-SH[i])*FV[i]};
function emb(t,cut){
 if(cut<20){const f=1-ss(2.2,7.3,t),g=f*f;return[-34*g+.25*sin(t*.7),1.5+30*f+.12*sin(t*1.3)-5*ss(18.6,20,t)**2,14+60*g]}
 if(cut<45){t=Math.max(t,20);const z=key([[20,14],[27.5,18],[35,38],[40,52],[45,93]],t);return[.9*sin(z*.35)*(1-ss(42,45,t)),key([[20,-1.2],[21,-.7],[23,1.6],[27.5,2],[31,5.6],[35,3],[40,2.4],[45,8.4]],t),z]}
 if(cut<70)return fly(fs(Math.max(t,SH.findLast(x=>x<=cut)))+[.85,.62,.95,-.62,1.15][Math.max(0,SH.findLastIndex(x=>x<=cut))]+.1*sin(t*.9));
 return[0,0,0]}
function state(t){
 let sc,ro,ta,fo=2.2,roll=0,ei=1,P=[0,0,0,0],foc=10,ap=0,bl=.10,cut=0,em=emb(t,t),sp=1,md=[[0,36e3]],U=1,ab=0,hand=1;
 if(t<20){sc='sea';
  if(t<10){const u=t/10;ro=[1.2-1.2*u,1.25+.2*u,-5+4.5*u];ta=[0,2.9-1.0*ss(3,8,t)+.3,14];fo=2.0;ei=.6+.4*ss(6,8,t)}
  else{cut=10;const u=ss(9,21,t);ro=mx([-4.6,.85,4.2],[-1.4,1.0,6.0],u);ta=mx([.7,1.25,14],[.1,1.05,14],u);fo=1.75;foc=Math.hypot(...sub(em,ro));ap=.016}
  P=[t>7.3&&t<19.4?(t-7.3)*.55:t>=19.4?(t-19.3)*1.2:0,0,0,0];ei*=1+.8*exp(-Math.max(0,t-7.3)*1.5)*(t>7.3)}
 else if(t<45){sc='nave';U=.45;md.push([2,7e3]);P=[ss(30,41,t),0,0,0];
  if(t<27.5){cut=20;const s=t-20;ro=[-.9+.12*s,.75+.10*s,1.5+.75*s];ta=mx([0,3.6,14],[.2,2.9,18],s/7.5);fo=1.75;ap=.012;foc=11}
  else if(t<35){cut=27.5;const u=(t-27.5)/7.5;ro=[1.5-2.4*u,1.1+3.2*u,em[2]-5.5];ta=[-.2,7.2-1.6*u,em[2]+3];fo=1.55;roll=.10-.2*u}
  else if(t<40){cut=35;const s=t-35;ro=[-5.5,1.75,em[2]-2.2+.35*s];ta=[em[0],2.5,em[2]+.9];fo=1.9;ap=.03;foc=5.5}
  else{cut=40;const s=(t-40)/5;ro=[0,2.6+5*s*s,50+31*s*s];ta=[0,6.3+2.1*s,94];fo=1.55+.7*s;ab=.02*s}
  ei=ss(20,21.5,t)}
 else if(t<70){sc='frac';const i=SH.findLastIndex(x=>x<=t);cut=SH[i];const s=fs(t);ro=fly(s);U=.05;ei=1;
  {const w=[[1,-.10,.22],[.55,-.22,1],[1,.16,-.25],[-1,.10,.30],[1,0,0]][i],u=(t-cut)/5;ta=ro.map((x,k)=>x+w[k]);ta=mx(ta,em,[.35,.25,.35,.35,.6][i]+.1*u)}fo=[1.4,1.7,1.25,1.5,1.1][i];roll=[.25,-.5,.9,-.3,1.2][i]*sin(s*.6)+[0,.3,0,-.4,0][i];
  P=[[1,1.12,1.02,1.2,1.06][i]+.03*sin(t*.5),t*1.6,ss(57,68,t),[0,.05,.09,0,.05][i]];foc=.8;ap=.0022;hand=.05;ab=.012*beat(t)}
 else if(t<100){sc='void';hand=.5;
  if(t<77.5){cut=70;const u=(t-70)/7.5;const a=.5+u*.5;ro=[sin(a)*(33-9*u),7.5-3*u,-cos(a)*(33-9*u)];ta=[0,0,0];fo=2.3;U=u*1.02;md=[[1,36e4]];
   P=[ss(.45,1,u),0,2.6*(1+.10*sin(t*5)*u)*(1-ss(.5,.965,u)**1.6),0];if(P[2]<.02)P[2]=0;ei=.8+2.2*u*u*(u<.965);roll=.15*u}
  else{ei=0;md=[];P=[1,ss(77.5,79.2,t),0,t<82?(t-77.5)*9:0];
   if(t<85){cut=77.5;const u=(t-77.5)/7.5,a=.95+u*.55,d=27-8*u;ro=[sin(a)*d,1.6+1.6*u,-cos(a)*d];ta=[0,.2,0];fo=2.2;roll=.22-.1*u}
   else if(t<92.5){cut=85;const u=(t-85)/7.5,a=2.2+u*1.5;const d=13.5-3.6*u;ro=[sin(a)*d,2.3-1.1*u,-cos(a)*d];const q=[cos(a),0,sin(a)];ta=[-q[0]*3.2,.3,-q[2]*3.2];fo=1.35;roll=-.28+.2*u}
   else{cut=92.5;const u=(t-92.5)/7.5,a=.3+u*1.1,e=1.02-.93*ss(-.1,1.05,u),d=23-3*u;ro=[sin(a)*cos(e)*d,sin(e)*d,-cos(a)*cos(e)*d];ta=[0,0,0];fo=2.1;roll=.6-.6*u}}}
 else{sc='sea';ei=0;md=[];P=[0,1,1.9*ss(99.5,103,t),0];em=[0,-50,0];
  if(t<113.5){cut=100;const u=(t-100)/13.5;ro=[0,1.1+.5*u,-6+9*u];ta=[0,ro[1]+2.0-.35*u,ro[2]+10];fo=1.7+.25*u}
  else{cut=113.5;const u=(t-113.5)/13;ro=[4-3*u,.7,6];ta=[ro[0]-.9+.6*u,1.95,16];fo=1.45}}
 ro=ro.map((x,i)=>x+hand*.028*(sin(t*.9+i*2.1)+.6*sin(t*1.73+i*4.)));
 const f=nor(sub(ta,ro)),r0=nor(cross([0,1,0],f)),u0=cross(f,r0),c=cos(roll),s=sin(roll),r=r0.map((x,i)=>x*c+u0[i]*s),up=u0.map((x,i)=>x*c-r0[i]*s);
 const E=[];for(let i=0;i<32;i++)E.push(emb(Math.max(cut<20?0:cut<45?20:cut,t-i/31*4.5),cut));
 let fl=0;for(const[a,g,k]of[[20,1.3,2.2],[45,2,2.5],[77.5,2.5,4],[100,1.2,1.4]]){if(t>=a)fl+=g*exp(-(t-a)*k*1.6);else fl+=g*ss(a-.35,a,t)*(a!=77.5)}
 if(sc=='frac'&&t!=45)fl+=.10*exp(-(t-cut)*7);
 const fd=ss(0,3,t)*(1-ss(122.5,126.3,t))*(t>76.95&&t<77.5?0:1);
 return{sc,ro,cm:[...r,...up,...f],fo,ei,em,P,foc,ap,bl,cut,md,U,E,fl,fd,ab}}
function beat(t){let k=0;if(t>=45&&t<70)k=exp(-(t%.625)*6);if(t>=77.5&&t<100){const u=t%2.5;for(const q of[0,.9375,1.71875])if(u>=q)k=Math.max(k,exp(-(u-q)*5))}return k}
// ---- lettering ----
const GL={E:[[0,0,.62,0],[0,.5,.52,.5],[0,1,.62,1]],V:[[0,0,.4,1],[.4,1,.8,0]],N:[[0,1,0,0],[0,0,.7,1],[.7,1,.7,0]],T:[[0,0,.74,0],[.37,0,.37,1]],I:[[0,0,0,1]]};
const card=fn=>{const c=document.createElement('canvas');c.width=2048;c.height=857;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';fn(x);const t=tex();gl.pixelStorei(37441,true);gl.texImage2D(3553,0,6408,6408,5121,c);gl.pixelStorei(37441,false);return t};
const word=(x,w,cx,y,h,lw)=>{const W=c=>c=='D'?.72:Math.max(...GL[c].flatMap(l=>[l[0],l[2]])),g=.62;let L=-g;for(const c of w)L+=W(c)+g;let p=cx-L*h/2;x.lineWidth=lw;
 for(const c of w){x.beginPath();if(c=='D'){x.moveTo(p,y);x.lineTo(p,y+h);x.moveTo(p+.02*h,y);x.bezierCurveTo(p+.96*h,y,p+.96*h,y+h,p+.02*h,y+h)}else for(const l of GL[c]){x.moveTo(p+l[0]*h,y+l[1]*h);x.lineTo(p+l[2]*h,y+l[3]*h)}x.stroke();p+=(W(c)+g)*h}};
const lines=(...a)=>card(x=>{x.textAlign='center';a.forEach((s,i)=>{x.font=(i?'300 34px':'300 34px')+' "Avenir Next","Segoe UI",Helvetica,Arial,sans-serif';try{x.letterSpacing='7px'}catch(e){}x.fillText(s,1024,a.y||(690+i*62))})});
const BY='@BYTES@';
const TX=[[11,16.9,card(x=>word(x,'EVENTIDE',1024,150,112,6)),[3.4,2.6,2.0]],
 [103.5,108,lines('no images, no samples, no libraries'),[1.5,1.25,1.05]],
 [108.5,113,lines('one html file, '+BY+' bytes'),[1.5,1.25,1.05]],
 [115.5,122.5,card(x=>word(x,'EVENTIDE',1024,640,64,4)),[2.2,1.7,1.35]]];
// ---- frame ----
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r};
function frame(t){
 const s=state(t),R=[B.s.w,B.s.h],J=[hal(fr%16+1,2)-.5,hal(fr%16+1,3)-.5],K=beat(t);
 const u={R,J,T:t,K,N:fr,n3,ro:s.ro,cm:s.cm,fo:s.fo,em:s.em,ei:s.ei,P:s.P};
 gl.disable(3042);to(B.s);use(s.sc,u);tri();
 const rs=!pc||pc.cut!=s.cut||pc.sc!=s.sc?1:0,q=pc||s;
 to(B.b);use('taa',{A:B.s,B:B.a,R,ro:s.ro,cm:s.cm,fo:s.fo,pr:q.ro,pm:q.cm,pf:q.fo,rs});tri();[B.a,B.b]=[B.b,B.a];pc=s;
 to(B.d);use('dof',{A:B.a,R,D:[s.foc,s.ap]});tri();
 gl.enable(3042);gl.blendFunc(1,1);
 for(const[m,n]of s.md){use('part',{...u,U:s.U,E:s.E,md:m,A:B.s});gl.drawArrays(0,0,n)}
 for(const[a,b,x,C]of TX)if(t>a&&t<b){use('text',{A:x,R,T:t,C,f:ss(a,a+1.8,t)*(1-ss(b-1.4,b,t))});tri()}
 gl.disable(3042);let p=B.d;
 B.m.forEach((m,i)=>{to(m);use('down',{A:p,R:[m.w,m.h],f:i?0:1});tri();p=m});
 gl.enable(3042);for(let i=5;i>=0;i--){to(B.m[i]);use('up',{A:B.m[i+1],R:[B.m[i].w,B.m[i].h],f:.92});tri()}gl.disable(3042);
 to(null);use('out',{A:B.d,B:B.m[0],R:[cnv.width,cnv.height],S:R,T:t,f:s.fd,fl:s.fl,bl:s.bl*.55,ab:s.ab});tri();fr++}
// ---- transport ----
let ac,ab,src,t0=0,at=0,on=false;
const now=()=>on?cl(ac.currentTime-t0,0,END):at;
function play(t){stop();ac=ac||new AudioContext();ac.resume();src=ac.createBufferSource();src.buffer=ab;src.connect(ac.destination);t0=ac.currentTime+.05-t;src.start(ac.currentTime+.05,t);on=true;ui.textContent='';document.body.style.cursor='none'}
function stop(){at=now();on=false;if(src){try{src.stop()}catch(e){}src=null}}
let pt=0,acc=[],hold=0,idle=1;
function tick(ts){requestAnimationFrame(tick);if(window.MAN)return;size();const t=now(),dt=ts-pt;pt=ts;
 if(on&&dt<250){acc.push(dt);if(acc.length>=24){const m=acc.sort((a,b)=>a-b)[12];acc=[];
  if(m>21&&scale>.36){scale*=m>34?.74:.87;alloc();hold=240}else if(m<11.5&&scale<1&&hold<=0){scale=Math.min(1,scale*1.12);alloc();hold=120}hold-=24}}
 if(on&&t>=END){stop();at=0;idle=1;ui.textContent='click to watch again';document.body.style.cursor=''}
 if(on||!idle)frame(t);else if(at==0){gl.bindFramebuffer(36160,null);gl.clearColor(0,0,0,1);gl.clear(16384)}}
async function boot(){
 size();const w=()=>new Promise(r=>setTimeout(r,16));ui.textContent='tuning';await w();const m=score();
 const ps=Object.entries(PR);let i=0;for(const[n,p]of ps){ui.textContent='building light '+(++i)+' / '+ps.length;await w();if(PC)while(!gl.getProgramParameter(p,37297))await w();fin(n,p)}
 for(const t of[5,30,50,72,80])frame(t);pc=null;gl.finish();gl.bindFramebuffer(36160,null);gl.clear(16384);
 ui.textContent='tuning';ab=await m;ui.textContent='click for sound and picture';
 const go=()=>{if(!on){const f=document.documentElement;if(idle&&f.requestFullscreen&&!window.MAN)f.requestFullscreen().catch(()=>{});idle=0;play(at)}};
 addEventListener('click',go);
 addEventListener('keydown',e=>{const k=e.key;if(k==' '){e.preventDefault();on?stop():go()}
  else if(k=='ArrowRight'||k=='ArrowLeft'){const t=cl(now()+(k=='ArrowRight'?5:-5),0,END-1);idle=0;if(on)play(t);else at=t}
  else if(k=='f'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}});
 Object.assign(window.DBG,{frame,state,alloc,size,gl,cnv,buf:()=>ab,sc:x=>{scale=x;alloc()}});window.READY=1;requestAnimationFrame(tick)}
boot().catch(e=>{ui.textContent=e.message;window.ERR=e.message});
