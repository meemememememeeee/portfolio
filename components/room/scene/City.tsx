"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded } from "../lib/draw";
import type { Sky } from "../lib/sky";

const GROUND = -78;
const out = `
#include <tonemapping_fragment>
#include <colorspace_fragment>`;

const SKY_FRAG = `varying vec3 vP; uniform vec3 uTop,uLow,uSunC,uSun; uniform float uNight,uT;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 d=normalize(vP);float y=max(d.y,0.);vec3 c=mix(uLow,uTop,pow(smoothstep(0.,.75,y),.62));
float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,350.)*2.+pow(s,14.)*.16)*(1.-uNight*.7);
vec2 q=d.xz/(d.y+.22);float k=smoothstep(.5,.82,fbm(q*1.7+uT*.004))*smoothstep(.03,.25,y);
c=mix(c,mix(vec3(1.),uLow,.35)*(1.-uNight*.86),k*.72);gl_FragColor=vec4(c,1.);${out}}`;

const B_VERT = `varying vec3 vW,vN,vC;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vW=w.xyz;
vN=normalize(mat3(m)*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}`;
const B_FRAG = `varying vec3 vW,vN,vC;uniform vec3 uTop,uLow,uSun,uSunC,uAmb;uniform float uNight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 N=normalize(vN);float sun=max(dot(N,uSun),0.);vec3 light=uAmb*.62+uSunC*sun*.24;vec3 c=vC*light;
if(abs(N.y)<.5){float u=dot(vW.xz,vec2(-N.z,N.x));vec2 g=vec2(u/2.6,vW.y/3.4),f=fract(g),id=floor(g);
float fw=max(fwidth(g.x),fwidth(g.y));float e=min(fw,.4);
float m=smoothstep(.1-e*.5,.1+e*.5,f.x)*smoothstep(.1-e*.5,.1+e*.5,1.-f.x)*smoothstep(.2-e*.5,.2+e*.5,f.y)*smoothstep(.1-e*.5,.1+e*.5,1.-f.y);
m=mix(m,.56,smoothstep(.35,1.,fw));vec3 glass=mix(vC*light*.42,mix(uLow,uTop,.45)*.8,.5+.12*h(id));c=mix(c,glass,m);
float r=h(id+floor(vC.xy*91.));vec3 warm=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(.86,h(id+7.)));
c+=warm*m*mix(step(.56,r)*(.35+r*.9),.32,smoothstep(.5,1.3,fw))*uNight*.95;}
float d=distance(vW,cameraPosition);c=mix(c,uLow*mix(1.,.8,uNight),1.-exp(-d*.0023));gl_FragColor=vec4(c,1.);${out}}`;

const G_FRAG = `varying vec3 vW;uniform vec3 uTop,uLow,uAmb;uniform float uNight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float bend=-150.+38.*sin(vW.x*.013)+14.*sin(vW.x*.031);float river=smoothstep(23.,20.,abs(vW.z-bend));
vec2 g=abs(fract(vW.xz/26.)-.5);float road=smoothstep(.36,.4,max(g.x,g.y));
vec3 c=mix(vec3(.2,.32,.2),vec3(.42,.43,.45),road)*uAmb*.8;c+=vec3(1.,.66,.3)*road*uNight*.3;
c=mix(c,mix(uLow,uTop,.4)*.86,river);float d=distance(vW,cameraPosition);c=mix(c,uLow*mix(1.,.8,uNight),1.-exp(-d*.0023));gl_FragColor=vec4(c,1.);${out}}`;

type B = { x: number; z: number; w: number; d: number; h: number; y?: number; c: string };

function plan(): B[] {
  const r = seeded(81), list: B[] = [], tones = ["#c3ccd4", "#94a5b5", "#ddd3c2", "#7490a8", "#b5c2c6", "#ece6da", "#5f7a94", "#c9a98c"];
  for (let gx = -15; gx <= 12; gx++)
    for (let gz = -1; gz <= 14; gz++) {
      const x = gx * 26 + (r() - 0.5) * 5, z = -gz * 26 - 22 + (r() - 0.5) * 5;
      const bend = -150 + 38 * Math.sin(x * 0.013) + 14 * Math.sin(x * 0.031);
      const tall = r(), wide = r(), tone = tones[Math.floor(r() * tones.length)], skip = r();
      if (Math.abs(z - bend) < 33 || skip < 0.1 || (z > -24 && x > -34)) continue;
      const near = Math.hypot(x, z) < 70;
      const h = near ? 22 + tall * 34 : tall > 0.9 ? 85 + wide * 40 : 16 + tall * 52;
      list.push({ x, z, w: 11 + wide * 6, d: 11 + skip * 6, h, c: tone });
    }
  // two landmarks: a stepped bundle of towers across the river, and a tapering one with a sky deck
  const steps: [number, number, number][] = [[0, 0, 168], [8, 0, 142], [-8, 0, 132], [0, 8, 122], [0, -8, 150], [8, 8, 104], [-8, 8, 96], [8, -8, 112], [-8, -8, 90]];
  steps.forEach(([dx, dz, h]) => list.push({ x: 74 + dx, z: -232 + dz, w: 7.6, d: 7.6, h, c: "#a9bccb" }));
  for (let i = 0; i < 9; i++) list.push({ x: -52, z: -104, w: 17 - i * 1.05 - (i > 6 ? (i - 6) * 2 : 0), d: 14 - i * 0.8, h: 14, y: i * 14, c: "#93aec2" });
  list.push({ x: -47, z: -103, w: 10, d: 8, h: 1.4, y: 88, c: "#d8dee2" });
  return list;
}

export default function City({ sky }: { sky: Sky }) {
  const blocks = useMemo(plan, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const uniforms = useMemo(() => ({ uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uNight: { value: 0 }, uT: { value: 0 } }), []);
  const mats = useMemo(() => {
    const world = "varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
    const make = (vertexShader: string, fragmentShader: string, side: THREE.Side = THREE.FrontSide) => {
      const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, side });
      m.uniforms = uniforms; // shared, so the hour is set once
      return m;
    };
    return {
      sky: make("varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", SKY_FRAG, THREE.BackSide),
      city: make(B_VERT, B_FRAG),
      ground: make(world, G_FRAG),
    };
  }, [uniforms]);
  useLayoutEffect(() => {
    uniforms.uTop.value.copy(sky.top);
    uniforms.uLow.value.copy(sky.low);
    uniforms.uSunC.value.copy(sky.sun).multiplyScalar(sky.sunK);
    uniforms.uAmb.value.copy(sky.amb).multiplyScalar(sky.ambK);
    uniforms.uSun.value.copy(sky.dir);
    uniforms.uNight.value = sky.night;
  }, [sky, uniforms]);
  useLayoutEffect(() => {
    const m = inst.current!, o = new THREE.Object3D(), c = new THREE.Color();
    blocks.forEach((b, i) => {
      o.position.set(b.x, GROUND + (b.y ?? 0) + b.h / 2, b.z);
      o.scale.set(b.w, b.h, b.d);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [blocks]);
  useFrame((_, dt) => { uniforms.uT.value += Math.min(dt, 0.1); });
  return (
    <group>
      <mesh material={mats.sky} frustumCulled={false}><sphereGeometry args={[900, 48, 24]} /></mesh>
      <mesh material={mats.ground} rotation-x={-Math.PI / 2} position={[0, GROUND, -200]}><planeGeometry args={[1700, 1500]} /></mesh>
      <instancedMesh ref={inst} args={[undefined, undefined, blocks.length]} material={mats.city} frustumCulled={false}><boxGeometry /></instancedMesh>
    </group>
  );
}
