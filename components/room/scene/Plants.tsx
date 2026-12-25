"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded } from "../lib/draw";
import { reduceMotion } from "../store";
import { Rod, Turned } from "./parts";

function leafGeometry(len: number, wid: number) {
  const g = new THREE.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = p.getY(i) + 0.5;
    const half = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.75) * wid * 0.5;
    p.setXYZ(i, u * half, Math.abs(u) * half * 0.35 - t * t * len * 0.28, t * len);
  }
  g.computeVertexNormals();
  return g;
}

type Props = { position: [number, number, number]; height?: number; stems?: number; leaves?: number; leaf?: [number, number]; pot?: string; potR?: number; seed?: number; color?: string };

/** a pot of upright stems with leaves all the way up */
export function Plant({ position, height = 1.5, stems = 3, leaves = 14, leaf = [0.3, 0.17], pot = "#e7e8e6", potR = 0.2, seed = 1, color = "#2f6f4a" }: Props) {
  const ref = useRef<THREE.InstancedMesh>(null), sway = useRef<THREE.Group>(null);
  const still = useMemo(reduceMotion, []);
  const geo = useMemo(() => leafGeometry(leaf[0], leaf[1]), [leaf]);
  const potH = potR * 1.7;
  const build = useMemo(() => {
    const r = seeded(seed), rods: { from: [number, number, number]; to: [number, number, number] }[] = [], ls: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    for (let s = 0; s < stems; s++) {
      const a = (s / stems) * Math.PI * 2 + r(), lean = 0.06 + r() * 0.16, hgt = height * (0.72 + r() * 0.28);
      const top: [number, number, number] = [Math.cos(a) * lean * height, potH + hgt, Math.sin(a) * lean * height];
      const base: [number, number, number] = [Math.cos(a) * potR * 0.3, potH * 0.85, Math.sin(a) * potR * 0.3];
      rods.push({ from: base, to: top });
      for (let i = 0; i < leaves; i++) {
        const t = 0.25 + (0.75 * (i + r() * 0.6)) / leaves, turn = i * 2.4 + r();
        const o = new THREE.Object3D();
        o.position.set(...(base.map((b, k) => b + (top[k] - b) * Math.min(t, 1)) as [number, number, number]));
        o.rotation.set(-0.25 - t * 0.7, turn, 0, "YXZ");
        o.scale.setScalar(0.7 + r() * 0.5);
        o.updateMatrix();
        ls.push({ m: o.matrix, c: new THREE.Color(color).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.09) });
      }
    }
    return { rods, ls };
  }, [seed, stems, leaves, height, potH, potR, color]);
  useLayoutEffect(() => {
    build.ls.forEach((l, i) => { ref.current!.setMatrixAt(i, l.m); ref.current!.setColorAt(i, l.c); });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [build]);
  useFrame(({ clock }) => {
    if (sway.current && !still) sway.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + seed) * 0.008;
  });
  const profile = useMemo<[number, number][]>(() => [[0, 0], [potR * 0.78, 0], [potR * 0.84, 0.02], [potR, potH], [potR * 0.92, potH], [potR * 0.88, potH * 0.88], [0, potH * 0.88]], [potR, potH]);
  return (
    <group position={position}>
      <Turned pts={profile} color={pot} rough={0.75} />
      <group ref={sway}>
        {build.rods.map((s, i) => <Rod key={i} {...s} r={Math.min(0.011, height * 0.012)} color="#6c5a3e" metal={0} rough={0.9} />)}
        <instancedMesh ref={ref} args={[geo, undefined, build.ls.length]} castShadow receiveShadow frustumCulled={false}>
          <meshStandardMaterial side={THREE.DoubleSide} roughness={0.5} />
        </instancedMesh>
      </group>
    </group>
  );
}
