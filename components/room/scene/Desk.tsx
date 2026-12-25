"use client";
import { liveLinks, profile } from "@/content/profile";
import { useMemo } from "react";
import { BRASS, font, INK, JADE, rr, useDrawn, wrap } from "../lib/draw";
import { useRoom } from "../store";
import { Hot, Rod, Soft, Turned } from "./parts";

const WALNUT = "#86593a", DARK = "#23272e";
const MUG: [number, number][] = [[0, 0], [0.036, 0], [0.04, 0.01], [0.04, 0.09], [0.035, 0.09], [0.035, 0.015], [0, 0.015]];
export const Mug = ({ position, color = "#f2f3f1" }: { position: [number, number, number]; color?: string }) => (
  <group position={position}>
    <Turned pts={MUG} color={color} rough={0.35} />
    <mesh position-y={0.078} rotation-x={-Math.PI / 2}><circleGeometry args={[0.035, 24]} /><meshStandardMaterial color="#4a2c19" roughness={0.3} /></mesh>
    <mesh position={[0.045, 0.045, 0]} castShadow><torusGeometry args={[0.022, 0.006, 8, 20]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
  </group>
);

const clockText = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60 + 0.001)).padStart(2, "0")}`;

function Monitor() {
  const hour = useRoom((s) => s.hour);
  const tex = useDrawn(1280, 720, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#0e2f3a");
    g.addColorStop(1, "#0b6b58");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.12;
    c.fillStyle = "#fff";
    [[1060, 150, 210], [1190, 560, 290], [830, 690, 160]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.globalAlpha = 1;
    c.fillStyle = "#fff";
    c.font = font(30, 500);
    c.fillText(profile.role, 84, 236);
    c.font = font(104, 700, true);
    c.fillText(profile.name, 78, 344);
    c.font = font(36, 400);
    c.fillStyle = "#d5ebe5";
    wrap(c, profile.headline, 84, 420, 700, 50);
    c.font = font(30, 600);
    c.textAlign = "right";
    c.fillText(clockText(hour), w - 50, 62);
  }, [hour]);
  return (
    <Hot label="About me" page="about" position={[0, 0.75, -0.14]}>
      <Soft size={[0.24, 0.012, 0.18]} r={0.005} color="#c9cdd0" metal={0.7} rough={0.35} position-y={0.008} />
      <Soft size={[0.05, 0.2, 0.02]} r={0.005} color="#c9cdd0" metal={0.7} rough={0.35} position={[0, 0.1, -0.03]} />
      <Soft size={[0.76, 0.445, 0.024]} r={0.011} color={DARK} rough={0.4} metal={0.3} position={[0, 0.39, 0]} />
      <mesh position={[0, 0.39, 0.0135]}><planeGeometry args={[0.735, 0.4134]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </Hot>
  );
}

function Phone() {
  const hour = useRoom((s) => s.hour);
  const tex = useDrawn(420, 860, (c, w, h) => {
    c.fillStyle = "#eef3f1";
    c.fillRect(0, 0, w, h);
    c.fillStyle = INK;
    c.font = font(30, 700);
    c.fillText(clockText(hour), 40, 62);
    c.font = font(62, 700, true);
    c.fillText("Say hello", 40, 190);
    c.font = font(27, 400);
    c.fillStyle = "#4b566b";
    wrap(c, "Coffee, a question, or a role to talk about.", 40, 238, 340, 36);
    liveLinks.slice(0, 4).forEach((l, i) => {
      rr(c, 28, 350 + i * 118, w - 56, 98, 26, "#fff");
      c.fillStyle = JADE;
      c.beginPath(); c.arc(82, 399 + i * 118, 30, 0, 7); c.fill();
      c.fillStyle = "#fff";
      c.font = font(30, 700);
      c.textAlign = "center";
      c.fillText(l.label[0], 82, 410 + i * 118);
      c.textAlign = "left";
      c.fillStyle = INK;
      c.font = font(31, 600);
      c.fillText(l.label, 130, 410 + i * 118);
    });
    rr(c, w / 2 - 65, h - 24, 130, 8, 4, INK);
  }, [hour]);
  return (
    <Hot label="Contact" page="contact" position={[-0.68, 0.75, 0.05]} rotation-y={0.28}>
      <Turned pts={useMemo(() => [[0, 0], [0.045, 0], [0.045, 0.01], [0, 0.012]], [])} color="#c9cdd0" metal={0.7} rough={0.35} position={[0, 0, -0.02]} />
      <Rod from={[0, 0.01, -0.035]} to={[0, 0.1, -0.025]} r={0.006} color="#c9cdd0" metal={0.8} />
      <group position={[0, 0.115, 0]} rotation-x={-0.22}>
        <Soft size={[0.078, 0.158, 0.009]} r={0.004} color={DARK} rough={0.3} metal={0.5} />
        <mesh position-z={0.0052}><planeGeometry args={[0.0735, 0.1505]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
    </Hot>
  );
}

function NamePlate() {
  const tex = useDrawn(900, 170, (c, w, h) => {
    c.fillStyle = "#cda55c";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2b1e10";
    c.textAlign = "center";
    c.font = font(70, 700, true);
    c.fillText(profile.name, w / 2, 84);
    c.font = font(34, 500);
    c.fillText(profile.role, w / 2, 134);
  });
  return (
    <group position={[0.02, 0.775, 0.32]}>
      <Soft size={[0.3, 0.064, 0.03]} r={0.004} color={WALNUT} rotation-x={-0.25} />
      <mesh position={[0, 0.004, 0.0165]} rotation-x={-0.25}><planeGeometry args={[0.285, 0.054]} /><meshStandardMaterial map={tex} metalness={0.35} roughness={0.4} /></mesh>
    </group>
  );
}

export function OfficeChair(props: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group {...props}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i}>
            <Rod from={[0, 0.1, 0]} to={[Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3]} r={0.016} color="#c9cdd0" metal={0.8} />
            <mesh position={[Math.cos(a) * 0.3, 0.03, Math.sin(a) * 0.3]} castShadow><sphereGeometry args={[0.03, 14, 10]} /><meshStandardMaterial color={DARK} /></mesh>
          </group>
        );
      })}
      <Rod from={[0, 0.08, 0]} to={[0, 0.44, 0]} r={0.025} color="#c9cdd0" metal={0.8} />
      <Soft size={[0.5, 0.08, 0.5]} r={0.038} color="#3b4350" rough={0.9} position={[0, 0.47, 0]} />
      <Soft size={[0.47, 0.6, 0.06]} r={0.03} color="#3b4350" rough={0.9} position={[0, 0.86, -0.27]} rotation-x={-0.12} />
      <Rod from={[0, 0.44, -0.2]} to={[0, 0.72, -0.3]} r={0.018} color="#c9cdd0" metal={0.8} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod from={[s * 0.27, 0.45, -0.05]} to={[s * 0.28, 0.66, -0.05]} r={0.012} color="#c9cdd0" metal={0.8} />
          <Soft size={[0.05, 0.025, 0.26]} r={0.012} color={DARK} position={[s * 0.28, 0.67, 0]} />
        </group>
      ))}
    </group>
  );
}

export function DeskLamp({ on, position }: { on: boolean; position: [number, number, number] }) {
  return (
    <group position={position}>
      <Soft size={[0.13, 0.014, 0.13]} r={0.006} color={BRASS} metal={0.8} rough={0.35} position-y={0.007} />
      <Rod from={[0, 0.01, 0]} to={[0.02, 0.42, 0]} r={0.007} color={BRASS} metal={0.85} />
      <Rod from={[0.02, 0.42, 0]} to={[-0.24, 0.49, 0.03]} r={0.007} color={BRASS} metal={0.85} />
      <Soft size={[0.24, 0.018, 0.05]} r={0.008} color={BRASS} metal={0.85} rough={0.35} position={[-0.33, 0.49, 0.04]} />
      <mesh position={[-0.33, 0.48, 0.04]}><boxGeometry args={[0.21, 0.004, 0.034]} /><meshBasicMaterial color={on ? "#ffe9c4" : "#dcd7cb"} toneMapped={false} /></mesh>
      {on && <pointLight position={[-0.33, 0.42, 0.06]} color="#ffd59a" intensity={0.9} distance={3} decay={2} />}
    </group>
  );
}

export default function Desk({ on }: { on: boolean }) {
  return (
    <group position={[1.15, 0, -1.35]}>
      <Soft size={[2.05, 0.04, 0.88]} r={0.012} color={WALNUT} rough={0.5} position-y={0.73} />
      <Soft size={[0.05, 0.71, 0.8]} r={0.01} color="#eceeed" position={[-0.95, 0.355, 0]} />
      <Soft size={[0.44, 0.68, 0.74]} r={0.012} color="#eceeed" position={[0.76, 0.36, 0]} />
      {[0.2, 0.42, 0.62].map((y) => <Soft key={y} size={[0.16, 0.012, 0.016]} r={0.004} color={BRASS} metal={0.85} rough={0.35} position={[0.76, y, 0.378]} />)}
      <Monitor />
      <Phone />
      <NamePlate />
      <Soft size={[0.42, 0.014, 0.13]} r={0.006} color="#e6e8e8" position={[0, 0.758, 0.15]} />
      <Soft size={[0.4, 0.006, 0.11]} r={0.002} color="#fbfbfb" position={[0, 0.766, 0.15]} />
      <Soft size={[0.06, 0.024, 0.1]} r={0.012} color="#fbfbfb" position={[0.32, 0.762, 0.16]} />
      <Mug position={[-0.45, 0.75, 0.2]} color={JADE} />
      <group position={[0.56, 0.75, 0.12]} rotation-y={-0.15}>
        <Soft size={[0.2, 0.028, 0.27]} r={0.004} color={INK} position-y={0.014} />
        <Soft size={[0.19, 0.024, 0.25]} r={0.004} color="#e5dccb" position={[0.005, 0.04, 0]} rotation-y={0.1} />
        <Soft size={[0.17, 0.02, 0.23]} r={0.004} color={JADE} position={[0, 0.062, 0]} rotation-y={-0.08} />
        <Rod from={[-0.03, 0.078, -0.07]} to={[0.04, 0.078, 0.06]} r={0.0045} color={BRASS} metal={0.8} />
      </group>
      <DeskLamp on={on} position={[0.9, 0.75, -0.2]} />
      <OfficeChair position={[0.55, 0, 1.0]} rotation={[0, 2.5, 0]} />
    </group>
  );
}
