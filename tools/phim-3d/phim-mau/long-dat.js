// Đi xuyên lòng Trái Đất: một cú rơi liền từ không gian tới lõi rồi lùi ra
import { THREE, V, May, khoa, rng } from '../do-nghe.js'
import { em, kep, tron, nenKhung } from '../chung.js'
import { nhieu } from './bao.js'
await new Promise((r, l) => { const s = document.createElement('script'); s.src = './lib/topojson-client.min.js'; s.onload = r; s.onerror = l; document.head.append(s) })
const topo = await (await fetch('./lib/land-50m.json')).json()
const DO = Math.PI / 180, LL = (la, lo) => V(Math.cos(la * DO) * Math.sin(lo * DO), Math.sin(la * DO), Math.cos(la * DO) * Math.cos(lo * DO))
const LO0 = 172, A = LL(0, LO0 - 45), B = LL(0, LO0 + 45), C = V(0, 1, 0), CHEO = A.clone().add(B).add(C).normalize(), SUN = LL(24, 128)
let _d; function banDo() {
  if (_d) return _d; const W = 8192, H = 4096, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#f00'; const g = window.topojson.feature(topo, topo.objects.land)
  for (const f of (g.features || [g])) for (const po of (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) { x.beginPath(); for (const v of po) { v.forEach(([lo, la], i) => { const X = (lo + 180) / 360 * W, Y = (90 - la) / 180 * H; i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.closePath() } x.fill('evenodd') }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return _d = t
}
const NONG = `uniform sampler3D uN;uniform float uMay,uTh;
vec3 nong(float x){x=max(x,0.);return vec3(2.5*x*x*(1.2-.2*x)+.02*x,.95*pow(x,3.1),.42*pow(x,5.2));}
// mây bay qua ống kính, dùng chung cho cảnh trên cao và cảnh sát đất nên chỗ nối không lộ
vec3 quaMay(vec3 c,vec3 d,vec3 mui){float k=length(d-mui*dot(d,mui));float a=atan(dot(d,normalize(cross(mui,vec3(.3,.1,1.)))),dot(d,normalize(cross(cross(mui,vec3(.3,.1,1.)),mui))));vec3 q=vec3(cos(a)*1.3,sin(a)*1.3,log(k+.12)*.9+uTh*1.1);float n=texture(uN,q*.16).r*.6+texture(uN,q*.47).r*.4;
 float m=sat((uMay*1.75-.45)+(n-.5)*2.6*(1.-abs(uMay*2.-1.)*.6));m=uMay>.985?1.:m*smoothstep(0.,.12,uMay);return mix(c,mix(vec3(.50,.58,.68),vec3(.98,1.,1.03),smoothstep(.30,.75,n)),m);}
vec3 loiTrong(vec3 n,vec3 d){vec3 w=vec3(texture(uN,n*.9).b,texture(uN,n*.9+.3).b,texture(uN,n*.9+.6).b)-.5;vec3 q=n*7.+w*1.6,c=floor(q),g0=vec3(0.),id=vec3(0.);float m=9.,m2=9.;
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 k=c+vec3(x,y,z);vec3 r=k+h33(k)-q;float l=dot(r,r);if(l<m){m2=m;m=l;g0=r;id=k;}else if(l<m2)m2=l;}
 vec3 e1=normalize(cross(n,h33(id+9.)-.5)),e2=cross(n,e1);float u=dot(g0,e1),v=dot(g0,e2),nh=rid(n*36.+w*4.,4),pg=0.;
 for(int i=0;i<3;i++){float a=float(i)*1.0472;vec2 r=rot(a)*vec2(u,v);float la=abs(fract((abs(r.x)-abs(r.y)*1.7)*5.5+nh*.35)*2.-1.);pg=max(pg,max(pow(la,5.)*exp(-abs(r.y)*3.2)*.85,exp(-abs(r.y)*34.)));}
 pg*=smoothstep(0.,.10,sqrt(m2)-sqrt(m));float ri=pow(1.-sat(dot(n,-d)),2.5);float x=.36+.50*pg+.30*pow(nh,3.)+.12*(h13(id)-.5)+.45*ri+.10*sin(uT*1.3+h13(id)*40.)*pg;return nong(x)+vec3(.9,.62,.30)*pow(pg,2.)*.55;}
`
// ---------- Quả đất bổ góc (đơn vị: bán kính Trái Đất)
const CAU = NONG + `uniform sampler2D uTex;uniform vec3 uSun,uA,uB,uC;uniform float uOff,uCuc,uTrong;
vec2 sph(vec3 o,vec3 d,float R){float b=dot(o,d),c=dot(o,o)-R*R,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
float may(vec3 n){vec3 q=n;vec3 s=vec3(texture(uN,n*.75+uT*.0006).b,texture(uN,n*.75+.3).b,texture(uN,n*.75+.6).b)-.5;q+=s*.5;q.y*=1.5;float a=texture(uN,q*.42).r*.55+texture(uN,q*1.25+s*.3).r*.45;a=mix(a,texture(uN,q*4.1).r,.24);float band=.02*cos(n.y*11.);return smoothstep(.50,.78,a+band);}
vec3 matDat(vec3 n,vec3 rd){float nl=dot(n,uSun);float day=smoothstep(-.10,.22,nl);vec2 uv=vec2(atan(n.x,n.z)/(2.*PI)+.5,asin(n.y)/PI+.5);float r=textureLod(uTex,uv,0.).r,la=smoothstep(.35,.65,r),lat=abs(n.y);float n1=fbm(n*9.,6),n2=fbm(n*34.,6);
 float dry=smoothstep(.16,.34,lat)*smoothstep(.62,.42,lat)*smoothstep(.62,.86,dot(n,vec3(.52,.42,.74))+(n1-.5)*.35);vec3 l=mix(vec3(.030,.060,.020),vec3(.095,.105,.048),n2);l=mix(l,vec3(.36,.22,.11)*(.55+.7*n2),dry);l=mix(l,vec3(.12,.115,.075)*(.5+n2),smoothstep(.55,.8,lat));l*=.35+1.15*gfb(n*26.,6);l=mix(l*.8,vec3(.82,.87,.92),smoothstep(.86,.93,lat+n1*.08-.04));
 vec3 sea=mix(vec3(.004,.018,.058),vec3(.010,.075,.115),fbm(n*7.+3.,4)*.55);sea=mix(sea,vec3(.02,.16,.19),smoothstep(.02,.5,r)*.7);vec3 col=mix(sea,l,la);col=mix(col,vec3(.78,.85,.92),smoothstep(.915,.945,n.y+n1*.05-.02));vec3 hv=normalize(uSun-rd);float sp=pow(sat(dot(n,hv)),420.)*.10+pow(sat(dot(n,hv)),14.)*.045;
 vec3 lit=col*max(nl,0.)*3.3+col*.03;lit+=vec3(1.,.86,.66)*sp*(1.-la)*day;float cl=may(n);lit*=1.-.55*may(normalize(n+uSun*.010))*day;float rl=sat(.62+1.6*(cl-may(normalize(n+uSun*.005))));vec3 cc=mix(vec3(1.,.55,.34),vec3(1.),smoothstep(0.,.35,nl))*max(nl+.04,0.)*2.*rl+vec3(.003,.005,.010);lit=mix(lit,cc,cl*.92);
 float ff=1.-sat(dot(n,-rd));lit=mix(lit,vec3(.16,.40,1.)*max(nl+.12,0.)*1.5,pow(ff,2.6)*.8*day);return lit;}
// mặt cắt: màu theo khoảng cách tới tâm
vec3 matCat(vec3 p,vec3 n,vec3 d){float r=length(p);vec3 q=p*1.2;float tt=uT*.004;vec3 w=vec3(texture(uN,q*.7+tt).b,texture(uN,q*.7+.33-tt).b,texture(uN,q*.7+.66).b)-.5;float x;vec3 c;
 if(r>.5455){float k=(1.-r)/.4545;float a=texture(uN,q*1.1+w*.55+vec3(0.,tt,0.)).r,b=texture(uN,q*3.4+w*1.2).g,e=texture(uN,q*9.).g;float lu=pow(sat(1.-abs(a*2.-1.05)*2.2),2.);x=.30+.30*k+.26*(a-.5)+.20*lu*(.4+k)+.12*(b-.5)+.07*(e-.5);x-=.05*smoothstep(.906,.900,r)*smoothstep(.885,.897,r);x*=1.-.35*smoothstep(.965,.99,r);x+=.20*smoothstep(.060,.0,r-.5455);c=nong(x);
  if(r>.9905)c=mix(vec3(.10,.070,.050),vec3(.20,.155,.12),texture(uN,q*14.).g)*(.6+.7*sat(dot(n,uSun)))*(r>.9965?1.35:1.);c*=.9;}
 else{float an=2.2*log(r+.05)-uT*.05;vec3 s=vec3(p.x*cos(an)-p.z*sin(an),p.y,p.x*sin(an)+p.z*cos(an));float a=texture(uN,s*1.5+w*1.1).r,b=texture(uN,s*4.6+w*2.).g;float lu=pow(sat(1.-abs(a*2.-1.08)*2.4),2.);x=.60+.14*(.5455-r)/.354+.34*(a-.5)+.24*lu+.16*(b-.5);x-=.30*smoothstep(.0,.006,.5455-r)*0.+.28*exp(-(.5455-r)*160.);c=nong(x);}
 return c*uTrong;}
void main(){vec3 rd=normalize(vRay),ro=cameraPosition;vec3 c=vec3(0.);vec3 h=floor(rd*420.);float st=h13(h);vec3 fs=fract(rd*420.)-.5;c+=vec3(.9,.95,1.)*step(.9965,st)*exp(-dot(fs,fs)*26.)*h11(st*977.)*1.4;
 vec2 g=sph(ro,rd,1.),at=sph(ro,rd,1.045),co=sph(ro,rd,.1917);float het=1e9;
 if(g.y>0.&&g.x<1e8){float t0=max(g.x,0.);vec3 p0=ro+rd*(t0+1e-5);vec3 q0=vec3(dot(p0,uA),dot(p0,uB),dot(p0,uC))-uOff;bool tr=min(q0.x,min(q0.y,q0.z))>0.;
  if(!tr){c=matDat(normalize(p0),rd);het=t0;}
  else{vec3 dq=vec3(dot(rd,uA),dot(rd,uB),dot(rd,uC));vec3 o3=vec3(dot(ro,uA),dot(ro,uB),dot(ro,uC))-uOff;vec3 te=vec3(dq.x<0.?-o3.x/dq.x:1e9,dq.y<0.?-o3.y/dq.y:1e9,dq.z<0.?-o3.z/dq.z:1e9);float t1=min(te.x,min(te.y,te.z));vec3 n=te.x==t1?uA:te.y==t1?uB:uC;
   bool lo=co.x>t0&&co.x<t1&&co.x<1e8;if(lo){vec3 p=ro+rd*co.x;c=loiTrong(normalize(p),rd)*uTrong;het=co.x;}
   else if(t1<g.y){vec3 p=ro+rd*t1;c=matCat(p,n,rd);het=t1;float da=min(min(dot(p,uA)+(n==uA?9.:0.),dot(p,uB)+(n==uB?9.:0.)),dot(p,uC)+(n==uC?9.:0.))-uOff;c*=.62+.38*smoothstep(0.,.09,da);}
   // quầng sáng tỏa ra từ lõi
   float b=dot(ro,rd);float tc=clamp(-b,t0,min(het,1e3));float dc=length(ro+rd*tc);c+=vec3(1.,.42,.12)*uTrong*(.05*exp(-dc*5.)+.10*exp(-dc*11.))*(1.-smoothstep(.3,.8,uOff));}
 }
 if(at.y>0.&&at.x<1e8){float a=max(at.x,0.),b=min(het,at.y);float dt=(b-a)/20.,s=0.,su=0.,cu=0.;for(int i=0;i<20;i++){vec3 p=ro+rd*(a+dt*(float(i)+jit()));float r=length(p);if(r<.998)continue;float hh=(r-1.)/.045,d=exp(-hh*5.);vec3 n=p/r;float l=dot(n,uSun);s+=d*smoothstep(-.18,.35,l)*dt;su+=d*exp(-pow((l+.02)*7.,2.))*dt;
   if(uCuc>0.){float la=asin(n.y)/1.5708;float an=atan(n.x,n.z);float z=texture(uN,vec3(cos(an),sin(an),uT*.02)*1.3).b;float bd=exp(-pow((la-.745-(z-.5)*.10)*34.,2.));cu+=bd*smoothstep(.05,.2,hh)*exp(-hh*2.2)*(.4+1.4*texture(uN,vec3(cos(an),sin(an),uT*.03)*5.).g)*dt*(1.25-smoothstep(-.1,.6,l));}}
  c+=vec3(.12,.36,1.)*s*6.5+vec3(1.,.36,.12)*su*1.3+vec3(.12,1.,.42)*cu*uCuc*16.;}
 vec3 mui=normalize(transpose(mat3(viewMatrix))*vec3(0.,0.,-1.));if(uMay>0.)c=quaMay(c,rd,mui);gl_FragColor=vec4(c,1.);}`
// ---------- Khe nứt xuyên vỏ và lớp phủ, tới mặt biển sắt (đơn vị tùy ý, y âm là xuống sâu)
const KHE = NONG + `uniform float uBien;const float SEA=-215.;
float giua(float z){return 2.*sin(z*.05);}
float be(float y){float d=-y;return 4.6+1.2*smoothstep(0.,60.,d)+8.*smoothstep(82.,122.,d)+95.*pow(smoothstep(150.,212.,d),1.7);}
float vach(vec3 p){float x=p.x-giua(p.z)-1.4*sin(p.y*.045+1.);float s=sign(x),d=-p.y;vec3 q=vec3(x*.45+s*20.,p.y,p.z);float me=smoothstep(70.,125.,d);float g=texture(uN,q*vec3(.0135,.0085,.0135)).r*7.5+texture(uN,q*vec3(.047,.034,.047)).r*2.2-4.4;
 float tg=(texture(uN,vec3(p.z*.006,p.y*.055,s*.3)).b-.5)*2.6*(1.-me);float r=be(p.y)-abs(x)-g-tg;return r;}
float dat0(vec2 p){return (texture(uN,vec3(p*.006,.2)).r-.5)*16.+(texture(uN,vec3(p*.026,.6)).r-.5)*4.-1.;}
float hex(vec2 p,float r){p=abs(p);return max(p.x*.866+p.y*.5,p.y)-r;}
// tinh thể olivin mọc từ vách, dùng khoảng cách tới vách làm chiều cao
float tinh(vec3 p,float v,out float id){id=0.;float d=-p.y;float k=smoothstep(84.,96.,d)*smoothstep(140.,118.,d);if(k<.01||v>3.6)return 9.;vec2 u=vec2(p.y,p.z)/2.6;vec2 c=floor(u);float m=9.;for(int i=0;i<4;i++){vec2 g=c+vec2(i%2,i/2)-step(fract(u),vec2(.5));vec3 r=h33(vec3(g,sign(p.x)*3.+7.));if(r.z<.40||ns(vec3(g*.23,sign(p.x)*5.))<.56)continue;
  for(int j=0;j<3;j++){vec3 e=h33(vec3(g*3.1+float(j)*7.,2.));vec2 q=(u-g-.25-.5*r.xy)*2.6-(e.xy-.5)*.9;q-=v*(e.xy-.5)*.95;q=rot(e.z*6.)*q;float rr=(.10+.26*e.x*r.z)*k,L=(.6+2.3*e.y*r.z)*k;float s=max(hex(q,rr*(1.-.10*v/L)),(v-L)*.7+length(q)*.75);if(s<m){m=s;id=.2+e.x*.8;}}}return m*.8;}
float canh(vec3 p,out float id){float v=vach(p);float s=max(v,(p.y-dat0(p.xz))*.75);float t=tinh(p,v,id);if(t<s)return t;id=0.;return s;}
float ct(vec3 p){float id;float s=canh(p,id);if(id>0.)return s;float d=-p.y;float m=smoothstep(80.,140.,d);return s-(fbm(p*.62,5)-.5)*mix(1.7,1.1,m)-(rid(p*vec3(1.1,1.9,1.1),4)-.5)*mix(.34,.14,m)-(ns(vec3(p.x*.3,p.y*3.4+2.*ns(p*.5),p.z*.3))-.5)*.16*(1.-m);}
vec3 bien(vec2 p,float t){float tt=uT*.05;vec3 q=vec3(p*.008,tt*.3);vec2 w=vec2(texture(uN,q+vec3(0.,0.,.1)).b,texture(uN,q+.4).b)-.5;w+=.45*(vec2(texture(uN,q*2.7+vec3(w,0.)).b,texture(uN,q*2.7+vec3(w,.5)).b)-.5);float a=texture(uN,vec3(p*.012+w*.75,tt*.2)).b,b=texture(uN,vec3(p*.05+w*1.6,tt*.4)).b,e=texture(uN,vec3(p*.16+w*3.,tt)).g;
 float l1=pow(sat(1.-abs(a-.5)*7.),2.),l2=pow(sat(1.-abs(b-.5)*6.),2.);return nong(.27+.60*l1+.30*l2+.16*(e-.5));}
void main(){vec3 o=cameraPosition,d=normalize(vRay);float t=.1;bool tr=false;float tS=d.y<0.?(SEA-o.y)/d.y:1e9;if(tS<0.)tS=0.;float tM=min(tS,o.y>-10.?320.:190.);float id;for(int i=0;i<130;i++){float h=canh(o+d*t,id)-.35;if(h<.0016*t+.01){tr=true;break;}t+=h*.62;if(t>tM)break;}
 float sauC=-o.y;vec3 c=vec3(0.);vec3 bg=mix(vec3(.30,.42,.60),vec3(.0),max(smoothstep(-8.,20.,sauC),smoothstep(.05,-.10,d.y)));c=bg;
 if(tr){vec3 p=o+d*t;float s=-p.y;vec2 e=vec2(.03+.0016*t,0.);float h=ct(p);float i2;canh(p,i2);bool tt=i2>0.;vec3 n=normalize(vec3(ct(p+e.xyy)-h,ct(p+e.yxy)-h,ct(p+e.yyx)-h));
  float k=fbm(p*.33,5),k2=fbm(p*1.9,4),lop=texture(uN,vec3(p.x*.004,p.y*.085+k*.12,p.z*.004)).b;float i3;float ao=sat(.30+canh(p+n*1.6,i3)*.55);ao*=.45+.55*sat(.5+ct(p+n*.5)*1.4);
  vec3 tram=mix(vec3(.30,.20,.13),vec3(.50,.40,.29),smoothstep(.35,.65,lop));vec3 gr=mix(vec3(.10,.10,.105),vec3(.27,.255,.24),k2)*(.7+.6*smoothstep(.4,.6,lop));vec3 al=mix(tram,gr,smoothstep(14.,34.,s+k*14.));al=mix(al,vec3(.075,.050,.042),smoothstep(66.,110.,s));al*=.45+1.1*k;al*=.75+.5*smoothstep(.35,.7,k2);
  float mat0=smoothstep(3.,-3.,s)*sat(n.y);al=mix(al,mix(vec3(.20,.17,.10),vec3(.12,.17,.07),smoothstep(.45,.6,k)),mat0*.8);
  float nang=sat(dot(n,normalize(vec3(.35,1.,-.25))));vec3 L=vec3(1.,.93,.82)*2.6*nang*mix(1.,exp(-max(s,0.)*.075)*.8,smoothstep(-2.,3.,s))+vec3(.34,.46,.62)*.5*(.5+.5*n.y)*exp(-max(s,0.)*.035);
  float dl=1./(1.+t*t*.006);L+=vec3(.80,.90,1.)*1.7*sat(dot(n,-d)*.8+.2)*dl*smoothstep(-5.,12.,sauC)*mix(1.,.35,smoothstep(75.,120.,sauC));
  float du=smoothstep(35.,120.,s);L+=vec3(1.9,.52,.12)*du*(.5-.5*n.y)*.9+vec3(1.6,.5,.12)*2.4*sat(-n.y*.8+.35)*smoothstep(150.,200.,s);
  vec3 q=p+(vec3(texture(uN,p*.02).b,texture(uN,p*.02+.3).b,texture(uN,p*.02+.6).b)-.5)*9.;float v1=pow(sat(1.-abs(texture(uN,q*.030).b-.5)*9.),3.),v2=pow(sat(1.-abs(texture(uN,q*.085+.2).b-.5)*7.),4.);float nh=smoothstep(34.,95.,s),nn=smoothstep(88.,150.,s);
  float x=(v1*.80+v2*.42)*nh*smoothstep(.30,.62,texture(uN,p*.011+.7).b+.30*nh);x=max(x,nn*(.20+.55*smoothstep(.42,.72,texture(uN,q*vec3(.020,.010,.020)+vec3(0.,uT*.0012,0.)).r)+.25*(k2-.5)));x*=1.-.35*smoothstep(165.,205.,s);
  if(tt){float fr=pow(1.-sat(dot(n,-d)),3.);vec3 R=reflect(d,n);float rl=texture(uN,p*.2+i2).g;c=mix(vec3(.020,.050,.006),vec3(.12,.24,.030),i2)*(L*1.1+vec3(1.4,.6,.15)*.55*(.4+.6*rl))*mix(.5,1.,ao);c+=vec3(2.4,1.0,.34)*(.10+.9*fr)*pow(sat(-R.y*.6+.5),2.)*.9+vec3(1.5,1.7,1.9)*pow(sat(dot(R,-d)),24.)*dl*.8;}
  else c=al*L*ao+nong(x*1.05)*(.75+.4*k2);
  float fogD=mix(.0024,.0062,smoothstep(20.,100.,sauC));vec3 fc=mix(vec3(.46,.58,.74),vec3(.010,.009,.010),smoothstep(-15.,30.,sauC));fc=mix(fc,vec3(.17,.030,.006),smoothstep(60.,130.,sauC+t*.3));fc=mix(fc,vec3(.46,.095,.016),smoothstep(150.,205.,sauC));c=mix(fc,c,exp(-t*fogD));
 }else if(tS<400.&&(o.y<-60.||tS<=tM+1.)){vec3 p=o+d*tS;c=bien(p.xz,tS);vec3 fc=vec3(.46,.095,.016);c=mix(fc,c,exp(-tS*.0042));c*=mix(.0,1.,smoothstep(22.,120.,sauC));}
 else if(sauC>60.)c=vec3(.42,.085,.014)*smoothstep(60.,150.,sauC);
 // tàn lửa bay lên
 if(sauC>80.){for(int i=0;i<3;i++){float z=5.+float(i)*6.;vec2 u=vec2(atan(d.x,-d.z),d.y/length(d.xz))*z*1.7;u.y-=uT*1.6-o.y*.12;vec2 g=floor(u);vec3 r=h33(vec3(g,float(i)));vec2 f=fract(u)-.2-.6*r.xy;c+=vec3(3.,1.,.2)*step(.80,r.z)*exp(-dot(f,f)*900.)*smoothstep(80.,130.,sauC)*(.4+.6*sin(uT*7.+r.x*40.));}}
 c=mix(c,vec3(1.25,.36,.060),uBien);vec3 mui=normalize(transpose(mat3(viewMatrix))*vec3(0.,0.,-1.));if(uMay>0.)c=quaMay(c,d,mui);gl_FragColor=vec4(min(c,vec3(20.)),1.);}`
// ---------- Lõi ngoài lỏng, nhìn về lõi trong (đơn vị: bán kính Trái Đất)
const LOI = NONG + `uniform float uMu;
void main(){vec3 o=cameraPosition,d=normalize(vRay);float b=dot(o,d),h=b*b-dot(o,o)+.1917*.1917;float tc=h>0.&&-b-sqrt(h)>0.?-b-sqrt(h):1e9;vec3 col=vec3(0.);float T=1.;float tM=min(tc,.95);float t=.0;const int N=60;
 for(int i=0;i<N;i++){float u0=float(i)/float(N),u1=(float(i)+1.)/float(N);float dt=tM*(u1*u1-u0*u0);t=tM*mix(u0*u0,u1*u1,jit());vec3 p=o+d*t;float r=length(p);if(r>.5455)continue;float rx=length(p.xz);float an=uT*.055/(.10+rx)+1.6*log(rx+.04);vec3 s=vec3(p.x*cos(an)-p.z*sin(an),p.y,p.x*sin(an)+p.z*cos(an));
  vec3 w=vec3(texture(uN,s*1.3+uT*.004).b,texture(uN,s*1.3+.33).b,texture(uN,s*1.3+.66-uT*.003).b)-.5;float a=texture(uN,s*vec3(1.7,.75,1.7)+w*.85).b,e=texture(uN,s*vec3(6.2,3.,6.2)+w*2.1).b,g=texture(uN,s*17.+w*3.).g;float l1=pow(sat(1.-abs(a-.5)*8.5),3.),l2=pow(sat(1.-abs(e-.5)*7.),3.);
  float den=(.34+2.6*l1*(.35+.65*l2)+.18*l2)*(.5+1.*g);den*=smoothstep(.0,.035,t);float x=.27+.66*l1+.30*l2*l1+.16*l2+.12*(g-.5);vec3 em=nong(x)*(.26+1.9*l1);float od=den*dt*(5.5+uMu*40.);float k=exp(-od);col+=T*(1.-k)*em;T*=k;if(T<.01)break;}
 vec3 nen=vec3(.12,.018,.003);if(tc<1e8){vec3 n=normalize(o+d*tc);nen=loiTrong(n,d)*1.05;}else{float dc=sqrt(max(0.,dot(o,o)-b*b));nen+=vec3(1.5,.62,.16)*exp(-(dc-.19)*16.)*.7;}
 col+=T*nen;col=mix(col,vec3(1.25,.36,.060),uMu);gl_FragColor=vec4(min(col,vec3(20.)),1.);}`

// Đường máy ở hai đầu: [giây, vĩ, kinh, xa, lệch nhìn]
const VAO = [[0, 24, 118, 4.6, 0], [4, 24, 136, 3.7, 0], [7.6, 24, 140, 2.95, .02], [9.6, 21, 122, 1.75, .55], [10.8, 17.2, 109.5, 1.18, .96], [12.4, 16, 107.2, 1.012, 1]]
const RA = [[33.6, .553], [37, .49], [41, .355], [44.6, .245], [46.6, .238], [48.6, .30], [50.4, .72], [52.6, 2.1], [55.4, 3.9], [59, 4.9]]
const rRa = T => Math.exp(khoa(RA.map(k => [k[0], Math.log(k[1])]), T)[0])
function mayRa(T, cam) { const r = rRa(T), a = tron(-.30, .16, em(34, 47, T)) - .55 * em(50, 59, T), p = CHEO.clone().applyAxisAngle(C, a * tron(.6, 1, em(48, 54, T))).multiplyScalar(r); p.y -= r * .18 * em(50, 57, T); cam.position.copy(p); cam.up.set(.10 * Math.sin(T * .35) * (1 - em(48, 52, T)) + .12, 1, 0); cam.lookAt(0, 0, 0); cam.fov = khoa([[33, 74], [40, 62], [46, 56], [52, 44], [59, 40]], T)[0] }
function truong() { // đường sức từ lưỡng cực
  const g = new THREE.Group(), u = { uT: { value: 0 }, uM: { value: 0 } }, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform float uT,uM;void main(){float x=pow(max(0.,.5+.5*sin(vU.x*30.-uT*3.2)),6.);float e=smoothstep(0.,.10,vU.x)*smoothstep(1.,.90,vU.x);gl_FragColor=vec4(vec3(.16,.50,1.25)*(.20+1.5*x)*uM*(.35+.65*e),1.);}' })
  for (const [L, n, w] of [[1.7, 10, .0036], [2.5, 12, .0046], [3.3, 12, .0052]]) for (let i = 0; i < n; i++) { const f = i / n * Math.PI * 2 + L, t0 = Math.asin(Math.sqrt(1 / L)), pt = []; for (let k = 0; k <= 60; k++) { const t = tron(t0, Math.PI - t0, k / 60), r = L * Math.sin(t) ** 2; pt.push(V(r * Math.sin(t) * Math.cos(f), r * Math.cos(t), r * Math.sin(t) * Math.sin(f))) } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 140, w, 6), m)) }
  g.rotation.z = .17; g.u = u; return g
}
const dem1 = R => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshBasicMaterial({ colorWrite: false })); m.renderOrder = -5; return m }
const uChung = () => ({ uN: { value: nhieu() }, uMay: { value: 0 }, uTh: { value: 0 } })
const muMay = T => em(9.9, 11.0, T) * (1 - em(11.35, 12.7, T))
function quaDat(cap, tu) {
  return () => {
    const S = new THREE.Scene(), cam = May(40, .002, 60), u = { ...uChung(), uTex: { value: banDo() }, uSun: { value: SUN }, uA: { value: A }, uB: { value: B }, uC: { value: C }, uOff: { value: 1 }, uCuc: { value: 0 }, uTrong: { value: 1 } }; S.add(nenKhung(CAU, u)); let F; if (tu) { F = truong(); S.add(F, dem1(.985)) }
    const g = A.clone().add(B).normalize(), at = (r, k) => A.clone().multiplyScalar(k).addScaledVector(g, 1 - k).normalize().multiplyScalar(Math.sqrt(Math.max(0, r * r - .038))).setY(-.194)
    const nhan = tu ? null : [[B.clone().addScaledVector(g, .7).normalize().multiplyScalar(Math.sqrt(.99 - .038)).setY(-.194), 'Vỏ'], [at(.76, .55), 'Lớp phủ'], [at(.40, .55), 'Lõi ngoài'], [CHEO.clone().multiplyScalar(.192), 'Lõi trong']]
    return { S, cam, moc: [], dof: 0, nhan, hienNhan: q => em(5.2, 6, q * 12) * (1 - em(8.0, 8.5, q * 12)), cap(q, t, k, T) { u.uTh.value = T; u.uMay.value = muMay(T); cap(T, cam, u, F) } }
  }
}
const cau = quaDat((T, cam, u) => {
  const k = khoa(VAO.map(v => [v[0], v[1], v[2], Math.log(v[3] - .98), v[4]]), T), n = LL(k[0], k[1]); cam.position.copy(n).multiplyScalar(.98 + Math.exp(k[2])); cam.up.set(tron(.22, 0, em(3, 8, T)), 1, 0); const dich = LL(16, 107).multiplyScalar(k[3]); cam.lookAt(dich); cam.fov = tron(40, 58, em(7.6, 11, T)); u.uOff.value = 1.02 - 1.215 * em(1.6, 5.2, T); u.uTrong.value = 1
})
const ra = quaDat((T, cam, u, F) => { mayRa(T, cam); u.uOff.value = -.195; u.uCuc.value = em(51, 54, T); F.u.uT.value = T; F.u.uM.value = em(51, 54.5, T); u.uTrong.value = 1 }, 1)
const KM = [[10.8, 0, 88, 6, 72, 0], [12.6, 0, 46, 1, 70, .05], [15, 0, 6, -5, 58, .10], [18.4, .3, -34, -13, 44, -.10], [22.4, -.3, -84, -23, 42, .12], [26.6, .4, -126, -34, 27, -.14], [30.4, 0, -168, -46, 10, .06], [32.8, 0, -194, -56, 20, 0], [34.4, 0, -210, -64, 52, 0], [35.6, 0, -216.5, -69, 74, 0]]
const giua = z => 2 * Math.sin(z * .05)
function khe() {
  const S = new THREE.Scene(), cam = May(62, .05, 400), u = { ...uChung(), uBien: { value: 0 } }; S.add(nenKhung(KHE, u))
  return { S, cam, moc: [], dof: 0, cap(q, t, _k, T) { const [x, y, z, c, w] = khoa(KM, T), p = V(x + (giua(z) + 1.4 * Math.sin(y * .045 + 1)) * em(20, -10, y) * (1 - em(-150, -190, y)), y, z); cam.position.copy(p); cam.up.set(.10 * Math.sin(T * .42), Math.cos(c * DO), -Math.sin(c * DO)); cam.lookAt(p.clone().add(V(Math.sin(w) * Math.cos(c * DO), -Math.sin(c * DO), -Math.cos(w) * Math.cos(c * DO)))); cam.fov = tron(58, 74, em(30, 34, T)); u.uTh.value = T; u.uMay.value = muMay(T); u.uBien.value = em(33.5, 34.7, T) } }
}
function loi() {
  const S = new THREE.Scene(), cam = May(60, .002, 6), u = { ...uChung(), uMu: { value: 0 } }; S.add(nenKhung(LOI, u), dem1(.1917)); const r = rng(9), F = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uM: { value: 0 } }, vertexShader: 'varying vec2 vU;varying float vZ;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vZ=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 vU;varying float vZ;uniform float uT,uM;void main(){float x=pow(.5+.5*sin(vU.x*24.-uT*4.),5.);gl_FragColor=vec4(mix(vec3(.25,.60,1.5),vec3(1.2,1.5,2.),x)*(.30+1.6*x)*uM*exp(-vZ*2.2)*smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x)*smoothstep(.02,.07,vZ),1.);}' })
  // bó đường sức xoắn quanh các cột kim loại
  for (let i = 0; i < 9; i++) { const f = i / 9 * 6.283 + .3, R0 = .25 + .10 * (i % 3), cx = Math.cos(f) * R0, cz = Math.sin(f) * R0; for (let j = 0; j < 6; j++) { const pt = [], ph = j * 1.05 + r(), rr = .030 + .022 * r(), xo = 2.2 + r(); for (let k = 0; k <= 50; k++) { const s = k / 50 * 2 - 1, no = 1 + 3.2 * Math.pow(Math.abs(s), 3); pt.push(V(cx + Math.cos(ph + s * xo * 3) * rr * no, s * .40, cz + Math.sin(ph + s * xo * 3) * rr * no)) } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 160, .0007 + .0005 * r(), 6), F); m.frustumCulled = false; S.add(m) } }
  return { S, cam, moc: [], dof: 0, cap(q, t, _k, T) { mayRa(T, cam); u.uMu.value = 1 - em(34.2, 36.6, T); F.uniforms.uM.value = em(38.5, 41.5, T) * (1 - em(45.5, 47.5, T)) } }
}
const SAU = [[11.6, 0], [15, 1], [19, 12.3], [21.4, 35], [24, 410], [28, 1500], [32, 2700], [34.4, 2890], [38, 3500], [42, 4600], [45, 5150], [60, 5150]], NH = [[0, 15], [12.3, 180], [35, 700], [410, 1500], [2700, 2700], [2890, 3900], [5150, 5200], [6371, 5400]]
const noi = (b, x) => { let i = 0; while (i < b.length - 2 && x > b[i + 1][0]) i++; const [a, y] = b[i], [c, z] = b[i + 1]; return y + (z - y) * kep((x - a) / (c - a)) }, so = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, '.')
export default {
  DAI: 59, noi: 'tan', LICH: [['cau', 0, 11.6], ['khe', 10.9, 35.4], ['loi', 34.0, 49.0], ['ra', 47.0, 59]], CANH: { cau, khe, loi, ra }, bloom: { strength: .26, radius: .6, threshold: 1.15 },
  thuoc: { gia: T => noi(SAU, T) / 250, buoc: 1, px: 80, dao: 1, min: 0, max: 25.5, chu: v => so(v * 250), to: v => (v * 250 < 20 ? (v * 250).toFixed(1).replace('.', ',') : so(v * 250)) + ' km', phu: T => 'khoảng ' + so(Math.round(noi(NH, noi(SAU, T)) / (noi(SAU, T) < 30 ? 5 : 100)) * (noi(SAU, T) < 30 ? 5 : 100)) + '°C', hien: T => em(11.8, 12.6, T) * (1 - em(47.6, 48.6, T)) },
  NHAN: [[.8, 4.8, 'Trái Đất', 'Bán kính trung bình 6.371 km'], [5.4, 9.4, 'Bốn lớp chính', 'Vỏ, lớp phủ, lõi ngoài, lõi trong'], [12.8, 16.6, 'Lớp vỏ', 'Dày khoảng 5 đến 70 km'], [17.2, 21, 'Hố khoan sâu nhất', 'Hố Kola 12.262 m, chưa xuyên hết lớp vỏ'],
    [21.8, 25.8, 'Lớp phủ', 'Chiếm khoảng 84% thể tích Trái Đất'], [26.4, 30.2, 'Đá rắn mà vẫn chảy', 'Mỗi năm nhích khoảng vài xentimét'], [30.9, 34, 'Ranh giới lõi', 'Đá phía trên, sắt lỏng phía dưới'], [36.6, 40.6, 'Lõi ngoài', 'Biển sắt và niken nóng chảy'],
    [41.2, 44.8, 'Cỗ máy từ trường', 'Kim loại lỏng chuyển động sinh ra từ trường'], [45.4, 49, 'Lõi trong', 'Nóng hơn 5.000°C mà vẫn rắn, vì áp suất cực lớn'], [52, 57.4, 'Lá chắn vô hình', 'Từ trường che chắn gió Mặt Trời']],
}
