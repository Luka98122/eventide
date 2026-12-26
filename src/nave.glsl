const float W=3.,ZE=94.;
const vec3 S=normalize(vec3(.5,.80,.22));
float arch(vec2 p,float w,float s){p.x=abs(p.x);return p.y<s?p.x-w:length(vec2(p.x+w,p.y-s))-2.*w;}
float bz(float z){return abs(mod(z+2.,4.)-2.);}
float winU(vec2 q){return max(arch(q,.95,9.6),7.7-q.y);}
float winL(vec2 q){return max(arch(q,.72,3.7),1.3-q.y);}
float map(vec3 p){
 float ax=abs(p.x),z=bz(p.z);vec2 zy=vec2(z,p.y);
 float vz=arch(p.xy,W,9.),vx=arch(zy,1.93,10.75);
 float ar=arch(zy,1.45,4.),wu=winU(zy),wl=winL(zy);
 float v=min(vz,max(vx,ax-W));
 v=min(v,max(ar,abs(ax-W-.4)-.6));
 v=min(v,arch(vec2(ax-W-2.4,p.y),1.6,4.5));
 v=min(v,max(wu,abs(ax-W-.2)-.3));
 v=min(v,max(wl,abs(ax-W-4.1)-.3));
 float d=-v;
 // ribs
 float vv=min(vz,max(vx,ax-W));
 if(p.y>8.5){d=min(d,length(vec2(vv,z-2.))-.17);
  d=min(d,length(vec2(vv,(vz-vx)*.55))-.13);}
 // clustered piers
 vec2 q=vec2(ax-W-.4,z-2.);float r=length(q);
 if(r<1.6){q=abs(q);vec2 k=vec2(max(q.x,q.y),min(q.x,q.y));
 float cp=smoothstep(3.55,4.1,p.y)*.13+smoothstep(.75,.45,p.y)*.14;
 float pc=min(r-.44,min(length(k-vec2(.5,0)),length(k-.3536))-.115)-cp;pc=max(pc,p.y-4.12);
 pc=min(pc,max(r-.64,abs(p.y-3.5)-.05));
 d=min(d,pc*.9);}else d=min(d,r-.8);
 // shafts, mouldings, string courses
 if(ax>W-1.&&ax<W+.9){vec2 s=vec2(ax-W,z-2.);d=min(d,max(min(length(s)-.15,length(vec2(s.x,abs(s.y)-.2))-.08),p.y-9.6));
 d=min(d,length(vec2(ar,ax-W+.02))-.09);d=min(d,length(vec2(ar-.17,ax-W+.02))-.05);
 d=min(d,max(length(vec2(wu,ax-W))-.07,7.5-p.y));
 d=min(d,length(vec2(p.y-7.15,ax-W))-.11);d=min(d,length(vec2(p.y-7.35,ax-W))-.05);
 // window tracery
 float mu=max(min(z-.045,abs(length(vec2(z,p.y-9.75))-.46)-.04),wu);
 d=min(d,max(mu,abs(ax-W-.38)-.07));
 }else d=min(d,max(abs(ax-W)-.4,.3));
 d=min(d,max(max(z-.04,wl),abs(ax-W-4.3)-.06));
 float rr=length(p.xy-vec2(0,8.4));
 d=min(d,max(ZE-p.z,2.75-rr));d=min(d,length(vec2(rr-2.8,p.z-ZE))-.2);
 return min(d,ZE+.4-p.z);}
vec3 pal(float h){return h<.36?vec3(.05,.16,1.):h<.56?vec3(1.,.05,.07):h<.76?vec3(1.,.50,.06):h<.9?vec3(.04,.62,.42):vec3(.75,.75,.9);}
vec3 glass(vec2 q,float s){ // q=(z,y)
 float id=floor((q.x+2.)/4.);q.x=mod(q.x+2.,4.)-2.;
 vec2 g=vec2(q.x+q.y*.62,q.x-q.y*.62)*s,c=floor(g),f=abs(fract(g)-.5);
 float h=h3(vec3(c+.5,id+c.x)).x;
 return pal(h)*(.35+1.5*pow(h3(vec3(c+9.,id)).y,2.))*(.75+.5*ns(vec3(q*9.,id)))*(1.-.92*smoothstep(.44,.47,max(f.x,f.y)));}
vec3 rose(vec2 q){
 q-=vec2(0,8.4);float r=length(q),a=atan(q.y,q.x);if(r>2.75)return vec3(0);
 float k=r<.5?6.:r<1.55?12.:24.,s=a*k/6.2832;float id=floor(s),f=abs(fract(s)-.5);
 float ring=r<.5?0.:r<1.55?1.:2.;
 float w=max(smoothstep(.5-.045*k/12./max(r,.2),.5,f),max(smoothstep(.07,.03,abs(r-.5)),smoothstep(.08,.04,abs(r-1.55))));
 float pt=ring==1.?length(vec2((f-.0)*r*.52,r-1.08))-.2:ring==2.?length(vec2(f*r*.26,r-2.15))-.17:1.;
 float h=h3(vec3(mod(id,4.),ring,3.)).x;vec3 c=pal(fract(h+(pt<0.?.42:0.)));
 c*=1.-.9*smoothstep(.03,.01,abs(pt));return c*(1.-.94*w)*(1.2+.3*sin(a*6.));}
// sunlight through the panes: one projection, no shadow march
vec3 sun(vec3 p,bool vol){
 vec3 c=vec3(0);
 if(p.x<W+.3){float t=(W+.45-p.x)/S.x;vec3 q=p+S*t;float s=.02+t*.012;
  float m=smoothstep(s,-s,winU(vec2(bz(q.z),q.y)));
  if(m>0.)c=m*mix(glass(q.zy,3.6)*1.6,vec3(.8,.75,.7),.12)*step(q.z,ZE);}
 else if(p.x<W+4.4){float t=(W+4.35-p.x)/S.x;vec3 q=p+S*t;float s=.02+t*.012;
  float m=smoothstep(s,-s,winL(vec2(bz(q.z),q.y)));if(m>0.)c=m*mix(glass(q.zy,4.6)*1.6,vec3(.7),.12);}
 float t=ZE-p.z;vec3 q=p+vec3(0,.10,1.)*t;float r=length(q.xy-vec2(0,8.4));
 c+=smoothstep(2.9,2.2,r)*mix(rose(q.xy),vec3(.5,.35,.5),min(1.,t*.03+.2))*.42*exp(-t*.025)*P.x;
 return c;}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float march(vec3 a,vec3 d,float t,float mx,int n){for(int i=0;i<n;i++){float h=map(a+d*t);if(h<.0007*t+.0005||t>mx)break;t+=h;}return min(t,mx);}
float shad(vec3 p,vec3 L,int n,float j){float l=length(L);vec3 d=L/l;float t=.04+.1*j,s=1.;
 for(int i=0;i<n;i++){if(t>l-.2)break;float h=map(p+d*t);s=min(s,.5+.5*h/(.035*t+.004));if(s<0.)break;t+=clamp(h,.05,1.5);}
 s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
vec3 shade(vec3 p,vec3 d,float t,float j,int q){
 float ax=abs(p.x);vec2 zy=vec2(bz(p.z),p.y);
 if(p.z>ZE+.2)return rose(p.xy)*1.7*(1.+K);
 if(ax>W+.44&&ax<W+.75&&winU(zy)<.01&&p.y>7.72)return glass(p.zy,3.6)*(p.x>0.?4.2:.6);
 if(ax>W+4.3&&winL(zy)<.01&&p.y>1.32)return glass(p.zy,4.6)*(p.x>0.?3.2:.5);
 vec3 n=nrm(p,.002+t*.0008);
 // coursed stone
 vec3 w=abs(n);vec2 u=w.y>.7?p.xz:w.x>w.z?p.zy:p.xy;
 float row=floor(u.y/.42);vec2 b=vec2(fract(u.x/.9+.5*mod(row,2.)),fract(u.y/.42));
 float jt=min(min(b.x,1.-b.x)*2.1,min(b.y,1.-b.y));
 float f1=fbm(p*2.7),f2=fbm(p*11.);
 float st=h3(vec3(row,floor(u.x/.9+.5*mod(row,2.)),1.)).x;
 vec3 al=mix(vec3(.30,.27,.24),vec3(.46,.41,.35),f1)*(.72+.35*f2)*(.85+.25*st)*(.55+.45*smoothstep(.0,.05,jt));
 al*=mix(vec3(.28,.38,.33),vec3(1),smoothstep(.1,1.6,p.y+f1*1.2-.5));
 if(q>0){vec3 g=vec3(fbm(p*11.+vec3(.12,0,0)),fbm(p*11.+vec3(0,.12,0)),fbm(p*11.+vec3(0,0,.12)))-f2;n=normalize(n-g*.9);}
 float ao=0.,sc=1.;for(int i=1;i<5;i++){float h=.09*float(i*i)*.6;ao+=max(h-map(p+n*h),0.)*sc;sc*=.62;}ao=exp(-ao*2.2);
 vec3 c=al*ao*(vec3(.028,.040,.068)*(.6+.4*n.y)+vec3(.02,.014,.02));
 c+=al*sun(p+n*.02,false)*max(dot(n,S),0.)*3.6;
 vec3 L=em-p;float l2=dot(L,L);vec3 l=L/sqrt(l2);
 float sh=ei>0.?shad(p+n*.02,L,q>0?34:14,j):0.;
 vec3 hv=normalize(l-d);float sp=pow(max(dot(n,hv),0.),40.)*.35*(.4+.6*smoothstep(2.,0.,p.y));
 c+=ei*EC*sh*(al*max(dot(n,l),0.)+sp)*17./(.6+l2);
 c+=ei*EC*al*ao*.45/(3.+l2);
 return c;}
vec3 fog(vec3 a,vec3 d,float t,int n,float j,bool sd){
 vec3 c=vec3(0);float mx=min(t,46.),dt=mx/float(n);
 for(int i=0;i<n;i++){float s=(float(i)+j)*dt;vec3 p=a+d*s;
  float dn=(.35+1.1*ns(p*.8+vec3(T*.12,0,-T*.09)))*(1.+.8*exp(-p.y*.7))*exp(-s*.022);
  vec3 l=sun(p,true)*1.25+vec3(.010,.016,.030);
  if(sd&&ei>0.&&(i&1)==(N&1)){vec3 L=em-p;float l2=dot(L,L);l+=EC*ei*shad(p,L,8,j)*3.4/(.35+l2);}
  c+=l*dn*dt*.055;}
 return c;}
void main(){
 vec3 d=ray();float j=dith();
 float t=march(ro,d,.02,120.,150),tw=d.y<0.?(P.y-ro.y)/d.y:1e4;
 vec3 c;
 if(tw<t){
  t=tw;vec3 p=ro+d*t;vec2 q=p.xz;float e=.02;
  #define RP(q) (ns(vec3(q*1.3,T*.5))*.6+ns(vec3(q*3.1+T*.2,T*.7))*.22+.9*exp(-.25*abs(length(q-em.xz)-1.2))*sin(length(q-em.xz)*7.-T*5.)*.10/(1.+.3*length(q-em.xz)))
  float h=RP(q);vec3 n=normalize(vec3(h-RP((q+vec2(e,0))),e*(9.+t*.35),h-RP((q+vec2(0,e)))));
  float fr=.03+.97*pow(1.-max(dot(n,-d),0.),4.);
  vec3 r=reflect(d,n);r.y=abs(r.y);
  float tr=march(p,r,.02,60.,70);vec3 pr=p+r*tr;
  vec3 rc=mix(shade(pr,r,tr,j,0),vec3(.02,.025,.045),1.-exp(-tr*.012));
  rc+=ember(p,r,tr,.13,.04)+fog(p,r,tr,8,j,false);
  c=rc*fr;
  vec3 L=em-p;c+=ei*vec3(.10,.26,.20)*.5/(1.+dot(L,L));
  c+=vec3(.002,.009,.011)+sun(p,false)*vec3(.10,.13,.13);
 }else c=shade(ro+d*t,d,t,j,1);
 c=mix(c,vec3(.022,.026,.048),1.-exp(-t*.013));
 c+=fog(ro,d,t,22,j,true)+ember(ro,d,t,.13,.02);
 o=vec4(min(c,200.),t);}
