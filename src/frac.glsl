// P.x fold strength, P.y pulse phase, P.z palette, P.w fold offset
vec4 orb;
float map(vec3 p){
 const float L=1.62;vec3 q=L-abs(mod(p+L,4.*L)-2.*L);
 const vec3 C=vec3(.92436,.90756,.92436);float s=1.;orb=vec4(1e3);
 for(int i=0;i<8;i++){q=2.*clamp(q,-C,C)-q;float r=dot(q,q),k=max(P.x/r,1.);q*=k;s*=k;q+=vec3(0,P.w,-P.w*.6);if(i<6)orb=min(orb,vec4(abs(q),r));}
 float x=length(q.xy);
 return .5*max(x-.92784,abs(x*q.z)/length(q))/s;}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float shad(vec3 p,vec3 L,float j){float l=length(L);vec3 d=L/l;float t=.006+.006*j,s=1.;
 for(int i=0;i<40;i++){if(t>l)break;float h=map(p+d*t);s=min(s,16.*h/t);if(s<.01)break;t+=clamp(h,.006,.2);}return clamp(s,0.,1.);}
void main(){
 vec3 d=ray();float j=dith(),t=.02;bool hit=false;
 for(int i=0;i<220;i++){float h=map(ro+d*t);if(h<.0006*t+.00005){hit=true;break;}t+=h;if(t>16.)break;}
 vec3 bg=mix(vec3(.004,.012,.026),vec3(.030,.006,.004),P.z),c=bg;
 if(hit){vec3 p=ro+d*t;vec3 n=nrm(p,.0006*t+.0001);map(p);vec4 q=orb;
  float ao=0.;for(int i=1;i<6;i++){float h=.012*float(i*i);ao+=max(h-map(p+n*h)*1.6,0.)/h;}ao=exp(-ao*.55);
  float m=smoothstep(.25,.75,q.w);
  vec3 al=mix(vec3(.85,.42,.13),vec3(.09,.10,.12),m);float me=mix(.95,.3,m);
  al*=.7+.6*ns(p*60.);
  vec3 L=em-p;float l2=dot(L,L);vec3 l=L/sqrt(l2);float sh=shad(p+n*.003,L,j);
  float nl=max(dot(n,l),0.);vec3 h=normalize(l-d);float nh=max(dot(n,h),0.),nv=max(dot(n,-d),.05);
  float a=mix(.09,.20,m),D=a/(3.14*pow(nh*nh*(a-1.)+1.,2.));
  vec3 F0=mix(vec3(.04),al,me),F=F0+(1.-F0)*pow(1.-max(dot(h,-d),0.),5.);
  c=vec3(1.,.60,.30)*ei*5.5/(.22+l2)*(sh*nl*(al*(1.-me)+al*.30+F*D*.6/(nv+.3))+.035*al*ao);
  vec3 sk=mix(vec3(.10,.26,.44),vec3(.42,.09,.04),P.z);
  float rf=reflect(d,n).y;
  c+=ao*sk*(al*.45*(.55+.45*n.y)+F*(.10+2.2*smoothstep(.2,.95,rf)));
  // light running through the seams, on the beat
  float pu=exp(-5.*fract(P.y-abs(p.x-ro.x)*.55));
  float se=smoothstep(.035,.0,abs(q.x-.03))+smoothstep(.03,.0,abs(q.z-.02));
  c+=se*(pu*5.+.10)*mix(vec3(.06,.62,1.),vec3(1.,.13,.03),P.z)*(1.+1.5*K)*ao;
  c=mix(bg,c,exp(-t*t*.030-t*.05));
 }
 c+=ember(ro,d,t,.026,.0035);
 o=vec4(min(c,200.),t);}
