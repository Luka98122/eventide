// light bent around a Schwarzschild mass, integrated step by step, with a glowing disk
vec4 disk(vec3 p,vec3 v,float dk){
 float r=length(p.xz);if(r<2.4||r>12.5)return vec4(0);
 float h=.035+.022*r,y=p.y/h;if(abs(y)>3.)return vec4(0);
 float den=exp(-y*y)*smoothstep(2.5,3.3,r)*smoothstep(12.5,5.,r);
 float w=2.4/pow(r,1.5),s=0.;
 for(int k=0;k<2;k++){float ph=fract(T/14.+float(k)*.5);vec2 q=rot(-(ph-.5)*14.*w)*p.xz;
  float a=ns(vec3(q*.30,r*3.1+float(k)*9.))*.42+ns(vec3(q*.55,r*8.3))*.33+ns(vec3(q*1.1,r*21.))*.25;
  s+=a*(1.-abs(2.*ph-1.));}
 s=smoothstep(.30,.70,s);den*=s*1.5+.03;
 float be=min(sqrt(.5/(r-1.)),.65);vec3 vel=be*vec3(-p.z,0.,p.x)/r;
 float D=sqrt(1.-be*be)/(1.+dot(vel,v))*sqrt(1.-1./r);
 float te=pow(3./r,.75)*D*(.75+.5*s);
 vec3 c=vec3(1.,.30,.05)*te*.8+vec3(1.,.55,.22)*te*te*te*1.1+vec3(.45,.6,1.)*pow(te,6.)*1.1;
 return vec4(c*D*D*D*den*(.35+1.3*s*s)*1.9*dk,den*2.2*dk);}
vec3 hole(vec3 p,inout vec3 v,int n,float m,float dk,float dz,out float tr){
 tr=1.;vec3 c=vec3(0);float b=dot(p,v),r2=dot(p,p),q=b*b-r2+225.;
 if(r2>225.){if(q<0.||b>0.)return c;p+=v*(-b-sqrt(q));}
 vec3 h=cross(p,v);float h2=dot(h,h);
 for(int i=0;i<n;i++){
  r2=dot(p,p);float r=sqrt(r2);
  if(r<m){tr=0.;break;}
  if(r2>230.&&dot(p,v)>0.)break;
  float dt=clamp(r*.11,.04,1.2);
  if(length(p.xz)<13.)dt=min(dt,max(.03+.012*r,abs(p.y)*.45));
  if(i==0)dt*=dz;
  v-=1.5*m*h2*p/(r2*r2*r)*dt;p+=v*dt;
  if(dk>0.){vec4 d=disk(p,normalize(v),dk);c+=tr*d.rgb*dt;tr*=exp(-d.a*dt);if(tr<.01)break;}
 }
 v=normalize(v);return c;}
