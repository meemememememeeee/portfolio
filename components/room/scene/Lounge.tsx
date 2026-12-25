"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BRASS, JADE, seeded, useDrawn } from "../lib/draw";
import { useRoom } from "../store";
import { Mug } from "./Desk";
import { Hot, Rod, Soft, Turned } from "./parts";

const SHELL: [number, number][] = [[0.33, 0.16], [0.4, 0.16], [0.43, 0.3], [0.45, 0.62], [0.44, 0.7], [0.4, 0.73], [0.36, 0.7], [0.35, 0.6], [0.33, 0.3], [0.33, 0.16]];
const SEAT: [number, number][] = [[0, 0.18], [0.3, 0.18], [0.335, 0.22], [0.335, 0.36], [0.3, 0.41], [0, 0.425]];

/** a barrel armchair; it faces +z */
function Armchair({ position, turn, color }: { position: [number, number, number]; turn: number; color: string }) {
  return (
    <group position={position} rotation-y={turn}>
      <Turned pts={SHELL} color={color} rough={0.95} arc={Math.PI * 1.36} start={Math.PI * 0.32} />
      <Turned pts={SEAT} color={color} rough={0.95} />
      <Soft size={[0.36, 0.25, 0.1]} r={0.05} color="#e9e3d6" rough={0.95} position={[0, 0.54, -0.23]} rotation-x={-0.22} />
      {[0.8, 2.3, 3.9, 5.5].map((a) => <Rod key={a} from={[Math.cos(a) * 0.26, 0.18, Math.sin(a) * 0.26]} to={[Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32]} r={0.014} color={BRASS} metal={0.8} />)}
    </group>
  );
}

/** a glass jar of folded questions */
function Jar() {
  const notes = useMemo(() => {
    const r = seeded(19), cols = [JADE, "#f0c65a", "#fff", "#8fb8d6", "#f3a78f"];
    return Array.from({ length: 26 }, (_, i) => {
      const a = r() * 7, d = Math.sqrt(r()) * 0.05;
      return { p: [Math.cos(a) * d, 0.014 + (i / 26) * 0.11, Math.sin(a) * d] as [number, number, number], q: [r() * 3, r() * 3, r() * 3] as [number, number, number], c: cols[i % cols.length] };
    });
  }, []);
  const g = useRef<THREE.Group>(null), shake = useRef(0), last = useRef(-1);
  useFrame((_, dt) => {
    const q = useRoom.getState().question;
    if (q !== last.current) { last.current = q; if (q >= 0) shake.current = 1; }
    shake.current = Math.max(0, shake.current - dt * 1.8);
    if (g.current) g.current.rotation.z = Math.sin(shake.current * 28) * 0.1 * shake.current;
  });
  return (
    <Hot label="Take a question from the jar" page="culture" onPick={() => useRoom.getState().drawQuestion()} position={[0.02, 0.4, 0.02]}>
      <group ref={g}>
        {notes.map((n, i) => <mesh key={i} position={n.p} rotation={n.q}><boxGeometry args={[0.032, 0.032, 0.006]} /><meshStandardMaterial color={n.c} roughness={0.85} /></mesh>)}
        <mesh position-y={0.09}><cylinderGeometry args={[0.078, 0.078, 0.18, 32]} /><meshPhysicalMaterial color="#eaf6f4" transparent opacity={0.22} roughness={0.04} depthWrite={false} /></mesh>
        <mesh position-y={0.19} castShadow><cylinderGeometry args={[0.072, 0.072, 0.024, 32]} /><meshStandardMaterial color="#86593a" roughness={0.6} /></mesh>
      </group>
    </Hot>
  );
}

const TOP: [number, number][] = [[0, 0.37], [0.4, 0.37], [0.42, 0.385], [0.4, 0.4], [0, 0.4]];
const FOOT: [number, number][] = [[0, 0], [0.2, 0], [0.2, 0.012], [0.05, 0.03], [0.045, 0.37], [0, 0.37]];
const SHADE: [number, number][] = [[0.09, 0.24], [0.2, 0]];

export default function Lounge({ on }: { on: boolean }) {
  const rug = useDrawn(700, 700, (c, w) => {
    c.fillStyle = "#dfe0da";
    c.fillRect(0, 0, w, w);
    ["#dfe0da", "#d2d8d2", "#c3cfc8"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 4 - i * 92, 0, 7); c.fill(); });
    const r = seeded(5);
    c.globalAlpha = 0.09;
    for (let i = 0; i < 9000; i++) { c.fillStyle = r() > 0.5 ? "#fff" : "#4a5a52"; const a = r() * 7, d = Math.sqrt(r()) * 340; c.fillRect(350 + Math.cos(a) * d, 350 + Math.sin(a) * d, 3, 3); }
    c.globalAlpha = 1;
  });
  return (
    <group position={[-2.65, 0, -1.2]}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.008} receiveShadow><circleGeometry args={[1.55, 64]} /><meshStandardMaterial map={rug} roughness={1} /></mesh>
      <Hot label="Engagement & culture" page="culture">
        <Armchair position={[-0.88, 0, -0.1]} turn={1.3} color={JADE} />
        <Armchair position={[0.78, 0, -0.5]} turn={-0.95} color="#c8ccc8" />
        <Turned pts={TOP} color="#86593a" rough={0.45} />
        <Turned pts={FOOT} color={BRASS} metal={0.8} rough={0.35} />
      </Hot>
      <Jar />
      <Mug position={[-0.22, 0.4, 0.13]} />
      <Mug position={[0.2, 0.4, -0.17]} color="#14213a" />
      {/* floor lamp */}
      <group position={[-1.35, 0, -1.15]}>
        <mesh position-y={0.012} castShadow><cylinderGeometry args={[0.15, 0.15, 0.024, 32]} /><meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.35} /></mesh>
        <Rod from={[0, 0, 0]} to={[0, 1.55, 0]} r={0.01} color={BRASS} metal={0.85} />
        <mesh position-y={1.42}>
          <latheGeometry args={[SHADE.map(([x, y]) => new THREE.Vector2(x, y)), 40]} />
          <meshStandardMaterial color="#f1ebdd" emissive="#ffc98a" emissiveIntensity={on ? 0.9 : 0} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
        {on && <pointLight position={[0.05, 1.45, 0.05]} color="#ffc98a" intensity={2.6} distance={5.5} decay={1.8} />}
      </group>
    </group>
  );
}
