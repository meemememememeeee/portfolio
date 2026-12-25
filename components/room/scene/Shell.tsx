"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded, useDrawn } from "../lib/draw";
import { Hot, Rod, Soft } from "./parts";

/** the room: glass at the back (-z) and left (-x), a walnut wall on the right, a white one behind */
export const ROOM = { x0: -4.8, x1: 4.8, z0: -3.2, z1: 4, h: 3.1 };
const { x0, x1, z0, z1, h } = ROOM;
const W = x1 - x0, D = z1 - z0, CX = (x0 + x1) / 2, CZ = (z0 + z1) / 2;
const FRAME = "#2a2f37";

function Glazing({ len, n }: { len: number; n: number }) {
  const step = len / n;
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => <Soft key={i} size={[0.055, h, 0.1]} r={0.008} color={FRAME} rough={0.45} metal={0.4} position={[-len / 2 + i * step, h / 2, 0]} />)}
      <Soft size={[len, 0.09, 0.14]} r={0.01} color={FRAME} rough={0.45} metal={0.4} position={[0, 0.045, 0]} />
      <Soft size={[len, 0.12, 0.12]} r={0.01} color={FRAME} rough={0.45} metal={0.4} position={[0, h - 0.06, 0]} />
      <mesh position={[0, h / 2, -0.02]}>
        <planeGeometry args={[len, h]} />
        <meshPhysicalMaterial color="#dcebf0" transparent opacity={0.07} roughness={0.02} metalness={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Slats() {
  const ref = useRef<THREE.InstancedMesh>(null), n = Math.floor(D / 0.075);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), c = new THREE.Color(), r = seeded(7);
    for (let i = 0; i < n; i++) {
      o.position.set(x1 - 0.02, h / 2, z0 + 0.04 + i * 0.075);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set("#8a5e3f").offsetHSL(0, 0, (r() - 0.5) * 0.06));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [n]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} receiveShadow castShadow>
      <boxGeometry args={[0.04, h, 0.052]} />
      <meshStandardMaterial roughness={0.62} />
    </instancedMesh>
  );
}

function Print({ x, seed }: { x: number; seed: number }) {
  const tex = useDrawn(360, 500, (c, w, hh) => {
    c.fillStyle = "#f3f2ee";
    c.fillRect(0, 0, w, hh);
    const r = seeded(seed);
    ["#0b7a63", "#14213a", "#d9a441", "#9fc4d8"].forEach((col, i) => {
      c.fillStyle = col;
      c.globalAlpha = 0.92;
      c.beginPath();
      if ((i + seed) % 2) c.arc(90 + r() * 180, 110 + i * 88, 52 + r() * 46, 0, Math.PI * (1 + Math.round(r())));
      else c.roundRect(60 + r() * 90, 70 + i * 90, 110 + r() * 60, 74, 37);
      c.fill();
    });
    c.globalAlpha = 1;
  });
  return (
    <group position={[x, 1.65, z1 - 0.03]} rotation-y={Math.PI}>
      <Soft size={[0.66, 0.9, 0.035]} r={0.006} color="#7a5236" />
      <mesh position-z={0.02}><planeGeometry args={[0.6, 0.84]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
    </group>
  );
}

export default function Shell({ lightsOn, onLights }: { lightsOn: boolean; onLights: () => void }) {
  const floor = useDrawn(1024, 1024, (c, w) => {
    const r = seeded(3), n = 4, s = w / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = 206 + Math.round(r() * 8);
        c.fillStyle = `rgb(${v},${v},${v - 3})`;
        c.fillRect(i * s, j * s, s, s);
      }
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = ["#a9adb0", "#efefec", "#8d9499", "#c4b7a3"][Math.floor(r() * 4)];
      c.globalAlpha = 0.5;
      c.beginPath();
      c.ellipse(r() * w, r() * w, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.strokeStyle = "#b1b4b5";
    c.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, w); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke();
    }
  });
  useMemo(() => {
    floor.wrapS = floor.wrapT = THREE.RepeatWrapping;
    floor.repeat.set(W / 3.2, D / 3.2);
  }, [floor]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[CX, 0, CZ]} receiveShadow><planeGeometry args={[W, D]} /><meshStandardMaterial map={floor} roughness={0.42} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[CX, h, CZ]}><planeGeometry args={[W, D]} /><meshStandardMaterial color="#f4f5f4" emissive="#f4f5f4" emissiveIntensity={lightsOn ? 0.1 : 0.2} roughness={0.95} /></mesh>
      {/* a slab over the ceiling keeps the sun out from above */}
      <mesh position={[CX, h + 0.12, CZ]} castShadow><boxGeometry args={[W + 0.3, 0.2, D + 0.3]} /><meshStandardMaterial color="#cfd3d5" /></mesh>
      <mesh rotation-y={Math.PI} position={[CX, h / 2, z1]} receiveShadow><planeGeometry args={[W, h]} /><meshStandardMaterial color="#e9ebea" roughness={0.95} /></mesh>
      <mesh rotation-y={-Math.PI / 2} position={[x1, h / 2, CZ]} receiveShadow><planeGeometry args={[D, h]} /><meshStandardMaterial color="#3b2a1f" roughness={0.9} /></mesh>
      <Slats />
      <group position={[CX, 0, z0]}><Glazing len={W} n={6} /></group>
      <group position={[x0, 0, CZ]} rotation-y={Math.PI / 2}><Glazing len={D} n={5} /></group>
      <Soft size={[W, 0.1, 0.025]} r={0.005} color="#f6f7f6" position={[CX, 0.05, z1 - 0.012]} />

      {/* ceiling lights: two long lines */}
      <Hot label="Ceiling lights" onPick={onLights}>
        {[-1.7, 1.9].map((x) => (
          <group key={x} position={[x, h - 0.32, 0.3]}>
            <Soft size={[0.07, 0.05, 4.4]} r={0.01} color={FRAME} rough={0.4} metal={0.4} />
            <mesh position-y={-0.028}><boxGeometry args={[0.05, 0.008, 4.34]} /><meshBasicMaterial color={lightsOn ? "#fff1d8" : "#d3d6d6"} toneMapped={false} /></mesh>
            <Rod from={[0, 0, -1.8]} to={[0, 0.32, -1.8]} r={0.004} /><Rod from={[0, 0, 1.8]} to={[0, 0.32, 1.8]} r={0.004} />
          </group>
        ))}
      </Hot>

      {/* the door */}
      <group position={[1.35, 0, z1]} rotation-y={Math.PI}>
        <Soft size={[1.06, 2.34, 0.06]} r={0.01} color={FRAME} position={[0, 1.17, 0]} />
        <Soft size={[0.94, 2.26, 0.07]} r={0.01} color="#8a5e3f" rough={0.55} position={[0, 1.13, 0.01]} />
        <Rod from={[-0.36, 0.85, 0.09]} to={[-0.36, 1.35, 0.09]} r={0.012} color="#c4a062" metal={0.9} rough={0.3} />
      </group>
      <Print x={2.75} seed={12} />
      <Print x={3.65} seed={31} />
    </group>
  );
}
