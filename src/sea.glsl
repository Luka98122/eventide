// P: x ring wave, y finale(0/1), z hole strength
const float H=1.1;
float wav(vec2 p,int n){
 float a=0.,w=1.,s=0.,sw=0.,f=.32,sp=.95;
 for(int i=0;i<n;i++){vec2 d=vec2(sin(a),cos(a));float x=dot(d,p)*f+T*sp+a,v=exp(sin(x)-1.);
  p-=d*v*cos(x)*w*.32;s+=v*w;sw+=w;w*=.81;f*=1.19;sp*=1.07;a+=1232.4;}
 return s/sw;}
float hgt(vec2 p,int n){float h=(wav(p,n)-1.)*H;
 if(P.x>0.){float r=length(p-em.xz),k=r-P.x*9.;h+=.3*sin(k*3.)*exp(-k*k*.35)/(1.+P.x);}
 return h;}
const vec3 BD=normalize(vec3(.0,.30,1.));
vec3 sky(vec3 d,int n,float dz){
 float y=max(d.y,0.),az=dot(normalize(d.xz+1e-4),vec2(0,1))*.5+.5;
 float fin=P.y;
 vec3 g=mix(vec3(.004,.009,.022),vec3(.012,.012,.03),fin);
 vec3 hz=mix(vec3(.035,.075,.11),vec3(.20,.075,.045),fin)*(.35+.9*az*az);
 vec3 c=g+hz*exp(-y*mix(7.,5.,fin))+mix(vec3(.10,.05,.03),vec3(.35,.13,.05),fin)*exp(-y*26.)*az*az;
 vec3 v=d;float tr=1.;vec3 e=vec3(0);
 if(fin>0.&&dot(d,BD)>.6){
  vec3 q=d,pp=-BD*31.;q.xy*=rot(.30);pp.xy*=rot(.30);q.yz*=rot(-.19);pp.yz*=rot(-.19);
  e=hole(pp,q,n,1.,P.z,dz,tr);q.yz*=rot(.19);q.xy*=rot(-.30);v=q;}
 c=c*mix(1.,tr,.9)+stars(v)*tr*smoothstep(0.,.18,y)+e;
 // cloud slab
 if(d.y>.015){float t0=60./d.y,st=5./max(d.y,.06);float T1=1.;vec3 cc=vec3(0);
  vec3 lp=fin>0.?BD*400.:em;
  for(int i=0;i<14;i++){vec3 p=ro+d*(t0+(float(i)+dz)*st);
   float dn=fbm(p*vec3(.011,.022,.011)+vec3(T*.02,0,T*.03));dn=smoothstep(mix(.50,.52,fin),.78,dn);
   if(dn>.001){float a=1.-exp(-dn*st*.045);
    float nr=fin>0.?pow(max(dot(d,BD),0.),7.)*1.0:0.;
    vec3 l=mix(vec3(.022,.034,.055),vec3(.07,.035,.035),fin)+vec3(1.,.42,.16)*nr*.32*exp(-dn*1.4)+EC*ei*55./(60.+dot(p-lp,p-lp))*(1.-fin);
    cc+=T1*a*l;T1*=1.-a;if(T1<.02)break;}}
  float f=smoothstep(.015,.14,d.y);c=mix(c,c*T1+cc,f*mix(1.,.8,fin));}
 return c;}
void main(){
 vec3 d=ray();float dz=dith(),t=1e4;vec3 c;
 if(d.y>-.0005&&ro.y>0.){c=sky(d,200,dz);}
 else{
  float a=(0.02-ro.y)/d.y;t=max(a,0.);
  for(int i=0;i<70;i++){vec3 p=ro+d*t;float h=p.y-hgt(p.xz,12);if(h<.002*t+.001)break;t+=h*.75/max(.35,-d.y+.35);if(t>900.)break;}
  t=min(t,900.);vec3 p=ro+d*t;
  float e=max(.008,t*.0022);int n=t<60.?30:18;float h=hgt(p.xz,n);
  vec3 nn=normalize(vec3(h-hgt(p.xz+vec2(e,0),n),e,h-hgt(p.xz+vec2(0,e),n)));
  nn=normalize(mix(nn,vec3(0,1,0),.82*min(1.,sqrt(t*.006))));
  float fr=.02+.98*pow(1.-max(dot(nn,-d),0.),5.);
  vec3 r=reflect(d,nn);r.y=abs(r.y);
  c=sky(r,110,dz)*fr;
  vec3 L=em-p;float l2=dot(L,L);vec3 ln=L/sqrt(l2);
  // reflected ember, widened by surface roughness
  float al=.055+.07*min(1.,t*.02);float ca=max(dot(r,ln),0.);
  c+=ei*EC*fr*70.*exp((ca-1.)/(al*al*2.2+.02/l2))/(1.+l2*.02);
  // light carried through the wave body
  float ss=pow(clamp(h/H+.95,0.,1.),2.);
  c+=ei*vec3(.10,.30,.24)*.8*(.05+ss)*(.4+.6*max(dot(nn,ln),0.))*6./(3.+l2);
  c+=ei*EC*.35*pow(max(dot(nn,ln),0.),2.)*3./(2.+l2);
  c+=mix(vec3(.004,.016,.022),vec3(.030,.014,.014),P.y)*(.4+ss*1.6);
  float fg=1.-exp(-t*t*.000012);vec3 hd=normalize(vec3(d.x,.012,d.z));
  c=mix(c,sky(hd,60,dz),fg*.8);
 }
 c+=ember(ro,d,t,.16,.035);
 o=vec4(min(c,200.),t);}
