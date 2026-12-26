// P.x mass, P.y disk, P.z star radius, P.w shock radius
void main(){
 vec3 d=ray(),v=d;float j=dith(),tr;
 vec3 c=hole(ro,v,320,max(P.x,.001),P.y,j,tr);
 float t=1e4;vec3 bg=stars(v);
 float nb=fbm(v*2.4+3.);bg+=vec3(.10,.035,.02)*pow(nb,3.)*1.6+vec3(.02,.05,.11)*pow(fbm(v*3.1+11.),3.)*2.;
 c+=tr*bg;
 float b=dot(ro,d),pd=sqrt(max(dot(ro,ro)-b*b,0.));
 if(P.z>0.){float r=P.z;
  if(pd<r&&b<0.){vec3 p=ro+d*(-b-sqrt(r*r-pd*pd)),n=p/r;n.xz*=rot(T*.15);
   float g=fbm(n*4.+fbm(n*7.+T*.25)*2.),mu=sqrt(1.-pd*pd/r/r);
   c=mix(vec3(1.,.16,.02),vec3(1.,.72,.35),g*g*2.2)*(3.+16.*g*g*g)*(.35+.65*mu)*ei;}
  else{float x=pd/r;float a=atan(dot(d,cm[1]),dot(d,cm[0]));
   c+=EC*ei*(2.2*exp(-(x-1.)*7.)+.30/(x*x))*(.6+.8*ns(vec3(cos(a)*3.,sin(a)*3.,T*.5-x*2.)));}}
 if(P.w>0.){float k=(pd-P.w)/(.10+P.w*.012);c+=vec3(.5,.72,1.)*2.4*exp(-k*k)/(1.+P.w*P.w*.05);}
 o=vec4(min(c,200.),t);}
