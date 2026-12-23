// Cá cần câu dựng bằng trường khoảng cách, mặt quay về +x
import { nenSau } from './bien.js'
import { V } from '../do-nghe.js'
export const caCanCau = u => nenSau(`uniform vec3 uL,uLd;uniform float uLk,uMo,uCau;uniform vec3 uCo;
float eli(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smx(float a,float b,float k){return -smn(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*sat(dot(q,e)/dot(e,e)))-r;}
vec3 uon(vec3 p){float k=smoothstep(.1,-1.9,p.x);p.z+=k*k*.42*sin(uT*2.1+p.x*1.3);return p;}
float vo(vec3 p){float d=eli(p-vec3(-.05,.02,0.),vec3(1.06,.84,.64));d=smn(d,eli(p-vec3(-1.12,.06,0.),vec3(.62,.30,.17)),.38);return smn(d,eli(p-vec3(.2,.52,0.),vec3(.45,.36,.42)),.25);}
const vec3 HK=vec3(-.02,-.16,0.);
float rang(vec3 p,float s){ // p đã về tư thế khép; s=1 hàm trên
 float f=atan(p.z/.60,(p.x+.05)/1.02);if(abs(f)>1.35)return 1.;float b=.145;float id=floor(f/b);float d=1.;
 {float i=id;float h=h11(i*3.7+s*11.+40.);float a=(i+.32+.36*h)*b;vec3 g=vec3(-.05+1.02*cos(a)*.915,-.16,.60*sin(a)*.89);float len=(.13+.34*h*h+.12*step(.8,h))*(.55+.45*cos(a));vec3 q=p-g;float y=-s*q.y;q.xz-=vec2(cos(a),sin(a))*(-.10*y+.16*y*y);float r=length(q.xz);float w=.040*(1.-sat(y/len))+.002;d=min(d,max((r-w)*.75,max(-y-.05,y-len)));}
 return d;}
vec2 mp(vec3 p0){vec3 p=uon(p0);vec2 r=vec2(1e3,0.);
 float hm=.52+.07*sin(uT*1.1)+uCau;vec3 q=p-HK;q.xy=rot(-hm)*q.xy;vec3 pj=q+HK; // hàm dưới quay xuống
 vec3 q2=p-HK;q2.xy=rot(.13)*q2.xy;vec3 pu=q2+HK;
 float rong=eli(p-vec3(.52,-.12,0.),vec3(.78,.60,.50));
 float gai=(fbm(p*5.,4)-.5)*.10+.035*pow(ns(p*13.),5.)*2.;
 float tr=smx(vo(pu)+gai,-(pu.y+.16),.05);tr=smx(tr,-eli(pu-vec3(.50,-.16,0.),vec3(.52,.40,.47)),.05);
 float dj=smx(eli(pj-vec3(-.02,-.06,0.),vec3(1.05,.56,.62))+gai,pj.y+.16,.05);dj=smx(dj,-eli(pj-vec3(.46,-.10,0.),vec3(.54,.34,.48)),.05);dj=max(dj,-pj.x-.30);
 float th=smn(tr,dj,.05);r=vec2(th,1.);
 float tg=min(rang(pu,1.),rang(pj,-1.));if(tg<r.x)r=vec2(tg,2.);
 vec3 e=vec3(p.x,p.y,abs(p.z))-vec3(.50,.50,.385);float mt=length(e)-.068;if(mt<r.x)r=vec2(mt,3.);
 // vây
 vec3 v=p-vec3(-1.78,.08,0.);float qa=length(v.xy*vec2(1.,.82));float ta=atan(v.y,-v.x);float vd=max(max(qa-.62-.05*cos(ta*22.),-(-v.x*.9+.12)),abs(v.z)-.014-.012*cos(ta*22.));vd=max(vd,abs(ta)-.95);
 vec3 w=vec3(p.x,p.y,abs(p.z))-vec3(-.42,-.22,.56);w.xz=rot(-.7+.25*sin(uT*2.3))*w.xz;float wa=atan(w.y,-w.x);float vb=max(max(length(w.xy)-.46-.03*cos(wa*18.),abs(wa)-.8),abs(w.z)-.013-.010*cos(wa*18.));
 vec3 s=p-vec3(-.72,.66,0.);float sa=max(max(length(s*vec3(1.,.85,1.))-.42-.05*cos(s.x*34.),-s.y-.15),abs(s.z)-.013-.01*cos(s.x*34.));
 float vy=min(vd,min(vb,sa))*.7;if(vy<r.x)r=vec2(vy,4.);
 // cần câu
 float sx=sat((p.x-.30)/(uCo.x-.30));float fy=mix(.80,uCo.y,sx)+2.05*sx*(1.-sx),dy=(uCo.y-.80+2.05*(1.-2.*sx))/(uCo.x-.30);float cc=length(vec3((p.y-fy)/sqrt(1.+dy*dy),p.z-uCo.z*sx,max(0.,abs(p.x-.88)-.58)))-mix(.034,.013,sx);cc*=.7;if(cc<r.x)r=vec2(cc,5.);
 float bg=length(p-uCo)-.085-.02*sin(uT*3.);if(bg<r.x)r=vec2(bg,6.);
 return r;}
void main(){vec3 o=cameraPosition,d=normalize(vRay);float b=dot(o,d),c0=dot(o,o)-6.6;float h=b*b-c0;vec3 c=vec3(0.);vec3 nen=vec3(.0012,.0050,.0085)*(.5+.8*fbm(d*2.+uT*.02,3));float t=0.;bool tr=false;vec2 m;
 if(h>0.){t=max(0.,-b-sqrt(h));float tx=-b+sqrt(h);for(int i=0;i<120;i++){m=mp(o+d*t);if(m.x<.0011*max(t,.6)){tr=true;break;}t+=m.x*.68;if(t>tx)break;}}
 float gl=0.;{vec3 q=uCo-o;float k=dot(q,d);float e=length(q-d*k);if(!tr||k<t+.1)gl=.0085/(e*e+.004)+.020/(e*e+.09);}
 if(tr){vec3 p=o+d*t;ghiSau(p);vec2 e=vec2(.0018,0.);vec3 n=vec3(0.);for(int i=0;i<4;i++){vec3 k=vec3(i==0||i==3?1.:-1.,i==1||i==3?1.:-1.,i==2||i==3?1.:-1.);n+=k*mp(p+k*e.x).x;}n=normalize(n);vec3 V=-d;
  float bm=fbm(p*17.,4);vec3 al=vec3(.095,.066,.056)*(.40+1.3*bm);float bong=26.,sp=.35,sss=0.;
  if(m.y>1.5&&m.y<2.5){al=vec3(.62,.66,.58);bong=60.;sp=.9;sss=.35;}else if(m.y<3.5&&m.y>2.5){float pu=smoothstep(.046,.030,length(p.xy-vec2(.52,.505)));al=mix(vec3(.10,.15,.13),vec3(.003),pu);bong=220.;sp=2.6;}else if(m.y>3.5&&m.y<4.5){al=vec3(.075,.050,.045)*(.6+.8*bm);sss=.6;}
  else if(m.y<1.5){float tg=smoothstep(.02,-.04,eli(uon(p)-vec3(.42,-.22,0.),vec3(.66,.52,.50)));al=mix(al,vec3(.24,.05,.045)*(.6+.7*bm),tg);sp+=.5*tg;float dg=smoothstep(.62,.75,ns(p*21.));al+=vec3(.03,.05,.055)*dg*(1.-tg);}
  float ao=1.;for(int i=0;i<2;i++){float a=i==0?.10:.32;ao*=sat(.38+mp(p+n*a).x*(i==0?4.:1.9));}
  // ánh mồi
  vec3 l=uCo-p;float dl=length(l);l/=dl;float sh=1.;{float q=.04;for(int i=0;i<18;i++){vec2 k2=mp(p+l*q);float k=k2.x;if(k2.y>5.5)break;sh=min(sh,sat(9.*k/q+.15));q+=clamp(k,.02,.14);if(q>dl-.10)break;}}
  float n1=sat(dot(n,l));vec3 H=normalize(l+V);vec3 mc=vec3(.10,.95,.85)*uMo;c+=(al*(n1*sh+sss*.3)+sp*.14*pow(sat(dot(n,H)),bong)*sh)*mc*1.5/(.10+dl*dl);
  // đèn tàu
  vec3 l2=normalize(uL-p);float cn=uLk;H=normalize(l2+V);float s2=1.;{float q=.05;for(int i=0;i<14;i++){float k=mp(p+l2*q).x;s2=min(s2,sat(8.*k/q+.1));q+=clamp(k,.04,.25);if(q>2.4)break;}}
  c+=(al*sat(dot(n,l2))*2.3+sp*.30*pow(sat(dot(n,H)),bong))*vec3(.80,.95,1.)*1.5*cn*s2;c+=al*vec3(.03,.08,.11)*(.5+.5*n.y)*1.2;c+=vec3(.05,.16,.19)*pow(1.-sat(dot(n,V)),4.)*(.25+uLk)*.5;c*=ao;
  if(m.y>5.5)c=vec3(.35,3.2,2.8)*(.5+1.2*uMo)*(.6+.6*fbm(p*20.+uT,3));if(m.y>4.5&&m.y<5.5)c+=vec3(.02,.16,.15)*uMo*smoothstep(.4,1.4,p.x);
  c=mix(nen,c,exp(-t*.045));}else{c=nen;ghiXa();}
 c+=vec3(.05,.75,.68)*gl*uMo;gl_FragColor=vec4(c,1.);}`, { uCo: { value: V(1.46, 1.06, .02) }, uMo: { value: 1 }, uCau: { value: 0 }, ...u })
