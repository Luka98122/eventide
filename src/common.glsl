#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform vec2 R,J;uniform float T,K,fo,ei;uniform int N;uniform vec3 ro,em;uniform mat3 cm;uniform vec4 P;uniform sampler3D n3;
out vec4 o;
const vec3 EC=vec3(1.,.36,.09);
float ns(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(n3,(i+f+.5)/64.,0.).r;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float dith(){return fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*float(N%64),vec2(.06711056,.00583715))));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// closed-form light scattered from a point source along a ray through thin fog
float scat(vec3 a,vec3 d,float t,vec3 L){vec3 q=a-L;float b=dot(d,q),c=dot(q,q),s=1./sqrt(max(c-b*b,2e-3));return s*(atan((t+b)*s)-atan(b*s));}
vec3 ember(vec3 a,vec3 d,float t,float rad,float fog){
 if(ei<=0.)return vec3(0);
 float tc=clamp(dot(em-a,d),0.,t);float r=length(a+d*tc-em)/rad;
 vec3 c=EC*fog*ei*scat(a,d,t,em);
 if(dot(em-a,d)<t+rad)c+=ei*(vec3(1.,.72,.42)*22.*smoothstep(1.15,.7,r)+EC*1.6/(1.+r*r*r*.6));
 return c;}
vec3 stars(vec3 d){
 vec3 c=vec3(0);
 for(int i=0;i<2;i++){float s=i==0?70.:150.;vec3 q=d*s,g=floor(q),h=h3(g+float(i)*31.);
  float r=length(q-g-.25-.5*h);
  c+=smoothstep(.16,.0,r)*pow(h.x,14.)*(i==0?9.:3.)*mix(vec3(1.,.72,.5),vec3(.6,.78,1.),h.z);}
 float m=exp(-pow(dot(d,normalize(vec3(.6,.45,-.35)))*2.6,2.));
 float f=fbm(d*5.);c+=m*f*f*f*vec3(.16,.17,.26)*1.6*smoothstep(.75,.35,fbm(d*9.+4.));
 return c;}
vec3 ray(){vec2 u=(2.*(gl_FragCoord.xy+J)-R)/R.y;return cm*normalize(vec3(u,fo));}
