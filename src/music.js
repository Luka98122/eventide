// ---- soundtrack: everything is synthesised once, offline, at load ----
const BT=.625,BAR=2.5,END=127;
const CUT=[0,20,45,70,100,END+1];
// five sections render on separate threads, then sum with their reverb tails
async function score(){const L=await Promise.all(CUT.slice(1).map((e,i)=>music(CUT[i],e))),o=new AudioBuffer({numberOfChannels:2,length:44100*(END+1),sampleRate:44100});
L.forEach((b,i)=>{for(let c=0;c<2;c++){const d=o.getChannelData(c),s=b.getChannelData(c),k=CUT[i]*44100;for(let j=0;j<s.length&&k+j<d.length;j++)d[k+j]+=s[j]}});return o}
function music(O,Z){
const SR=44100,A=new OfflineAudioContext(2,SR*(Math.min(Z+6,END+1)-O),SR);
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const hz=m=>440*2**((m-69)/12);
const G=(v,to)=>{const g=A.createGain();g.gain.value=v;to&&g.connect(to);return g};
const F=(ty,f,q,to)=>{const b=A.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.frequency.automationRate='k-rate';to&&b.connect(to);return b};
const pan=(p,to)=>{const n=A.createStereoPanner();n.pan.value=p;n.connect(to);return n};
const buf=(s,fn)=>{const b=A.createBuffer(2,SR*s|0,SR);for(let c=0;c<2;c++){const d=b.getChannelData(c);fn(d,c)}return b};
const noise=buf(4,d=>{for(let i=0;i<d.length;i++)d[i]=rnd()*2-1});
const ir=buf(5.5,d=>{let l=0;for(let i=0;i<d.length;i++){const t=i/SR,k=.75*Math.exp(-t*1.1)+.04;l+=(rnd()*2-1-l)*k;d[i]=l*Math.exp(-t*1.25)*Math.min(1,t*60)}});
// master
const clip=A.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++)cv[i]=Math.tanh((i/1024-1)*1.5)*.86;clip.curve=cv;clip.oversample='2x';clip.connect(A.destination);
const cmp=A.createDynamicsCompressor();cmp.threshold.value=-15;cmp.ratio.value=3;cmp.attack.value=.012;cmp.release.value=.22;
const mst=G(.62,clip);cmp.connect(mst);
const hp=F('highpass',24,.7,cmp),dry=G(1,hp);
const cn=A.createConvolver();cn.buffer=ir;const rvo=G(1.0,hp);cn.connect(rvo);const rv=G(1,cn);
const duck=G(1,dry),duckR=G(.55,rv);duck.connect(duckR);
const dl=A.createDelay(2),dr=A.createDelay(2),fb=G(.46),din=G(1);dl.delayTime.value=BT*.75;dr.delayTime.value=BT*.75;
din.connect(dl);dl.connect(pan(-.75,dry));dl.connect(dr);dr.connect(pan(.75,dry));dr.connect(fb);const fl=F('lowpass',2600,.5,dl);fb.connect(fl);dr.connect(G(.4,rv));
const env=(p,t,a,v,d,s,h,r)=>{p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setTargetAtTime(v*s,t+a,d/3);p.setTargetAtTime(0,t+a+h,r/4)};
const osc=(ty,f,t,e,to,det)=>{const o=A.createOscillator();if(ty.length)o.type=ty;else o.setPeriodicWave(ty);o.frequency.value=f;o.detune.value=det||0;o.connect(to);o.start(t);o.stop(e);return o};
const nz=(t,e,to)=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start(t,rnd()*3);s.stop(e);return s};
const orgW=A.createPeriodicWave(new Float32Array(17),new Float32Array([0,1,.8,.35,.5,0,.22,0,.3,0,.05,0,.08,0,0,0,.1]));
// voices
const W=f=>(t,...a)=>t>=O&&t<Z&&f(t-O,...a);
const low=W((t,d,n,g)=>{const v=G(0,dry);env(v.gain,t,.3,g,1,1,d-.3,1);osc('sine',hz(n),t,t+d+2,v)});
const pad=W((t,d,ns,g,f0,f1)=>{const v=G(0,duck),f=F('lowpass',f0,.8,v);env(v.gain,t,1.1,g,1,.85,d-1,2.4);f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+d);
 ns.forEach((n,i)=>[-9,1,8].forEach((x,j)=>osc('sawtooth',hz(n),t,t+d+3,pan((j-1)*.7,f),x+i)))});
const choir=W((t,d,ns,g)=>{const v=G(0,rv),dv=G(.5,duck);v.connect(dv);env(v.gain,t,1.4,g,1,.9,d-1.2,2.6);const fs=[[640,7,1],[1080,9,.6],[2550,10,.28],[320,3,.5]].map(a=>F('bandpass',a[0],a[1],G(a[2],v)));
 ns.forEach(n=>[-11,10].forEach(x=>{const m=G(1);fs.forEach(f=>m.connect(f));const o=osc('sawtooth',hz(n),t,t+d+3,m,x),l=osc('sine',4.6+rnd(),t,t+d+3,G(9,o.detune))}))});
const organ=W((t,d,ns,g)=>{const v=G(0,rv),q=G(.55,dry);v.connect(q);env(v.gain,t,.06,g,1,1,d-.05,.5);ns.forEach(n=>[-3,3].forEach(x=>osc(orgW,hz(n),t,t+d+1,v,x)));});
const bell=W((t,n,g,p)=>{const v=G(0,pan(p||0,dry));v.connect(rv);v.connect(G(.5,din));v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.004);v.gain.exponentialRampToValueAtTime(g*.001,t+4);
 const f=hz(n),c=osc('sine',f,t,t+4.1,v),m=G(0,c.frequency);m.gain.setValueAtTime(f*2.2,t);m.gain.exponentialRampToValueAtTime(f*.02,t+1.6);osc('sine',f*3.501,t,t+4.1,m);osc('sine',f*2.003,t,t+4.1,G(.22,v))});
const kick=W((t,g)=>{const v=G(0,dry);v.gain.setValueAtTime(g,t);v.gain.setTargetAtTime(0,t+.07,.09);const o=osc('sine',50,t,t+.6,v);o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);
 const c=G(0,dry),h=F('highpass',1800,.7,c);c.gain.setValueAtTime(g*.35,t);c.gain.exponentialRampToValueAtTime(.001,t+.018);nz(t,t+.03,h);
 duck.gain.setValueAtTime(1,Math.max(0,t-.005));duck.gain.linearRampToValueAtTime(.32,t+.02);duck.gain.linearRampToValueAtTime(1,t+.42)});
const snare=W((t,g)=>{const v=G(0,dry);v.connect(G(.55,rv));v.gain.setValueAtTime(g,t);v.gain.setTargetAtTime(0,t+.02,.06);nz(t,t+.6,F('bandpass',1900,.6,v));const w=G(0,dry);w.gain.setValueAtTime(g*.7,t);w.gain.setTargetAtTime(0,t,.045);const o=osc('triangle',190,t,t+.4,w);o.frequency.setTargetAtTime(150,t,.03)});
const hat=W((t,g,d,p)=>{const v=G(0,pan(p,dry));v.gain.setValueAtTime(g,t);v.gain.setTargetAtTime(0,t+.004,d);nz(t,t+d*7,F('highpass',7600,.9,v))});
const bass=W((t,d,n,g,c)=>{const v=G(0,dry);env(v.gain,t,.006,g,.3,.75,d-.03,.09);const f=F('lowpass',c,5,v);f.frequency.setValueAtTime(c,t);f.frequency.setTargetAtTime(c*.22,t+.01,.13);osc('sawtooth',hz(n),t,t+d+.3,f,-6);osc('square',hz(n),t,t+d+.3,G(.5,f),7);osc('sine',hz(n),t,t+d+.3,G(.9,v))});
const pluck=W((t,n,g,c,p)=>{const v=G(0,pan(p,duck));v.connect(G(.55,din));v.gain.setValueAtTime(g,t);v.gain.setTargetAtTime(0,t+.03,.09);const f=F('lowpass',c,6,v);f.frequency.setValueAtTime(c,t);f.frequency.setTargetAtTime(c*.18,t,.07);osc('sawtooth',hz(n),t,t+.7,f,-7);osc('sawtooth',hz(n),t,t+.7,f,7)});
const lead=W((t,d,n,g)=>{const v=G(0,dry);v.connect(G(.5,rv));v.connect(G(.45,din));env(v.gain,t,.04,g,.6,.8,d,.5);const f=F('lowpass',2600,1.5,v);[-8,0,9].forEach(x=>{const o=osc('sawtooth',hz(n),t,t+d+.8,f,x);osc('sine',5.2,t,t+d+.8,G(7,o.detune))})});
const boom=W((t,g)=>{const v=G(0,dry);v.connect(G(.5,rv));v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+4);const o=osc('sine',60,t,t+4,v);o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(27,t+1.6);
 const w=G(0,rv);w.connect(G(.6,dry));w.gain.setValueAtTime(g*.6,t);w.gain.exponentialRampToValueAtTime(.001,t+2.5);const f=F('lowpass',5000,.5,w);f.frequency.exponentialRampToValueAtTime(120,t+2);nz(t,t+2.6,f)});
const rise=W((t,d,g)=>{const v=G(0,dry);v.connect(G(.5,rv));v.gain.setValueAtTime(.0005,t);v.gain.exponentialRampToValueAtTime(g,t+d-.02);v.gain.linearRampToValueAtTime(0,t+d);const f=F('bandpass',300,1.4,v);f.frequency.setValueAtTime(250,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);nz(t,t+d,f);
 const s=G(.12,v);[0,7,12].forEach(k=>{const o=osc('sawtooth',hz(38+k),t,t+d,s);o.frequency.exponentialRampToValueAtTime(hz(62+k),t+d)})});
const sea=W((t,d,g)=>{for(let k=0;k<2;k++){const v=G(0,pan(k?.6:-.6,dry));v.connect(G(.25,rv));const f=F('lowpass',500,.4,v);env(v.gain,t,3,g,1,1,d-3,5);const l=G(g*.5,v.gain);osc('sine',.11+k*.037,t,t+d+4,l);osc('sine',.09+k*.05,t,t+d+4,G(260,f.frequency));nz(t,t+d+4,f)}});
// score, in bars
const C={Dm:[50,57,62,65,69],Bb:[46,53,62,65,70],F:[41,53,60,65,69],Cc:[48,55,60,64,67],Gm:[43,55,58,62,70],A:[45,52,57,61,64],D:[50,57,62,66,69],G:[43,55,59,62,69]};
const b=n=>n*BAR;
sea(0,21,.11);low(0,20,26,.12);
pad(1,9,[38,50,57],.028,180,700);pad(10,5,C.Bb,.026,500,1000);pad(15,5,C.A,.026,700,1700);
[[10,74],[10.94,69],[11.875,77],[13.75,76],[15,73],[15.94,69],[16.875,76],[18.4,81]].forEach((a,i)=>bell(a[0],a[1],.085,i%2?.4:-.4));
[2.5,4.4].forEach((t,i)=>bell(t,[62,69][i],.05,0));rise(3.6,3.7,.10);boom(7.3,.5);rise(17.2,2.8,.2);boom(20,.85);
// nave
[['Dm',8],['Bb',10],['Gm',12],['A',14],['Dm',16]].forEach(([n,x],i)=>{const c=C[n];organ(b(x),i<4?4.9:2.4,i?c:c.slice(0,3),.022+.006*i);choir(b(x),i<4?5:2.5,c.slice(1).map(q=>i>2?q+12:q),.10+.02*i);low(b(x),4.9,c[0]-12,.13)});
organ(b(17),2.4,C.A,.05);choir(b(17),2.5,[69,73,76,81],.16);
[74,77,81,79,77,76,74,70,69,73,76,79,77,74,81,85].forEach((n,i)=>bell(b(10)+i*BT*1.75,n,.05,Math.sin(i)));
rise(b(16),5,.3);
// machine
const P1=['Dm','Bb','F','Cc','Dm','Bb','Gm','A','Bb','Cc'];
P1.forEach((nm,i)=>{const t=b(18+i),c=C[nm],r=c[0]>=46?c[0]-12:c[0];if(!i)boom(t,.9);
 pad(t,2.5,c.slice(1),.021,700+i*170,1000+i*190);
 for(let k=0;k<4;k++){if(!(i==9&&k>1))kick(t+k*BT,.85);hat(t+(k+.5)*BT,.10,.035,.2)}
 if(i>1){snare(t+BT,.34);snare(t+3*BT,.34)}
 for(let k=0;k<16;k++){const u=t+k*BT/4;if(i>1)hat(u,.022+.025*(k%4==2)+rnd()*.012,.012,-.3);
  if(k%4)bass(u,BT/4,r+(k%8==7?12:0),.20,420+i*110);
  const seq=[0,2,4,1,3,2,4,3];pluck(u,c[1+seq[k%8]%4]+12+(k%16>11?12:0),.050+.004*i,900+i*330+500*Math.sin(k*.8),Math.sin(k*1.7)*.6)}
});
[[4,81,1.2],[4.5,77,.6],[4.75,76,.6],[5,74,1.8],[5.75,77,.6],[6,79,1.2],[6.5,82,1.2],[7,81,1.2],[7.5,85,1.2],[8,86,2.2],[9,84,1.1],[9.5,88,1.1]].forEach(a=>lead(b(18+a[0]),a[2],a[1],.033));
rise(b(26),5,.26);for(let k=0;k<16;k++)snare(b(27)+1.25+k*BT/8,.05+k*.014);
// collapse
boom(70,.7);pad(70,6.6,[38,45,50,57],.03,900,160);choir(70,6.6,[62,65,69],.10);rise(70.5,6.4,.42);
for(let i=0,t=70;t<76.8;i++){kick(t,.45);t+=Math.max(.09,1.25*.86**i)}
// horizon: silence, then half-time weight
const P2=['Dm','Bb','Gm','A','Dm','Bb','F','Cc','A'];
boom(77.5,1.15);
P2.forEach((nm,i)=>{const t=b(31+i),c=C[nm],r=c[0]>=46?c[0]-12:c[0];
 pad(t,2.5,[...c.slice(1),c[2]+12],.027,1500,3400);choir(t,2.5,c.slice(1).map(x=>x+12),.13);organ(t,2.45,[c[0],c[0]+12,...c.slice(1)],.022);
 kick(t,1);kick(t+BT*1.5,.7);kick(t+BT*2.75,.6);snare(t+2*BT,.5);bass(t,BT*1.4,r,.30,1500);bass(t+BT*1.5,BT*.9,r,.26,1100);bass(t+BT*2.5,BT*1.4,r+(i%2?7:12),.26,1900);
 for(let k=0;k<8;k++)hat(t+k*BT/2,.045+.03*(k%2),.03,k%2?.4:-.4);
 for(let k=0;k<16;k++)pluck(t+k*BT/4,c[1+[0,1,2,3,2,1,3,2][k%8]]+24,.028,3200,Math.sin(k*2.1)*.8)});
[[0,74,1.9],[.75,77,.6],[1,81,1.8],[1.75,79,.6],[2,82,1.2],[2.5,81,1.2],[3,76,1.2],[3.5,73,1.2],[4,74,1.2],[4.5,81,1.2],[5,86,2.1],[5.75,84,.6],[6,81,1.2],[6.5,77,1.2],[7,79,1.2],[7.5,76,1.2],[8,81,2.4]].forEach(a=>lead(b(31+a[0]),a[2],a[1],.045));
rise(97.6,2.4,.22);
// tide
sea(99,24,.12);boom(100,.8);
[['D',100],['G',105],['Bb',110],['Gm',112.5],['D',115],['D',120]].forEach(([n,t],i)=>{const d=[5,5,2.5,2.5,5,4][i];pad(t,d,C[n],.026,1500-i*180,900-i*110);choir(t,d,C[n].slice(1).map(x=>x+(i<4?12:0)),.10-.01*i);low(t,d,C[n][0]>=46?C[n][0]-12:C[n][0],.13)});
[[101.25,81],[102.2,78],[103.1,76],[104.4,74],[106.25,83],[107.2,81],[108.1,78],[110,77],[111,74],[112.5,82],[113.4,79],[115,81],[116.25,78],[117.5,74],[120,69],[121.25,74]].forEach((a,i)=>bell(a[0],a[1],.075,i%2?.4:-.4));
if(Z>END){mst.gain.setValueAtTime(.62,121-O);mst.gain.linearRampToValueAtTime(0,END-O)}
return A.startRendering()}
