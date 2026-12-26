//@taa
#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 R,J;uniform vec3 ro,pr;uniform mat3 cm,pm;uniform float fo,pf,rs;out vec4 o;
vec3 Y(vec3 c){c=c/(1.+max(c.r,max(c.g,c.b)));return vec3(dot(c,vec3(.25,.5,.25)),c.r-c.b,dot(c,vec3(-.25,.5,-.25)));}
vec3 I(vec3 c){float t=c.x-c.z;vec3 r=vec3(t+c.y*.5,c.x+c.z,t-c.y*.5);r=max(r,0.);return r/max(1.-max(r.r,max(r.g,r.b)),.004);}
void main(){ivec2 f=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(A,f,0);vec3 c=Y(a.rgb),m=c,s=c*c;float dm=a.a;
 for(int i=0;i<9;i++)if(i!=4){vec4 q=texelFetch(A,clamp(f+ivec2(i%3-1,i/3-1),ivec2(0),ivec2(R)-1),0);vec3 y=Y(q.rgb);m+=y;s+=y*y;dm=min(dm,q.a);}
 m/=9.;s=sqrt(max(s/9.-m*m,0.));
 vec2 u=(2.*gl_FragCoord.xy-R)/R.y;vec3 w=ro+cm*normalize(vec3(u,fo))*dm-pr;vec3 q=w*pm;
 vec2 v=(q.xy/q.z*pf*R.y+R)*.5/R;float k=.92;
 if(rs>.5||q.z<=0.||any(lessThan(v,vec2(0)))||any(greaterThan(v,vec2(1))))k=0.;
 // 5-tap Catmull-Rom history keeps detail
 vec2 p=v*R,tc=floor(p-.5)+.5,g=p-tc,w0=g*(-.5+g*(1.-.5*g)),w1=1.+g*g*(-2.5+1.5*g),w2=g*(.5+g*(2.-1.5*g)),w3=g*g*(-.5+.5*g),wm=w1+w2;
 vec2 t0=(tc-1.)/R,t3=(tc+2.)/R,tm=(tc+w2/wm)/R;
 vec3 h=vec3(0);float W=0.,x;
 x=wm.x*w0.y;h+=x*Y(texture(B,vec2(tm.x,t0.y)).rgb);W+=x;x=w0.x*wm.y;h+=x*Y(texture(B,vec2(t0.x,tm.y)).rgb);W+=x;
 x=wm.x*wm.y;h+=x*Y(texture(B,tm).rgb);W+=x;x=w3.x*wm.y;h+=x*Y(texture(B,vec2(t3.x,tm.y)).rgb);W+=x;x=wm.x*w3.y;h+=x*Y(texture(B,vec2(tm.x,t3.y)).rgb);W+=x;
 h/=W;h=clamp(h,m-s*1.4,m+s*1.4);
 o=vec4(I(mix(c,h,k)),a.a);}
//@dof
#version 300 es
precision highp float;uniform sampler2D A;uniform vec2 R,D;out vec4 o;
float C(float d){return clamp(abs(1./D.x-1./d)*D.y*R.y,0.,R.y*.016);}
void main(){vec2 u=gl_FragCoord.xy/R;vec4 a=texture(A,u);float c=C(a.a),n=1.,r=1.;vec3 s=a.rgb;
 if(D.y>0.)for(float g=0.;r<R.y*.016;g+=2.39996){vec4 q=texture(A,u+vec2(cos(g),sin(g))*r/R);float k=C(q.a);if(q.a>a.a)k=min(k,c*2.);
  float m=smoothstep(r-.6,r+.6,k);s+=mix(s/n,min(q.rgb,40.),m);n+=1.;r+=.9/r*R.y/700.;}
 o=vec4(s/n,a.a);}
//@down
#version 300 es
precision highp float;uniform sampler2D A;uniform vec2 R;uniform float f;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/R,e=.5/R;vec3 s=vec3(0);float w=0.;
 for(int i=0;i<16;i++){vec2 p=vec2(i%4,i/4)-1.5;vec3 c=min(texture(A,u+p*e*1.33).rgb,90.);float k=exp(-dot(p,p)*.35)*(f>.5?1./(1.+dot(c,vec3(.33))*.4):1.);s+=c*k;w+=k;}
 o=vec4(s/w,1);}
//@up
#version 300 es
precision highp float;uniform sampler2D A;uniform vec2 R;uniform float f;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/R,e=1.4/R;vec3 s=vec3(0);
 for(int i=0;i<9;i++){vec2 p=vec2(i%3-1,i/3-1);s+=texture(A,u+p*e).rgb*(2.-abs(p.x))*(2.-abs(p.y))/16.;}o=vec4(s*f,1);}
//@text
#version 300 es
precision highp float;uniform sampler2D A;uniform vec2 R;uniform float f,T;uniform vec3 C;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 u=gl_FragCoord.xy/R,q=u*vec2(R.x/R.y,1);float k=n(q*7.+T*.1)*.6+n(q*23.)*.4;
 vec2 w=(vec2(n(q*9.+T*.3),n(q*9.+40.-T*.3))-.5)*(1.-f)*.05;float a=texture(A,vec2(u.x+w.x,1.-u.y-w.y)).a;
 float e=smoothstep(k-.12,k+.12,f*1.3-.12);o=vec4(C*a*e*(1.+6.*e*(1.-e)),0);}
//@out
#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 R,S;uniform float T,f,fl,bl,ab;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/R,d=u-.5;float r=dot(d,d);vec3 c;
 vec2 k=d*r*(.012+ab);c=vec3(texture(A,u-k).r,texture(A,u).g,texture(A,u+k).b);
 vec2 e=1./S;vec3 bx=(texture(A,u+vec2(e.x,0)).rgb+texture(A,u-vec2(e.x,0)).rgb+texture(A,u+vec2(0,e.y)).rgb+texture(A,u-vec2(0,e.y)).rgb)*.25;
 c=max(c+clamp((c-bx)*.35,-.25*c,.25*c),0.);
 c+=texture(B,u).rgb*bl;c*=1.-r*1.1;c=c*(f+fl*1.6)+fl*fl*.5*vec3(1.,.88,.72);
 c=aces(c*1.25);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.6,.1));c+=(h(gl_FragCoord.xy+fract(T*7.3)*511.)-.5)*(.045-.03*l)*min(f,1.);
 o=vec4(c,1);}
//@pv
#version 300 es
precision highp float;uniform vec2 R;uniform vec3 ro,E[32];uniform mat3 cm;uniform float fo,T,U,ei;uniform int md;uniform sampler2D A;out vec3 c;
vec3 h(int n){uvec3 v=uvec3(n,n*7+3,n*13+11)*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return vec3(v>>8)/16777216.;}
void main(){vec3 a=h(gl_VertexID),b=h(gl_VertexID+9999991),p;float s=1.;c=vec3(1.,.42,.12);
 if(md==0){float g=fract(a.x+T*.22),k=g*31.;int n=int(k);p=mix(E[n],E[min(n+1,31)],fract(k));vec3 v=(b-.5)*2.;v/=length(v)+.1;
   p+=v*(.02+pow(a.y,3.)*g*U*1.6)+vec3(sin(g*9.+a.z*20.),-g*1.2*a.z+.3*sin(g*7.+a.x*30.),cos(g*8.+a.y*20.))*.16*g*U;
   c*=ei*pow(1.-g,2.5)*(2.+9.*pow(b.x,8.))*smoothstep(0.,.02,g);s=.010*U*(.4+b.z);}
 else if(md==1){float q=pow(clamp(U,0.,1.),2.2),r0=2.5+26.*sqrt(a.x),r=mix(r0,1.2+r0*.22,q);float an=a.y*6.2832+T*.35/sqrt(r0*.2)+q*46./pow(r+1.,.8);
   float y=(b.x-.5)*r0*mix(1.1,.03,smoothstep(0.,.85,U))*a.z;p=vec3(cos(an)*r,y,sin(an)*r);
   c=mix(vec3(.25,.45,1.),vec3(1.,.42,.12),clamp(q*1.6+ (b.y-.5)*.7,0.,1.))*(.16+1.8*pow(b.z,14.))*(.5+.35*q)*(1.-.55*q)*ei*(.3+1.6*pow(.5+.5*sin(2.*an+r*.9),2.));s=.04;}
 else{vec3 B=vec3(7,8,16);p=(a+vec3(sin(T*.1+b.x*9.),T*-.012,cos(T*.13+b.y*9.))*.06);p=(fract(p-ro/B)-.5)*B+ro;
   vec3 L=E[0]-p;c=(c*ei*2.2/(.5+dot(L,L))+vec3(.05,.07,.12))*(.3+b.z);s=.007;}
 vec3 q=(p-ro)*cm;float z=q.z;gl_Position=vec4(q.xy*fo*vec2(R.y/R.x,1),0,max(z,1e-3));
 vec2 uv=gl_Position.xy/gl_Position.w*.5+.5;
 float px=s*fo*R.y/max(z,.01);gl_PointSize=clamp(px,1.3,R.y*.03);c*=min(1.,px*px/1.7+.03);
 if(z<.05||textureLod(A,uv,0.).a<z)gl_Position=vec4(9,9,9,1);}
//@pf
#version 300 es
precision highp float;in vec3 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(c*max(1.-r*r,0.),0);}
