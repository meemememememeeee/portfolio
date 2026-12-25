"use client";
import { jobs, clocks, type Job } from "@/content/profile";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BRASS, font, INK, JADE, PAPER, rr, useDrawn, wrap } from "../lib/draw";
import { useRoom } from "../store";
import { Mug } from "./Desk";
import { Hot, Rod, Soft, Turned } from "./parts";
import { ROOM } from "./Shell";

const TOP: [number, number][] = [[0, 0.715], [0.74, 0.715], [0.76, 0.73], [0.74, 0.75], [0, 0.75]];
const FOOT: [number, number][] = [[0, 0], [0.34, 0], [0.34, 0.015], [0.07, 0.05], [0.06, 0.715], [0, 0.715]];
const PAWN: [number, number][] = [[0, 0], [0.021, 0], [0.022, 0.006], [0.011, 0.036], [0.009, 0.044], [0.0155, 0.055], [0.0165, 0.064], [0.0135, 0.074], [0.006, 0.0795], [0, 0.08]];
const BACK: [number, number][] = [[0.225, 0.62], [0.245, 0.62], [0.255, 0.84], [0.235, 0.84], [0.225, 0.62]];

function Chair({ a }: { a: number }) {
  return (
    <group position={[Math.sin(a) * 0.98, 0, Math.cos(a) * 0.98]} rotation-y={a + Math.PI}>
      <Soft size={[0.44, 0.06, 0.43]} r={0.028} color="#dfe2e1" rough={0.95} position-y={0.45} />
      <Turned pts={BACK} color="#dfe2e1" rough={0.95} arc={Math.PI * 0.95} start={Math.PI * 0.525} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <Rod key={`${x}${z}`} from={[x * 0.17, 0.43, z * 0.16]} to={[x * 0.2, 0, z * 0.2]} r={0.012} color="#86593a" metal={0} rough={0.6} />)}
      {[-1, 1].map((x) => <Rod key={x} from={[x * 0.17, 0.44, -0.14]} to={[x * 0.17, 0.68, -0.165]} r={0.011} color="#86593a" metal={0} rough={0.6} />)}
    </group>
  );
}

/** the org plan: circles joined by lines, with wooden people standing on them */
const SPOTS: [number, number, string][] = [[0, -0.2, BRASS], [-0.22, -0.03, JADE], [0, -0.03, JADE], [0.22, -0.03, JADE], [-0.29, 0.17, INK], [-0.16, 0.17, "#e8dcc6"], [-0.04, 0.17, INK], [0.07, 0.17, "#e8dcc6"], [0.29, 0.17, INK]];
const LINKS = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8]];

export default function Meeting() {
  const paper = useDrawn(1000, 700, (c, w, h) => {
    c.fillStyle = PAPER;
    c.fillRect(0, 0, w, h);
    const px = (x: number) => w / 2 + x * 1250, py = (z: number) => h / 2 + 30 + z * 1250;
    c.strokeStyle = "#9aa6b5";
    c.lineWidth = 5;
    LINKS.forEach(([a, b]) => { c.beginPath(); c.moveTo(px(SPOTS[a][0]), py(SPOTS[a][1])); c.lineTo(px(SPOTS[b][0]), py(SPOTS[b][1])); c.stroke(); });
    [...SPOTS, [0.18, 0.17, ""] as const].forEach(([x, z, col]) => {
      c.beginPath();
      c.arc(px(x), py(z), 44, 0, 7);
      c.fillStyle = col ? "#e3ebe8" : PAPER;
      c.fill();
      c.setLineDash(col ? [] : [10, 9]);
      c.stroke();
      c.setLineDash([]);
    });
    c.fillStyle = INK;
    c.font = font(42, 700, true);
    c.fillText("Who do we", 40, 70);
    c.fillText("need next?", 40, 120);
  });
  return (
    <group position={[3.0, 0, 1.75]}>
      <Hot label="Business partnering" page="partnering">
        <Turned pts={TOP} color="#86593a" rough={0.45} seg={64} />
        <Turned pts={FOOT} color="#2a2f37" metal={0.4} rough={0.45} />
        {[Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.75].map((a) => <Chair key={a} a={a} />)}
        <group position-y={0.752} rotation-y={Math.PI * 1.25}>
          <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[0.8, 0.56]} /><meshStandardMaterial map={paper} roughness={0.9} /></mesh>
          {SPOTS.map(([x, z, c], i) => <Turned key={i} pts={PAWN} color={c} rough={0.5} metal={c === BRASS ? 0.6 : 0} seg={20} position={[x, 0.001, z + 0.024]} scale={i ? 1 : 1.25} />)}
          <Mug position={[0.5, 0, -0.12]} />
          <Mug position={[-0.5, 0, 0.05]} color={JADE} />
        </group>
      </Hot>
    </group>
  );
}

export function TeamScreen() {
  const tex = useDrawn(1440, 810, (c, w, h) => {
    c.fillStyle = "#0f1b2e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff";
    c.font = font(56, 700, true);
    c.fillText("How I work", 70, 112);
    // the loop from listening to acting
    const steps = ["Start from the problem", "Look at the data", "Decide with leaders", "Act", "Measure the outcome"], cx = 390, cy = 470, R = 210;
    c.lineWidth = 16;
    steps.forEach((s, i) => {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      c.strokeStyle = i % 2 ? "#4aa58f" : "#d9a441";
      c.beginPath(); c.arc(cx, cy, R, a + 0.17, a + Math.PI * 0.4 - 0.17); c.stroke();
      c.fillStyle = i % 2 ? "#4aa58f" : "#d9a441";
      c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 26, 0, 7); c.fill();
      c.fillStyle = "#0f1b2e";
      c.font = font(28, 700);
      c.textAlign = "center";
      c.fillText(String(i + 1), cx + Math.cos(a) * R, cy + Math.sin(a) * R + 10);
      c.textAlign = "left";
      rr(c, 740, 212 + i * 106, 620, 86, 14, "#1b2b45");
      c.fillStyle = i % 2 ? "#6cc7b0" : "#efc065";
      c.font = font(34, 700);
      c.fillText(String(i + 1), 772, 267 + i * 106);
      c.fillStyle = "#fff";
      c.font = font(36, 500);
      c.fillText(s, 822, 267 + i * 106);
    });
    c.textAlign = "center";
    c.fillStyle = "#fff";
    c.font = font(44, 700, true);
    c.fillText("People", cx, cy + 14);
  });
  return (
    <Hot label="HR data & governance" page="team" position={[ROOM.x1 - 0.08, 1.72, 1.75]} rotation-y={-Math.PI / 2}>
      <Soft size={[1.98, 1.13, 0.05]} r={0.012} color="#1a1d22" rough={0.4} metal={0.3} />
      <mesh position-z={0.027}><planeGeometry args={[1.93, 1.0856]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </Hot>
  );
}

function Badge({ job, i, n }: { job: Job; i: number; n: number }) {
  const g = useRef<THREE.Group>(null);
  const sel = useRoom((s) => s.page === "career" && s.job === i);
  const tex = useDrawn(480, 680, (c, w, h) => {
    rr(c, 0, 0, w, h, 34, "#fbfcfc");
    c.save();
    c.beginPath(); c.roundRect(0, 0, w, h, 34); c.clip();
    c.fillStyle = job.color;
    c.fillRect(0, 0, w, 250);
    c.fillStyle = "#fff";
    c.globalAlpha = 0.95;
    c.beginPath(); c.arc(w / 2, 214, 62, 0, 7); c.fill();
    c.globalAlpha = 1;
    c.beginPath(); c.arc(w / 2, 392, 122, Math.PI, 0); c.fill();
    c.fillStyle = "#fbfcfc";
    c.fillRect(0, 345, w, h);
    c.restore();
    rr(c, w / 2 - 50, 28, 100, 20, 10, "#22303a");
    c.textAlign = "center";
    c.fillStyle = INK;
    c.font = font(50, 700, true);
    const y = wrap(c, job.company, w / 2, 420, 420, 54, 2);
    c.font = font(31, 500);
    c.fillStyle = "#46536a";
    wrap(c, job.role, w / 2, y + 4, 410, 38, 2);
    c.font = font(29, 700);
    c.fillStyle = job.color;
    c.fillText(job.years, w / 2, h - 36);
  }, [job]);
  useFrame(({ clock }, dt) => {
    if (!g.current) return;
    const z = sel ? 0.09 : 0, k = 1 - Math.exp(-dt * 7);
    g.current.position.z += (z - g.current.position.z) * k;
    const s = g.current.scale.x + ((sel ? 1.12 : 1) - g.current.scale.x) * k;
    g.current.scale.setScalar(s);
    g.current.rotation.z = Math.sin(clock.elapsedTime * 0.9 + i * 1.7) * 0.012;
  });
  return (
    <Hot label={job.company} page="career" onPick={() => useRoom.getState().selectJob(i)} position={[(i - (n - 1) / 2) * 0.46, 1.95, 0.05]}>
      <Rod from={[0, 0, -0.04]} to={[0, 0, 0.13]} r={0.009} color={BRASS} metal={0.85} />
      <group ref={g}>
        {[-1, 1].map((s) => <Soft key={s} size={[0.018, 0.34, 0.003]} r={0.001} color={job.color} position={[s * 0.021, -0.165, 0.05 + s * 0.002]} rotation-z={s * -0.12 * -1} />)}
        <Soft size={[0.03, 0.05, 0.012]} r={0.004} color="#c9cdd0" metal={0.8} rough={0.3} position={[0, -0.345, 0.05]} />
        <mesh position={[0, -0.6, 0.052]} castShadow><planeGeometry args={[0.34, 0.482]} /><meshStandardMaterial map={tex} transparent alphaTest={0.5} roughness={0.4} /></mesh>
        <Soft size={[0.32, 0.46, 0.008]} r={0.004} color="#e6e9ea" position={[0, -0.6, 0.044]} />
      </group>
    </Hot>
  );
}

function Clock({ city, timeZone, x }: { city: string; timeZone: string; x: number }) {
  const hh = useRef<THREE.Group>(null), mm = useRef<THREE.Group>(null), next = useRef(0);
  const face = useDrawn(256, 330, (c, w) => {
    c.fillStyle = "#fbfcfc";
    c.beginPath(); c.arc(w / 2, 128, 120, 0, 7); c.fill();
    c.strokeStyle = INK;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.lineWidth = i % 3 ? 3 : 8;
      c.beginPath(); c.moveTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); c.lineTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); c.stroke();
    }
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.font = font(29, 700);
    c.fillText(city, 128, 312);
  });
  useFrame(({ clock }) => {
    if (clock.elapsedTime < next.current) return;
    next.current = clock.elapsedTime + 5;
    const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date()).split(":").map(Number);
    if (hh.current) hh.current.rotation.z = -((h % 12) + m / 60) * (Math.PI / 6);
    if (mm.current) mm.current.rotation.z = -m * (Math.PI / 30);
  });
  return (
    <group position={[x, 2.52, 0.03]}>
      <mesh rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.158, 0.158, 0.03, 48]} /><meshStandardMaterial color="#2a2f37" metalness={0.4} roughness={0.4} /></mesh>
      <mesh position={[0, -0.0455, 0.017]}><planeGeometry args={[0.31, 0.4]} /><meshBasicMaterial map={face} transparent /></mesh>
      <group ref={hh} position-z={0.02}><mesh position-y={0.036}><boxGeometry args={[0.011, 0.078, 0.004]} /><meshBasicMaterial color={INK} /></mesh></group>
      <group ref={mm} position-z={0.024}><mesh position-y={0.052}><boxGeometry args={[0.007, 0.115, 0.004]} /><meshBasicMaterial color={JADE} /></mesh></group>
    </group>
  );
}

/** the career wall: one staff badge for each job, under the world clocks */
export function CareerWall() {
  const n = jobs.length, w = Math.max(1.7, n * 0.46 + 0.2);
  const rail = useMemo<[number, number, number]>(() => [w, 0.07, 0.035], [w]);
  return (
    <group position={[ROOM.x1 - 0.05, 0, -1.15]} rotation-y={-Math.PI / 2}>
      <Soft size={rail} r={0.01} color="#2a2f37" rough={0.4} metal={0.3} position={[0, 1.95, 0.025]} />
      {jobs.map((j, i) => <Badge key={j.id} job={j} i={i} n={n} />)}
      {clocks.map((c, i) => <Clock key={c.city} {...c} x={(i - (clocks.length - 1) / 2) * 0.43} />)}
    </group>
  );
}
