// The camera: soft floodlight shadows, depth of field, motion blur, lens glow, film response.
import * as THREE from './lib/three.module.min.js';

// ---------- contact-hardening shadows: sharp at the feet, soft far from the caster, as under real light towers ----------
{ const C = THREE.ShaderChunk;
  C.shadowmap_pars_fragment += `
#ifdef USE_SHADOWMAP
#ifndef PCSS_N
#define PCSS_N 14
#endif
// the four pixels of each 2x2 block share one 56-point disk and average through their derivatives: soft edges without grain
float qav(float v){vec2 q=mod(floor(gl_FragCoord.xy),2.)-.5;v-=dFdx(v)*q.x;v-=dFdy(v)*q.y;return v;}
float pcss(sampler2D m,vec2 size,float bias,float radius,vec4 sc){
 vec3 c=sc.xyz/sc.w;vec3 dx=dFdx(c),dy=dFdy(c);bool ins=c.x>.004&&c.x<.996&&c.y>.004&&c.y<.996&&c.z<=1.;
 float dt=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(dt)>1e-14?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/dt:vec2(0.);g=clamp(g,-1.6,1.6);
 vec2 fp=floor(gl_FragCoord.xy),pq=mod(fp,2.);float k=pq.x+pq.y*2.,a0=6.2831853*fract(52.9829189*fract(dot(floor(fp*.5),vec2(.06711056,.00583715))));float z=c.z+bias,n=0.,s=0.,v=1.;
 if(ins)for(int i=0;i<9;i++){float j=float(i)*4.+k,r=i==0?0.:j/36.,a=j*2.39996323+a0;vec2 o=vec2(cos(a),sin(a))*r*.0080;float d=unpackRGBAToDepth(texture2D(m,c.xy+o));if(d<z+clamp(dot(o,g),-.0026,.0012)-.00005){n+=1.;s+=d;}}
 n=qav(n);s=qav(s);
 if(ins&&n>.2){float w=clamp((z-s/n)*radius,.9/size.x,.0088);v=0.;for(int i=0;i<PCSS_N;i++){float j=float(i)*4.+k,r=sqrt((j+.5)/float(PCSS_N*4)),a=j*2.39996323+a0*1.7;vec2 o=vec2(cos(a),sin(a))*r*w;v+=step(z+clamp(dot(o,g),-.0012,.0010),unpackRGBAToDepth(texture2D(m,c.xy+o)));}v/=float(PCSS_N);}
 v=clamp(qav(v),0.,1.);vec2 e=min(c.xy,1.-c.xy);return ins?mix(1.,v,smoothstep(.004,.03,min(e.x,e.y))):1.;}
#endif`;
  C.lights_fragment_begin = C.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ]', 'pcss( directionalShadowMap[ i ]'); }

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (fs, un, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false, ...o });
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
const DEPTH = 'uniform sampler2D tD;uniform vec2 nf;float lin(vec2 p){float d=texture2D(tD,p).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';

export class Post {
  constructor(r) {
    this.r = r; this.type = THREE.HalfFloatType; this.cap = 4; this.noDepth = false; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    this.dof = { on: true, f: 6, k: 0 }; this.mb = 0; this.ball = new THREE.Vector3(9, 9, 0); this.pv = new THREE.Matrix4(); this.first = true; this.samples = 4; this.levels = 6; this.expo = 1; this.calm = false;
    this.pre = pass(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform vec3 fk;${DEPTH}
void main(){vec3 c=vec3(0.);float w=0.,cn=0.,cf=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*px;vec3 s=min(texture2D(tC,u+o).rgb,vec3(26.));if(any(isnan(s)))s=vec3(0.);float z=lin(u+o);float k=clamp((1./fk.x-1./z)*fk.y,-fk.z,fk.z);float l=1./(1.+dot(s,vec3(.2,.7,.1))*.12);c+=s*l;w+=l;cn=min(cn,k);cf+=k*.25;}gl_FragColor=vec4(c/w,cn<-.5?cn:cf);}`, { tC: null, tD: null, px: new THREE.Vector2(), nf: new THREE.Vector2(), fk: new THREE.Vector3() });
    this.gat = pass(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float mx;void main(){vec4 c0=texture2D(tC,u);float r0=abs(c0.a);vec3 s=c0.rgb;float w=1.,nr=0.;float a0=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=1;i<TAPS;i++){float t=sqrt(float(i)/float(TAPS)),a=float(i)*2.39996323+a0*.35;float d=t*mx;vec2 o=vec2(cos(a),sin(a))*d*px;vec4 c=texture2D(tC,u+o);float cs=c.a<0.?-c.a:min(c.a,max(r0*1.6,1.));float k=smoothstep(-.8,.8,cs-d)/(1.+cs*cs*.012);s+=c.rgb*k;w+=k;nr+=c.a<-.6?smoothstep(-.8,.8,-c.a-d):0.;}
 float m=max(smoothstep(.35,1.5,r0),clamp(nr/float(TAPS)*2.6,0.,1.));gl_FragColor=vec4(s/w,m);}`, { tC: null, px: new THREE.Vector2(), mx: 1 }, { defines: { TAPS: 34 } });
    this.dn = pass(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(tC,u+o*px).rgb;if(first>.5){if(any(isnan(c))||any(isinf(c)))c=vec3(0.);c=min(c,vec3(40.));}return c;}
vec3 k(vec3 a,vec3 b,vec3 c,vec3 d){if(first<.5)return (a+b+c+d)*.25;vec4 w=1./(1.+vec4(dot(a,vec3(.33)),dot(b,vec3(.33)),dot(c,vec3(.33)),dot(d,vec3(.33)))*.6);return (a*w.x+b*w.y+c*w.z+d*w.w)/dot(w,vec4(1.));}
void main(){vec3 a=s(vec2(-2,2)),b=s(vec2(0,2)),c=s(vec2(2,2)),d=s(vec2(-2,0)),e=s(vec2(0)),f=s(vec2(2,0)),g=s(vec2(-2,-2)),h=s(vec2(0,-2)),i=s(vec2(2,-2)),j=s(vec2(-1,1)),l=s(vec2(1,1)),m=s(vec2(-1,-1)),n=s(vec2(1,-1));vec3 o=k(j,l,m,n)*.5+(k(a,b,d,e)+k(b,c,e,f)+k(d,e,g,h)+k(e,f,h,i))*.125;if(first>.5){float q=max(o.r,max(o.g,o.b));o*=smoothstep(.55,1.9,q)*.92+.08;}gl_FragColor=vec4(o,1.);}`, { tC: null, px: new THREE.Vector2(), first: 0 });
    this.up = pass('varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float g;void main(){vec3 s=texture2D(tC,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=i<2?vec2(i==0?-1.:1.,0.):vec2(0.,i==2?-1.:1.);s+=texture2D(tC,u+o*px).rgb*2.;vec2 d=vec2((i==0||i==2)?-1.:1.,i<2?-1.:1.);s+=texture2D(tC,u+d*px).rgb;}gl_FragColor=vec4(s/16.*g,1.);}', { tC: null, px: new THREE.Vector2(), g: 1 }, { blending: THREE.AdditiveBlending, transparent: true });
    this.fin = pass(`varying vec2 u;uniform sampler2D tC,tF,tB;uniform vec2 px;uniform mat4 rp;uniform vec4 mb;uniform vec3 bl;uniform float ex,t,dofOn,gr,fade;${DEPTH}
vec3 at(vec2 p){vec3 c=texture2D(tC,p).rgb;if(any(isnan(c)))c=vec3(0.);if(dofOn>.5){vec4 f=texture2D(tF,p);c=mix(c,f.rgb,f.a);}return c;}
vec4 soft(vec2 p){vec2 q=px*1.5;return (texture2D(tF,p+q)+texture2D(tF,p-q)+texture2D(tF,p+vec2(q.x,-q.y))+texture2D(tF,p+vec2(-q.x,q.y)))*.25;}
// film-like response: AgX base curve with a little more punch
vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=A*v;v=clamp(log2(max(v,1e-10)),-12.47393,4.026069);v=(v+12.47393)/16.5;vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.34));l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.46;const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(B*v,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=u;vec3 c;vec2 vel=vec2(0.);
 if(mb.x>0.){float d=texture2D(tD,u).x;vec4 q=rp*vec4(u*2.-1.,d*2.-1.,1.);vel=(u-(q.xy/q.w*.5+.5))*mb.x;float L=length(vel);vel*=min(1.,mb.y/max(L,1e-6));vel*=smoothstep(bl.z,bl.z*2.2,length((u-bl.xy)*vec2(mb.z,1.)));}
 if(dot(vel,vel)>1e-7){float j=h(gl_FragCoord.xy+t)-.5;c=vec3(0.);for(int i=0;i<9;i++)c+=at(u+vel*((float(i)+j)/8.-.5));c/=9.;}
 else{c=texture2D(tC,u).rgb;if(any(isnan(c)))c=vec3(0.);float m=1.;if(dofOn>.5){vec4 f=soft(u);c=mix(c,f.rgb,f.a);m=1.-f.a;}vec3 b=(texture2D(tC,u+vec2(px.x,0.)).rgb+texture2D(tC,u-vec2(px.x,0.)).rgb+texture2D(tC,u+vec2(0.,px.y)).rgb+texture2D(tC,u-vec2(0.,px.y)).rgb)*.25;vec3 e=c-b;c+=clamp(e/(1.+abs(e)*2.),-.12,.12)*.34*m*min(vec3(1.),c*2.+.2);c=max(c,0.);}
 vec2 e=u-.5;vec3 g=vec3(texture2D(tB,u+e*.0035).r,texture2D(tB,u).g,texture2D(tB,u-e*.0035).b);c+=g*.105;
 float v=1.-dot(e*vec2(.92,.98),e*vec2(.92,.98))*.86;c*=v*v*ex;c=agx(c);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(.965,.995,1.05),(1.-l)*.75);c=mix(c,c*vec3(1.022,1.004,.972),l*.8);c=mix(vec3(l),c,1.05);
 float n=h(gl_FragCoord.xy+fract(t)*617.)+h(gl_FragCoord.xy*1.7+fract(t*1.3)*311.)-1.;c+=n*gr*(.35+.65*sqrt(max(l,0.))*(1.-l));c*=fade;c+=(h(gl_FragCoord.xy*2.3)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { tC: null, tF: null, tB: null, tD: null, px: new THREE.Vector2(), nf: new THREE.Vector2(), rp: new THREE.Matrix4(), mb: new THREE.Vector4(), bl: new THREE.Vector3(9, 9, .1), ex: 1, t: 0, dofOn: 0, gr: .030, fade: 1 });
  }
  size(w, h, dpr) {
    const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); const sm = Math.min(this.cap, this.samples), type = this.type; if (this.W === W && this.H === H && this.sm === sm && this.ty === type) return; this.W = W; this.H = H; this.sm = sm; this.ty = type; for (const k of ['main', 'a', 'b']) this[k] && this[k].dispose(); (this.B || []).forEach(b => b.dispose());
    this.main = rt(W, H, { type, samples: sm, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); this.a = rt(W / 2, H / 2); this.b = rt(W / 2, H / 2, { type }); this.B = []; let x = W / 2, y = H / 2; for (let i = 0; i < this.levels && Math.min(x, y) >= 4; i++) { this.B.push(rt(x, y, { type })); x /= 2; y /= 2; } this.first = true;
  }
  // does this device hand back a usable depth picture? sample the blur amounts across the last frame
  depthOk() { const w = this.a.width, h = this.a.height, b = new Uint16Array(w * 4); let lo = 1e9, hi = -1e9; for (const y of [.35, .5, .65]) { this.r.readRenderTargetPixels(this.a, 0, h * y | 0, w, 1, b); for (let i = 3; i < b.length; i += 16) { const v = THREE.DataUtils.fromHalfFloat(b[i]); if (!Number.isFinite(v)) return false; lo = Math.min(lo, v); hi = Math.max(hi, v); } } return hi - lo > .4; }
  draw(m, target, clear = true) { this.q.material = m; this.r.setRenderTarget(target); const a = this.r.autoClear; this.r.autoClear = clear; this.r.render(this.sc, this.cam); this.r.autoClear = a; }
  render(scene, cam, t) {
    const { r, W, H } = this; r.setRenderTarget(this.main); r.render(scene, cam); const D = this.main.depthTexture, C = this.main.texture, au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    const f = this.fin.uniforms, dof = this.dof.on && !this.noDepth && this.dof.k > 0; if (dof) { const p = this.pre.uniforms, k = this.dof.k * H * .5, mx = Math.min(this.dof.max * H * .5, 26); p.tC.value = C; p.tD.value = D; p.px.value.set(1 / W, 1 / H); p.nf.value.set(cam.near, cam.far); p.fk.value.set(this.dof.f, k, mx); this.draw(this.pre, this.a); const g = this.gat.uniforms; g.tC.value = this.a.texture; g.px.value.set(2 / W, 2 / H); g.mx.value = mx; this.draw(this.gat, this.b); }
    const d = this.dn.uniforms, B = this.B; let src = C, sw = W, sh = H; B.forEach((b, i) => { d.tC.value = src; d.px.value.set(1 / sw, 1 / sh); d.first.value = i ? 0 : 1; this.draw(this.dn, b); src = b.texture; sw = b.width; sh = b.height; }); const up = this.up.uniforms; for (let i = B.length - 1; i > 0; i--) { up.tC.value = B[i].texture; up.px.value.set(1 / B[i].width, 1 / B[i].height); up.g.value = .92; this.draw(this.up, B[i - 1], false); }
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); f.rp.value.copy(this.first ? vp : this.pv).multiply(vp.clone().invert()); this.pv.copy(vp); f.mb.value.set(this.first || this.noDepth ? 0 : this.mb, .055, W / H, 0); this.first = false; f.bl.value.copy(this.ball);
    f.tC.value = C; f.tF.value = this.b.texture; f.tB.value = B[0].texture; f.tD.value = D; f.nf.value.set(cam.near, cam.far); f.px.value.set(1 / W, 1 / H); f.dofOn.value = dof ? 1 : 0; f.t.value = this.calm ? 0 : t % 61; f.ex.value = this.expo; this.draw(this.fin, null); r.shadowMap.autoUpdate = au;
  }
}
