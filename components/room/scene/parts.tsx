"use client";
import type { ThreeElements, ThreeEvent } from "@react-three/fiber";
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { useRoom, type Page } from "../store";

type P3 = [number, number, number];

/** something to click: names itself under the pointer, and flies to its page or does its own thing */
export function Hot({ label, page, onPick, children, ...rest }: { label: string; page?: Page; onPick?: () => void; children: ReactNode } & Omit<ThreeElements["group"], "children">) {
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    useRoom.setState({ hover: label });
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    useRoom.setState({ hover: null });
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6 || !useRoom.getState().entered) return; // a drag, not a click
    if (page) useRoom.getState().go(page);
    onPick?.();
  };
  return <group {...rest} onPointerOver={over} onPointerOut={out} onClick={click}>{children}</group>;
}

/** a box with soft edges */
export function Soft({ size, r = 0.02, color = "#fff", rough = 0.7, metal = 0, ...rest }: { size: P3; r?: number; color?: string; rough?: number; metal?: number } & Omit<ThreeElements["mesh"], "children">) {
  const [w, h, d] = size;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), [w, h, d, r]);
  return (
    <mesh geometry={geo} castShadow receiveShadow {...rest}>
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
}

export function Rod({ from, to, r = 0.012, color = "#1c2027", metal = 0.6, rough = 0.4 }: { from: P3; to: P3; r?: number; color?: string; metal?: number; rough?: number }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
    return { pos: a.clone().add(b).multiplyScalar(0.5), len: d.length(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, len, 12]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

/** a turned shape from a profile of [radius, height] points */
export function Turned({ pts, color, rough = 0.6, metal = 0, arc = Math.PI * 2, start = 0, seg = 40, ...rest }: { pts: [number, number][]; color: string; rough?: number; metal?: number; arc?: number; start?: number; seg?: number } & Omit<ThreeElements["mesh"], "children">) {
  const geo = useMemo(() => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, start, arc), [pts, seg, start, arc]);
  return (
    <mesh geometry={geo} castShadow receiveShadow {...rest}>
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} side={THREE.DoubleSide} />
    </mesh>
  );
}
