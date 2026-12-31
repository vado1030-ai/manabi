// Players: baked body, simulated cloth (vertex animation relative to the skeleton), per-frame occlusion, and the materials that dress them.
import * as THREE from './lib/three.module.min.js';
import { Rig, B, NB, REST } from './rig.js';

const col = c => new THREE.Color(c), PQ = 1 / 16000, UQ = 1 / 20000;
export const NOISE = `
float h31(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float e,float v){float w=fwidth(v)*.7+1e-5;return smoothstep(e-w,e+w,v);}
float ln(float d,float w){float f=fwidth(d)*.7+1e-5;return 1.-smoothstep(w-f,w+f,abs(d));}
`;
// bump from a height that is a function of the rest position, evaluated at the pixel's neighbours (no 2x2 blocks)
const BUMP = `
vec3 bump(vec3 N,float h0,float hx,float hy){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);vec3 g=sign(det)*((hx-h0)*r1+(hy-h0)*r2);vec3 n=abs(det)*N-g;return dot(n,n)>1e-22?normalize(n):N;}`;

// ---------- name, number and chest lettering ----------
export function decal(name, num, ink, edge, logo) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1536; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round';
  const put = (t, px, y, w, font, lw, arc) => { x.font = `900 ${px}px ${font}`; const W = x.measureText(t).width, s = Math.min(1, w / W); x.save(); x.translate(512, y); x.scale(s, 1); x.strokeStyle = edge; x.lineWidth = lw; if (!arc) { x.strokeText(t, 0, 0); x.fillStyle = ink; x.fillText(t, 0, 0); } else { const L = [...t]; for (const pass of [0, 1]) { let a = -W / 2; for (const ch of L) { const cw = x.measureText(ch).width, m = a + cw / 2; x.save(); x.translate(m, arc * (m * m) / (W * W) * 4 - arc); x.rotate(arc * 8 * m / (W * W)); x.fillStyle = ink; pass ? x.fillText(ch, 0, 0) : x.strokeText(ch, 0, 0); x.restore(); a += cw; } } } x.restore(); };
  put(name, 176, 232, 900, '"M PLUS 1p","Noto Sans JP",sans-serif', 26, 34); put(String(num), 790, 940, 860, '"Barlow Condensed","Arial Narrow",sans-serif', 54);
  put(logo, 330, 1390, 930, '"Dela Gothic One","Arial Black",sans-serif', 40, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- skinning, shared by every part ----------
const VS_PARS = `
attribute vec4 aJ,aW;attribute float aM;uniform mat4 uB[${NB}];uniform ivec2 uFr;uniform float uFm;uniform int uRows;uniform sampler2D tA;varying float vAO,vM;varying vec3 vR,vRN;
ivec2 tcx(int f){return ivec2(gl_VertexID&255,(gl_VertexID>>8)+f*uRows);}
#ifdef CLOTH
uniform sampler2D tN;
#endif
`;
const VS_NORMAL = `
#ifdef CLOTH
vec4 cA=texelFetch(tA,tcx(uFr.x),0),cB=texelFetch(tA,tcx(uFr.y),0);vec4 cD=mix(cA,cB,uFm);
vec3 objectNormal=normalize(mix(texelFetch(tN,tcx(uFr.x),0).xyz,texelFetch(tN,tcx(uFr.y),0).xyz,uFm)*255.-128.);
#else
vec3 objectNormal=normal;
#endif
mat4 sk=uB[int(aJ.x+.5)]*aW.x+uB[int(aJ.y+.5)]*aW.y+uB[int(aJ.z+.5)]*aW.z+uB[int(aJ.w+.5)]*aW.w;
vRN=normal;objectNormal=mat3(sk)*objectNormal;`;
const VS_POS = `
#ifdef CLOTH
vec3 transformed=(sk*vec4(position+cD.xyz,1.)).xyz;vAO=cD.w;
#else
vec3 transformed=(sk*vec4(position,1.)).xyz;vAO=mix(texelFetch(tA,tcx(uFr.x),0).r,texelFetch(tA,tcx(uFr.y),0).r,uFm);
#endif
vR=position;vM=aM;`;
const AO_FRAG = '{float o=clamp(vAO*1.04,0.,1.);float d=mix(.42,1.,smoothstep(.10,.85,o));reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*o;reflectedLight.directDiffuse*=d;reflectedLight.directSpecular*=d*d;}';
function patch(m, U, cloth, frag) {
  m.defines = { ...(m.defines || {}), ...(cloth ? { CLOTH: 1 } : {}) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VS_PARS).replace('#include <beginnormal_vertex>', VS_NORMAL).replace('#include <begin_vertex>', VS_POS);
    if (frag) frag(s);
  };
  m.customProgramCacheKey = () => (cloth ? 'c' : 'g') + (m.userData.key || ''); return m;
}
const depthMat = (U, cloth) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.defines = cloth ? { CLOTH: 1 } : {}; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VS_PARS).replace('#include <begin_vertex>', VS_NORMAL + VS_POS); }; m.customProgramCacheKey = () => 'd' + cloth; return m; };

// ---------- woven uniform ----------
function clothMaterial(U) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .82, sheen: .5, sheenRoughness: .55, sheenColor: col('#8b8c92'), envMapIntensity: .9, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  m.userData.key = 'cloth'; return patch(m, U, true, s => {
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAO,vM;varying vec3 vR,vRN;uniform vec3 uJ,uT,uA,uP;uniform float uPin,uHasD;uniform sampler2D uD;float gR,gK,gL;
${NOISE}${BUMP}
vec2 dUV(vec3 R,out float side){side=vRN.z<0.?1.:0.;return side>.5?vec2(.5-R.x/.30,(1.468-R.y)/.340*.6510):vec2(.5+R.x/.285,.6510+(1.385-R.y)/.118*.3490);}
vec4 lett(vec3 R){float sd;vec2 q=dUV(R,sd);if(q.x<0.||q.x>1.)return vec4(0.);if(sd>.5?(q.y<0.||q.y>.650):(q.y<.652||q.y>1.))return vec4(0.);return texture2D(uD,vec2(q.x,1.-q.y));}
float weave(vec3 R){vec2 q=(abs(vRN.x)>.7?R.zy:R.xy)*vec2(2100.,1800.);return sin(q.x)*sin(q.y);}
`).replace('#include <color_fragment>', `
 vec3 R=vR;float ax=abs(R.x);bool jer=vM<.5;vec3 c;gR=.84;gK=1.;gL=0.;
 float seam=0.;
 if(jer){c=uJ;
  float body=1.-smoothstep(.20,.215,ax);
  if(uPin>.5){float a=body>.5?atan(R.x,(R.z+.01)*1.2)*8.6:R.z*56.;float q=abs(fract(a)-.5);c=mix(c,uT,(1.-aa(.050,q))*.85);}
  float col1=R.y+.46*max(R.z,-.02);                                   // collar band
  float pk=step(0.,R.z)*step(R.y,1.52);
  c=mix(c,uT,ln(ax-.0185,.0036)*pk);seam=max(seam,ln(R.x-.0125,.0007)*pk);
  c*=1.-.30*ln(R.x-.0135,.0009)*pk;
  float by=fract((R.y-1.060)/.078);float bt=length(vec2(R.x,(by-.5)*.078))-.0052;if(pk>.5&&R.y<1.50){float b=1.-aa(0.,bt);c=mix(c,vec3(.80,.79,.75)*(.72+.28*smoothstep(-.0052,-.002,bt)),b);gR=mix(gR,.3,b);gL=max(gL,b*.6);c*=1.-.35*ln(bt-.0006,.0008);}
  c=mix(c,uT,ln(col1-1.5400,.0032)+ln(col1-1.5310,.0018));
  float cf=aa(.374,ax)*(1.-aa(.386,ax))+aa(.390,ax);c=mix(c,uT,cf);c=mix(c,uA,aa(.3775,ax)*(1.-aa(.3825,ax)));
  float rg=ax-(.196+.10*(1.437-R.y)*step(R.y,1.437));seam=max(seam,ln(rg,.0009));c*=1.-.16*ln(rg,.0011);
  if(uHasD>.5&&ax<.17){vec4 t=lett(R);if(t.a>.02){vec3 k=t.rgb;float th=sin((R.x+R.y)*2600.);k*=.93+.07*th*(1.-smoothstep(.0004,.0016,fwidth(R.x)));c=mix(c,k,t.a);gR=mix(gR,.62,t.a);gL=max(gL,t.a);}}
 }else{c=uP;
  float sd=ln(R.z+.004,.0085)*step(.09,ax)*smoothstep(.2,.55,abs(vRN.x));c=mix(c,uT,sd);
  seam=max(seam,ln(ax-.0008,.0008)*step(.93,R.y)*step(R.z,0.));c*=1.-.14*seam;
  float pkb=step(R.z,-.02)*(ln(R.y-.965-.10*(ax-.08),.0011)*step(.045,ax)*step(ax,.118));c*=1.-.40*pkb;
  float fly=step(0.,R.z)*ln(R.x+.021-.014*smoothstep(.955,.93,R.y),.0009)*step(.925,R.y);c*=1.-.22*fly;
 }
 // the field leaves its mark
 float dn=n3(R*vec3(13.,8.,13.))*.62+n3(R*41.)*.38;float dl=jer?.10*smoothstep(1.30,1.05,R.y):.95*smoothstep(1.02,.55,R.y)+.35*smoothstep(-.02,-.09,R.z);
 float dt=smoothstep(.56,.80,dn)*clamp(dl,0.,1.);c=mix(c,vec3(.255,.140,.075),dt*.42);c*=mix(vec3(1.),vec3(.965,.945,.915),smoothstep(.35,.75,n3(R*vec3(6.,4.,6.)+9.))*clamp(dl+.25,0.,1.));
 gK=1.-smoothstep(.0004,.0011,length(fwidth(R)));c*=1.+.07*weave(R)*gK;
 if(!gl_FrontFacing)c*=vec3(.50,.48,.46);
 diffuseColor.rgb*=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <normal_fragment_maps>', `
 {vec3 rx=dFdx(vR),ry=dFdy(vR);float nv=smoothstep(.08,.42,abs(dot(normal,normalize(vViewPosition))));float k=gK*nv;float h0=weave(vR)*.00009*k,hx=weave(vR+rx)*.00009*k,hy=weave(vR+ry)*.00009*k;
  if(vM<.5&&uHasD>.5&&abs(vR.x)<.17){h0+=lett(vR).a*.0011;hx+=lett(vR+rx).a*.0011;hy+=lett(vR+ry).a*.0011;}
  float f=(1.-smoothstep(.004,.02,length(rx)+length(ry)))*nv;h0+=n3(vR*vec3(95.,60.,95.))*.0011*f;hx+=n3((vR+rx)*vec3(95.,60.,95.))*.0011*f;hy+=n3((vR+ry)*vec3(95.,60.,95.))*.0011*f;
  normal=bump(normal,h0,hx,hy);}`).replace('#include <aomap_fragment>', AO_FRAG);
  });
}
// ---------- everything that is not cloth or skin: sleeves, gloves, socks, shoes, belt, guards ----------
function gearMaterial(U) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6, envMapIntensity: 1, side: THREE.DoubleSide }); m.userData.key = 'gear'; return patch(m, U, false, s => {
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAO,vM;varying vec3 vR,vRN;uniform vec3 uT,uA,uS,uG,uG2,uSh;float gR,gMt,gH;
${NOISE}${BUMP}
float hgt(vec3 R,float m){if(m<.5){float ax=abs(R.x);return ax>.706?n3(R*420.)*.00035+n3(R*vec3(150.,150.,90.))*.0012:sin(R.x*2900.)*.00010+n3(R*vec3(60.,90.,90.))*.0008;}
 if(m<1.5)return sin(atan(R.x-sign(R.x)*.1085,R.z+.02)*46.)*.00045+n3(R*vec3(60.,30.,60.))*.0006;if(m<2.5)return n3(R*380.)*.00022;if(m<3.5)return sin((R.x+R.z)*2200.)*.0003;if(m<7.5&&m>6.5)return n3(R*820.)*.0010;if(m<12.&&m>10.5)return n3(R*260.)*.0006+n3(R*70.)*.0012;return n3(R*500.)*.00018;}
`).replace('#include <color_fragment>', `
 vec3 R=vR;float ax=abs(R.x),m=floor(vM+.5);vec3 c=vec3(.5);gR=.6;gMt=0.;
 if(m==0.){ // compression sleeve, then batting glove
  c=uT*.82;gR=.58;c*=1.-.25*ln(R.y-1.437,.0009)*step(R.z,.0);
  if(ax>.706){float dz=R.z-.013,back=smoothstep(-.3,.3,vRN.y);c=mix(uG2,uG,back);float kn=ax-.836;c=mix(c,uG2,aa(.0,kn));c=mix(c,uG,ln(kn-.018,.006)*back);c=mix(c,uA,ln(kn+.010,.0022)*back);
   float fan=abs(fract((dz+.050)*40.)-.5);c*=1.-.30*ln(fan-.47,.03)*step(.775,ax)*step(ax,.834)*back;c=mix(c,uA,back*(1.-aa(.0,abs(dz+.55*(ax-.79))-.006))*step(.765,ax)*step(ax,.815));gR=.46;}
 }else if(m==1.){c=uT*.95;gR=.88;float rb=.5+.5*sin(atan(R.x-sign(R.x)*.1085,R.z+.02)*46.);c*=.86+.14*rb;float st=ln(R.y-.330,.0085);c=mix(c,uA,st);c=mix(c,uA,ln(R.y-.305,.0032)+ln(R.y-.355,.0032));}
 else if(m==2.){float ys=R.y-.030*pow(clamp((R.z-.115)/.09,0.,1.),2.);c=uSh;gR=.34;float up=aa(.0300,ys);vec3 sl=mix(vec3(.80),vec3(.10),1.-aa(.0165,ys));c=mix(sl,c,up);gR=mix(.55,gR,up);
   float dx=(ax-.1085)*sign(vRN.x*R.x);float pan=R.z*.75+R.y*1.15;float sw=ln(pan-.075,.0075)+ln(pan-.096,.0040);c=mix(c,uA,sw*up*step(.35,abs(vRN.x))*step(R.y,.098));c=mix(c,uT,up*aa(.118,R.y)*.0);c*=1.-.35*ln(R.z-.128-.25*(R.y-.05),.0009)*up;c*=1.-.35*ln(R.z+.048+.2*(R.y-.05),.0009)*up;
   float dst=smoothstep(.45,.80,n3(R*60.)*.6+n3(R*190.)*.4)*smoothstep(.085,.02,R.y);c=mix(c,vec3(.27,.155,.088),dst*.75);gR=mix(gR,.9,dst);}
 else if(m==3.){c=uA*.9;gR=.8;}else if(m==4.){c=vec3(.62,.62,.64);gMt=1.;gR=.34;}
 else if(m==5.){c=vec3(.018,.018,.021);gR=.30;c*=1.+.6*(ln(R.y-1.0155,.0006)+ln(R.y-1.0445,.0006));}else if(m==6.){c=vec3(.74,.72,.66);gMt=1.;gR=.22;}
 else if(m==7.){c=uA*.92;gR=.95;float q=ax-.677;c=mix(c,uT,ln(q,.0050));}else if(m==8.){c=uG2;gR=.5;c=mix(c,uA,ln(ax-.722,.0035)*step(0.,vRN.y));}
 else if(m==9.){c=mix(uT*.10,vec3(.014),.6);gR=.24;float gd=R.x*0.+(ax>.4?ax-.52:R.y-.27);c=mix(c,uT,ln(gd-.022,.0045)+ln(gd-.036,.0020));c=mix(c,uA*.9,ln(gd+.010,.0030));}else if(m==10.){c=vec3(.016);gR=.75;}
 else if(m==11.){c=vec3(.235,.088,.028);float wr=n3(R*46.);c*=.72+.5*wr;c=mix(c,vec3(.40,.19,.075),smoothstep(.5,.8,wr)*.35);gR=.42+.2*wr;}
 else if(m==12.){float gl=0.;c=ax<.706?uT*.82:uS*(.92+.16*n3(R*70.));gR=ax<.706?.58:.52;}
 diffuseColor.rgb*=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMt;').replace('#include <normal_fragment_maps>', `
 {vec3 rx=dFdx(vR),ry=dFdy(vR);float f=1.-smoothstep(.0012,.0060,length(rx)+length(ry));if(f>.01){float mm=floor(vM+.5);normal=bump(normal,hgt(vR,mm)*f,hgt(vR+rx,mm)*f,hgt(vR+ry,mm)*f);}}`).replace('#include <aomap_fragment>', AO_FRAG);
  });
}
// ---------- skin: light wraps and reddens where it scatters under the surface ----------
export const SSS = f => f.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'vec3 wr=vec3(.46,.17,.09);vec3 wi=clamp((dot(geometryNormal,directLight.direction)+wr)/((1.+wr)*(1.+wr)),0.,1.)*directLight.color;reflectedLight.directDiffuse+=wi*BRDF_Lambert(material.diffuseColor);'));
function skinMaterial(U, tex) {
  const m = new THREE.MeshPhysicalMaterial({ map: tex.col, roughness: .5, envMapIntensity: .9, specularIntensity: .75 }); m.userData.key = 'skin'; return patch(m, { ...U, tRN: { value: tex.nrm } }, false, s => {
    s.fragmentShader = SSS(s.fragmentShader).replace('#include <common>', `#include <common>\nvarying float vAO,vM;varying vec3 vR,vRN;uniform sampler2D tRN;uniform vec3 uT,uA;${NOISE}\nfloat gSh;`)
      .replace('#include <color_fragment>', `gSh=1.-aa(1.541+.25*max(0.,.05-vR.z)*.3,vR.y);{vec3 sc=uT*.82;sc=mix(sc,sc*.7,ln(vR.y-1.534,.0012));diffuseColor.rgb=mix(diffuseColor.rgb,sc,gSh);}`)
      .replace('#include <roughnessmap_fragment>', 'vec3 trn=texture2D(tRN,vMapUv).rgb;float roughnessFactor=mix(trn.b,.62,gSh);')
      .replace('#include <normal_fragment_maps>', `{vec2 du=dFdx(vMapUv),dv=dFdy(vMapUv);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 Tn=q1p*du.x+q0p*dv.x,Bn=q1p*du.y+q0p*dv.y;float dd=max(dot(Tn,Tn),dot(Bn,Bn));float sc=dd==0.?0.:inversesqrt(dd);vec2 nn=(trn.rg*2.-1.)*(1.-gSh)*.85;normal=normalize(normal+Tn*sc*nn.x*faceDirection+Bn*sc*nn.y*faceDirection);}`)
      .replace('#include <aomap_fragment>', AO_FRAG);
  });
}
function hatMaterial(U, o) {
  const m = new THREE.MeshPhysicalMaterial(o.helmet ? { roughness: .30, clearcoat: 1, clearcoatRoughness: .09, envMapIntensity: 1.1, side: THREE.DoubleSide } : { roughness: .86, sheen: .4, sheenColor: col('#8090a8'), sheenRoughness: .5, envMapIntensity: .8, side: THREE.DoubleSide });
  const u = { ...U, uH: { value: col(o.hat || o.team) }, uL: { value: o.logoT } }; m.userData.u = u; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM,aO;varying float vM,vAO;varying vec3 vR,vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vRN=normal;vM=aM;vAO=aO;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vM,vAO;varying vec3 vR,vRN;uniform vec3 uH,uA;uniform sampler2D uL;float gIn;${NOISE}${BUMP}`)
      .replace('#include <color_fragment>', `gIn=step(.5,vM);vec3 c=mix(uH,vec3(.022),gIn);{vec2 q=vec2(.5+vR.x/.064,(vR.y-1.748)/.056);if(vRN.z>.25&&gIn<.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(uL,q);c=mix(c,t.rgb,t.a);}}
${o.helmet ? 'c*=.90+.12*n3(vR*30.);float sm=smoothstep(.62,.85,n3(vR*vec3(24.,30.,24.)))*.35;c=mix(c,vec3(.03,.02,.015),sm*.4*(1.-gIn));' : 'c*=1.-.28*ln(sin(atan(vR.x,vR.z-.046)*3.),.022)*step(1.728,vR.y)*(1.-gIn);c*=.94+.06*sin(vR.x*1900.)*sin(vR.y*1900.)*(1.-smoothstep(.0008,.002,fwidth(vR.x)));if(vR.z>.152&&vRN.y<-.2)c=vec3(.03,.045,.035);'}diffuseColor.rgb*=c;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(roughness,.95,gIn);`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-gIn;\n#endif').replace('#include <aomap_fragment>', AO_FRAG);
  }; m.customProgramCacheKey = () => 'hat' + !!o.helmet; return m;
}
export function logo(t, ink, edge) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '210px "Dela Gothic One","Arial Black",sans-serif'; x.lineWidth = 30; x.strokeStyle = edge; x.fillStyle = ink; x.strokeText(t, 128, 142); x.fillText(t, 128, 142); const k = new THREE.CanvasTexture(c); k.colorSpace = THREE.SRGBColorSpace; k.anisotropy = 8; return k; }

// ---------- geometry from the baked data ----------
const GEO = new Map();
function geometry(D, k) {
  const id = D.meta.id + k; if (GEO.has(id)) return GEO.get(id); const g = new THREE.BufferGeometry(), p = D[k + '.p'], f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] * PQ;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3)); if (D[k + '.n']) g.setAttribute('normal', new THREE.BufferAttribute(D[k + '.n'], 3, true)); const ix = D[k + '.f']; g.setIndex(new THREE.BufferAttribute(ix instanceof Int32Array ? new Uint32Array(ix) : ix, 1));
  if (D[k + '.j']) { g.setAttribute('aJ', new THREE.BufferAttribute(D[k + '.j'], 4)); g.setAttribute('aW', new THREE.BufferAttribute(D[k + '.w'], 4, true)); }
  if (D[k + '.m']) g.setAttribute('aM', new THREE.BufferAttribute(D[k + '.m'], 1)); if (D[k + '.u']) { const u = D[k + '.u'], q = new Float32Array(u.length); for (let i = 0; i < u.length; i++) q[i] = u[i] * UQ; g.setAttribute('uv', new THREE.BufferAttribute(q, 2)); }
  if (k === 'k') g.setAttribute('aO', new THREE.BufferAttribute(D['k.a'], 1, true)); GEO.set(id, g); return g;
}
function tex(data, w, h, format, type) { const t = new THREE.DataTexture(data, w, h, format, type); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
function bakeTextures(D) {
  if (D.tex) return D.tex; const F = D.meta.times.length, W = 256, o = {};
  { const n = D['c.p'].length / 3, r = Math.ceil(n / W), a = new Uint16Array(W * r * F * 4), b = new Uint8Array(W * r * F * 4), d = D['c.d'], dn = D['c.dn'], ao = D['c.a'], hf = THREE.DataUtils.toHalfFloat; for (let f = 0; f < F; f++) for (let v = 0; v < n; v++) { const i = (f * r * W + v) * 4, j = f * n + v; for (let c = 0; c < 3; c++) { a[i + c] = hf(d[j * 3 + c] * 2.5e-4); b[i + c] = dn[j * 3 + c] + 128; } a[i + 3] = hf(ao[j] / 252); b[i + 3] = 255; } o.cA = tex(a, W, r * F, THREE.RGBAFormat, THREE.HalfFloatType); o.cN = tex(b, W, r * F, THREE.RGBAFormat, THREE.UnsignedByteType); o.cR = r; }
  for (const k of ['g', 'h']) { const n = D[k + '.p'].length / 3, r = Math.ceil(n / W), a = new Uint8Array(W * r * F), s = D[k + '.a']; for (let f = 0; f < F; f++) for (let v = 0; v < n; v++) a[f * r * W + v] = s[f * n + v]; o[k + 'A'] = tex(a, W, r * F, THREE.RedFormat, THREE.UnsignedByteType); o[k + 'R'] = r; }
  for (const k of ['c.d', 'c.dn', 'c.a', 'g.a', 'h.a']) delete D[k]; return D.tex = o;
}

export class Player {
  constructor(D, skin, o) {
    const g = this.group = new THREE.Group(), T = bakeTextures(D); this.times = D.meta.times; this.rig = new Rig(); this.M = new Float32Array(NB * 16); this.fr = { value: new THREE.Vector2(0, 0) }; this.fm = { value: 0 }; this.o = o;
    const base = { uB: { value: this.M }, uFr: this.fr, uFm: this.fm, uT: { value: col(o.team) }, uA: { value: col(o.accent) } };
    const cU = { ...base, tA: { value: T.cA }, tN: { value: T.cN }, uRows: { value: T.cR }, uJ: { value: col(o.jersey) }, uP: { value: col(o.pants) }, uPin: { value: o.pin ? 1 : 0 }, uD: { value: o.decal || null }, uHasD: { value: o.decal ? 1 : 0 } };
    const gU = { ...base, tA: { value: T.gA }, uRows: { value: T.gR }, uS: { value: col(o.skin || '#b98263') }, uG: { value: col(o.glove || '#f2f0ea') }, uG2: { value: col(o.glove2 || '#15161a') }, uSh: { value: col(o.shoe || '#111216') } }, hU = { ...base, tA: { value: T.hA }, uRows: { value: T.hR } };
    this.mats = []; const add = (k, m, cloth, U) => { const me = new THREE.Mesh(geometry(D, k), m); me.frustumCulled = false; me.castShadow = me.receiveShadow = true; me.customDepthMaterial = depthMat(U, cloth); g.add(me); this.mats.push(m, me.customDepthMaterial); return me; };
    this.cloth = add('c', clothMaterial(cU), true, cU); this.gear = add('g', gearMaterial(gU), false, gU); this.head = add('h', skinMaterial(hU, skin), false, hU);
    const R = REST[B.head], hd = this.headG = new THREE.Group(); hd.matrixAutoUpdate = false; g.add(hd);
    const hat = this.hat = new THREE.Mesh(geometry(D, 'k'), hatMaterial(base, { ...o, logoT: logo(o.mark || 'K', o.markInk || '#ffffff', o.markEdge || 'rgba(0,0,0,0)') })); hat.castShadow = hat.receiveShadow = true; hd.add(hat); this.mats.push(hat.material);
    const e = D.meta.eye, er = D.meta.er * .92, eg = new THREE.SphereGeometry(er, 28, 20), em = new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .7, clearcoatRoughness: .14, envMapIntensity: .55 }); this.gaze = { value: new THREE.Vector3(0, 0, 1) };
    em.onBeforeCompile = s => { s.uniforms.uGz = this.gaze; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vE;uniform vec3 uGz;${NOISE}`).replace('#include <color_fragment>', 'float an=acos(clamp(dot(normalize(vE),normalize(uGz)),-1.,1.));vec3 c=vec3(.44,.395,.37)-vec3(.0,.09,.09)*smoothstep(.55,1.2,an);float ir=1.-smoothstep(.425,.455,an);vec3 ic=mix(vec3(.105,.045,.016),vec3(.030,.013,.006),smoothstep(.20,.44,an))*(.7+.7*n3(vec3(atan(vE.y,vE.x)*9.,an*4.,1.)));c=mix(c,ic,ir);c=mix(c,vec3(.004),1.-smoothstep(.155,.175,an));c*=mix(.22,1.,smoothstep(.52,.05,vE.y));diffuseColor.rgb*=c;').replace('#include <aomap_fragment>', 'reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.05));clearcoatSpecularDirect=min(clearcoatSpecularDirect*.25,vec3(.55));reflectedLight.directDiffuse*=.62;'); };
    this.eyes = [1, -1].map(k => { const m = new THREE.Mesh(eg, em); m.position.set(e[0] * k, e[1], e[2]); m.receiveShadow = true; hd.add(m); return m; });
    const lm = new THREE.MeshBasicMaterial({ color: 0x050302, side: THREE.DoubleSide, alphaTest: .5 }); lm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying float vy;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvL=uv;vy=position.y-${e[1].toFixed(4)};`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying float vy;').replace('#include <color_fragment>', 'float st=abs(fract(vL.x*70.)-.5);diffuseColor.a=vy>-.001?step(st,.30):0.;'); };
    hd.add(this.lash = new THREE.Mesh(geometry(D, 'l'), lm)); g.userData.player = this;
  }
  recolor(o) { }
  // P: pose; t: time on the baked cloth clip; back: 0..1 returns the cloth from the last frame to the first
  pose(P, t = 0, back = -1, ball = false) {
    this.rig.solve(P, ball).matrices(this.M); const h = this.headG, i = B.head * 16; h.matrix.fromArray(this.M, i); h.matrixWorldNeedsUpdate = true;
    const T = this.times, n = T.length; if (back >= 0) { this.fr.value.set(n - 1, 0); this.fm.value = back; } else { let k = 0; while (k < n - 2 && T[k + 1] <= t) k++; this.fr.value.set(k, k + 1); this.fm.value = Math.min(1, Math.max(0, (t - T[k]) / (T[k + 1] - T[k]))); }
    for (const m of this.mats) m.uniformsNeedUpdate = true;
  }
  ballAt(out) { return this.group.localToWorld(this.rig.ballAt(out)); }
  dispose() { for (const m of this.mats) m.dispose(); this.o.decal && this.o.decal.dispose(); }
}

// ---------- bat and ball ----------
export function makeBat(o) {
  const pts = [[0, 0], [.019, .0005], [.0248, .005], [.0252, .012], [.0215, .020], [.0150, .032], [.0126, .055], [.0122, .14], [.0128, .24], [.0150, .34], [.0200, .44], [.0265, .54], [.0312, .63], [.0330, .72], [.0330, .79], [.0318, .822], [.0270, .840], [.0180, .846], [.0120, .8445], [0, .8425]].map(p => new THREE.Vector2(...p));
  const L = .846, N = 90, prof = []; for (let i = 0; i <= N; i++) { let y = L * i / N; if (i === N) { prof.push(new THREE.Vector2(0, .8425)); break; } let k = 0; while (k < pts.length - 2 && pts[k + 1].y < y) k++; const a = pts[k], b = pts[k + 1], u = b.y > a.y ? Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))) : 1, s = u * u * (3 - 2 * u) * .5 + u * .5; prof.push(new THREE.Vector2(Math.max(i ? .0005 : 0, a.x + (b.x - a.x) * s), y)); }
  const m = new THREE.MeshPhysicalMaterial({ roughness: o.metal ? .20 : .34, metalness: o.metal || 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.2, emissive: col(o.glow || '#000'), emissiveIntensity: o.glow ? .45 : 0 });
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 104px "Barlow Condensed","Arial Narrow",sans-serif'; x.fillText('KUKU PRO 99', 512, 108); x.fillRect(150, 172, 724, 8); x.font = '700 44px "Barlow Condensed","Arial Narrow",sans-serif'; x.fillText('GENUINE  MAPLE  ·  33.5 in', 512, 214); x.beginPath(); x.ellipse(512, 128, 440, 122, 0, 0, 7); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke(); const lt = new THREE.CanvasTexture(c); lt.anisotropy = 8;
  const U = { c1: { value: col(o.c1) }, c2: { value: col(o.c2) }, c3: { value: col(o.c3) }, uL: { value: lt }, uMt: { value: o.metal ? 1 : 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;uniform vec3 c1,c2,c3;uniform sampler2D uL;uniform float uMt;float gr;${NOISE}`).replace('#include <color_fragment>', `
 float an=atan(vP.x,vP.z);vec3 c=c1;float ringc=vP.x*.8+vP.z*.6+.012*n3(vec3(vP.x*20.,vP.y*2.2,vP.z*20.));float gn=.5+.5*sin(ringc*620.+n3(vec3(vP.x*60.,vP.y*5.,vP.z*60.))*5.);float fib=n3(vec3(vP.x*900.,vP.y*14.,vP.z*900.));
 if(uMt<.5)c*=mix(.62,1.12,gn*.55+fib*.45);else c*=.96+.08*n3(vec3(vP.x*30.,vP.y*400.,vP.z*30.));
 c=mix(c2*(uMt<.5?mix(.7,1.1,gn*.5+fib*.5):1.),c,smoothstep(.398,.400,vP.y));gr=1.;
 c=mix(c,c3,(1.-smoothstep(.0014,.0018,abs(vP.y-.402)))+(1.-smoothstep(.0006,.0009,abs(vP.y-.409))));
 vec2 q=vec2((vP.y-.44)/.235,.5+an*.031/.0588);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=mix(c,c3,texture2D(uL,q).a*.92);
 if(vP.y>.022&&vP.y<.262){float w=fract(vP.y*38.+an/6.2831);float gp=smoothstep(0.,.08,w)*smoothstep(1.,.92,w);c=vec3(.028)*(.55+.45*gp)*(.8+.4*n3(vP*700.));gr=3.;}
 float tar=smoothstep(.40,.27,vP.y)*step(.262,vP.y)*smoothstep(.35,.7,n3(vP*vec3(60.,25.,60.)));if(uMt<.5)c=mix(c,vec3(.03,.018,.010),tar*.7);
 diffuseColor.rgb*=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=min(1.,roughness*gr);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif(gr>2.){material.clearcoat=0.;}'); }; m.customProgramCacheKey = () => 'bat';
  const lg = new THREE.LatheGeometry(prof, 40), nn = lg.attributes.normal; for (let i = 0; i < nn.count; i++) if (Math.hypot(nn.getX(i), nn.getY(i), nn.getZ(i)) < .05) nn.setXYZ(i, 0, lg.attributes.position.getY(i) > .4 ? 1 : -1, 0); const b = new THREE.Mesh(lg, m); b.castShadow = b.receiveShadow = true; return b;
}
export function makeBall() {
  // the real seam: 108 double stitches along a curve on the sphere, evaluated in the shader
  const S = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = Math.cos(a) * .82 + .18 * Math.cos(3 * a) * 1.55, y = Math.sin(a) * .82 - .18 * Math.sin(3 * a) * 1.55, z = 1.02 * Math.sin(2 * a), l = Math.hypot(x, y, z); S.push(new THREE.Vector3(x / l, y / l, z / l)); }
  const m = new THREE.MeshPhysicalMaterial({ roughness: .46, envMapIntensity: 1 }); m.onBeforeCompile = s => { s.uniforms.uSm = { value: S }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=normalize(position);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;uniform vec3 uSm[48];${NOISE}`).replace('#include <color_fragment>', `
 float bd=9.,al=0.,sd=0.;for(int i=0;i<48;i++){vec3 a=uSm[i],b=uSm[i==47?0:i+1];vec3 ab=b-a;float t=clamp(dot(vP-a,ab)/dot(ab,ab),0.,1.);vec3 q=vP-a-ab*t;float d=length(q);if(d<bd){bd=d;al=(float(i)+t);sd=sign(dot(q,cross(ab,a)));}}
 vec3 c=vec3(.80,.78,.73)*(.94+.08*n3(vP*24.));c=mix(c,vec3(.42,.27,.17),smoothstep(.58,.85,n3(vP*6.+3.))*.35);float w=fwidth(bd)*.8+.004;c*=1.-.45*(1.-smoothstep(.010,.010+w,bd));
 float st=fract(al*2.25+bd*2.6);float s1=smoothstep(.150,.150-w,bd)*smoothstep(.022,.022+w,bd)*(1.-smoothstep(.17,.17+w*7.,abs(st-.5)));c=mix(c,vec3(.52,.012,.022),s1);diffuseColor.rgb*=c;`); };
  const b = new THREE.Mesh(new THREE.SphereGeometry(.037, 40, 28), m); b.castShadow = true; return b;
}
