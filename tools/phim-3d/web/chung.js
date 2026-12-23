// Phần dùng chung: nhiễu GLSL, số ngẫu nhiên có hạt giống, vật liệu
import * as THREE from 'three'

export const GL = /* glsl */`
precision highp float;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 XM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p,int o){float s=0.,a=.5,n=0.;for(int i=0;i<o;i++){s+=a*ns(p);n+=a;a*=.5;p=XM*p*2.03+7.1;}return s/n;}
float rid(vec3 p,int o){float s=0.,a=.5,n=0.;for(int i=0;i<o;i++){float v=1.-abs(ns(p)*2.-1.);s+=a*v*v;n+=a;a*=.5;p=XM*p*2.03+3.7;}return s/n;}
vec2 wor(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){
 vec3 g=vec3(x,y,z);vec3 d=g+h33(i+g)-f;float q=dot(d,d);if(q<a){b=a;a=q;}else if(q<b)b=q;}return sqrt(vec2(a,b));}
float gd(vec3 i,vec3 f){return dot(h33(i)*2.-1.,f);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);
 return mix(mix(mix(gd(i,f),gd(i+e.yxx,f-e.yxx),u.x),mix(gd(i+e.xyx,f-e.xyx),gd(i+e.yyx,f-e.yyx),u.x),u.y),mix(mix(gd(i+e.xxy,f-e.xxy),gd(i+e.yxy,f-e.yxy),u.x),mix(gd(i+e.xyy,f-e.xyy),gd(i+1.,f-1.),u.x),u.y),u.z)*.9+.5;}
float gfb(vec3 p,int o){float s=0.,a=.5,n=0.;for(int i=0;i<o;i++){s+=a*gn(p);n+=a;a*=.5;p=XM*p*2.03+7.1;}return s/n;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
#ifdef LA_FRAG
vec3 bumpN(vec3 N,vec3 P,float h){vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
#endif
`

export function rng(seed) {
  let a = seed >>> 0
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  r.g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2831853 * r())
  r.dir = () => { const z = r() * 2 - 1, t = r() * 6.2831853, s = Math.sqrt(1 - z * z); return new THREE.Vector3(s * Math.cos(t), s * Math.sin(t), z) }
  return r
}
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const em = (a, b, x) => { x = kep((x - a) / (b - a)); return x * x * (3 - 2 * x) }
export const tron = (a, b, k) => a + (b - a) * k

// Nền toàn khung: frag có sẵn vRay (tia thế giới, chưa chuẩn hóa), cameraPosition, uT, uS (nhiễu theo mẫu con)
export function nenKhung(frag, u = {}, them = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uS: { value: 0 }, ...u }, depthTest: false, depthWrite: false, ...them,
    vertexShader: `varying vec3 vRay;varying vec2 vP;void main(){vP=position.xy;vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vRay=transpose(mat3(viewMatrix))*(v.xyz/v.w);gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: '#define LA_FRAG\n' + GL + `varying vec3 vRay;varying vec2 vP;uniform float uT,uS;\nfloat jit(){return fract(h12(gl_FragCoord.xy)+uS*.618034);}\n` + frag,
  })
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)
  q.frustumCulled = false; q.renderOrder = -10
  return q
}

// Vật liệu lưới: vert sửa vec3 p (vật) và n; frag trả gl_FragColor, có vW vN vO vC vZ
export function vatLieu(vert, frag, u = {}, them = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, ...u }, ...them,
    vertexShader: GL + `varying vec3 vW,vN,vO,vC;varying float vZ,vId;uniform float uT;\n` + (them.dauV || '') + `
void main(){vec3 p=position,n=normal;vO=p;vC=vec3(1.);mat4 M=modelMatrix;vId=0.;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;vId=float(gl_InstanceID);
#endif
#ifdef USE_INSTANCING_COLOR
 vC=instanceColor;
#endif
${vert}
 vec4 w=M*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(M)*n);vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: '#define LA_FRAG\n' + GL + `varying vec3 vW,vN,vO,vC;varying float vZ,vId;uniform float uT;\n` + (them.dauF || '') + `
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;float fr=pow(1.-sat(dot(N,V)),3.);\n` + frag + `}`,
  })
}

// Điểm sáng cộng: thuộc tính aM (màu), aK (cỡ)
export function diemSang(pos, mau, co, { px = 1, vert = '', dau = '', u = {}, min = 1.1, max = 60 } = {}) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(mau), 3))
  g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(co), 1))
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPx: { value: px }, uH: { value: 1080 }, uA: { value: 1 }, ...u },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GL + `attribute vec3 aM;attribute float aK;uniform float uT,uPx,uH,uA;varying vec3 vM;${dau}
void main(){vec3 p=position;float A=1.;${vert}
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float s=aK*uPx*uH/max(1e-6,-mv.z);
 float s0=clamp(s,${min.toFixed(2)}*uH/1080.,${max.toFixed(1)}*uH/1080.);vM=aM*A*uA*min(1.,(s*s)/(s0*s0));gl_PointSize=s0*2.;}`,
    fragmentShader: `precision highp float;varying vec3 vM;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vM*exp(-r*4.)*(1.-r),1.);}`,
  })
  const o = new THREE.Points(g, m); o.frustumCulled = false
  return o
}
export { THREE }
