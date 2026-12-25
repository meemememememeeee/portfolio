"use client";
import { BRASS, font, INK, JADE, seeded, useDrawn } from "../lib/draw";
import { Plant } from "./Plants";
import { Hot, Soft } from "./parts";
import { ROOM } from "./Shell";

const BOXES = ["Settle in", "Grow", "Stretch", "Support", "Core strength", "Ready soon", "Coach", "Deep expert", "Ready now"];

/** a nine-box talent grid on glass, with nameless magnets, and a low cabinet under it */
export default function TalentBoard() {
  const tex = useDrawn(1500, 1000, (c, w, h) => {
    c.fillStyle = "#f4f8f7";
    c.fillRect(0, 0, w, h);
    c.fillStyle = INK;
    c.font = font(58, 700, true);
    c.fillText("Where is everyone growing?", 150, 92);
    const x0 = 150, y0 = 130, bw = 420, bh = 246;
    BOXES.forEach((b, i) => {
      // the lower rows of the list are the lower rows of the grid's potential axis
      const col = Math.floor(i / 3), row = i % 3, s = col + row;
      const x = x0 + (row === 0 ? col : col) * (bw + 12), y = y0 + (2 - row) * (bh + 12);
      c.fillStyle = ["#e6ece9", "#d9e8e2", "#c4dfd5", "#a3cfc1", "#7dbba8"][s];
      c.beginPath(); c.roundRect(x, y, bw, bh, 16); c.fill();
      c.fillStyle = INK;
      c.font = font(33, 600);
      c.fillText(b, x + 24, y + 48);
    });
    c.font = font(34, 600);
    c.fillStyle = "#46536a";
    c.fillText("Performance  →", x0, h - 52);
    c.save();
    c.translate(108, y0 + 3 * bh + 20);
    c.rotate(-Math.PI / 2);
    c.fillText("Potential  →", 0, 0);
    c.restore();
  });
  const r = seeded(44);
  const dots = Array.from({ length: 17 }, (_, i) => {
    const col = i % 3, row = Math.floor(i / 3) % 3;
    return { x: -0.76 + col * 0.605 + r() * 0.36, y: -0.475 + row * 0.361 + r() * 0.07, c: [JADE, INK, BRASS, "#e07a5f"][Math.floor(r() * 4)] };
  });
  return (
    <group position={[-1.75, 0, ROOM.z1 - 0.03]} rotation-y={Math.PI}>
      <Hot label="Talent & performance" page="talent" position-y={1.72}>
        <Soft size={[2.16, 1.46, 0.02]} r={0.008} color="#d5e2df" rough={0.15} />
        <mesh position-z={0.012}><planeGeometry args={[2.1, 1.4]} /><meshStandardMaterial map={tex} roughness={0.25} /></mesh>
        {dots.map((d, i) => <mesh key={i} position={[d.x, d.y, 0.02]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.026, 0.026, 0.016, 24]} /><meshStandardMaterial color={d.c} roughness={0.35} /></mesh>)}
      </Hot>
      <Soft size={[2.3, 0.5, 0.42]} r={0.012} color="#86593a" rough={0.5} position={[0, 0.37, 0.23]} />
      {[-0.77, 0, 0.77].map((x) => <Soft key={x} size={[0.74, 0.46, 0.012]} r={0.005} color="#93654a" rough={0.5} position={[x, 0.37, 0.442]} />)}
      {[-1, 1].map((x) => <Soft key={x} size={[0.04, 0.13, 0.36]} r={0.005} color="#2a2f37" position={[x, 0.065, 0.23]} />)}
      {[INK, "#d9a441", "#e5dccb", JADE, "#9db6c6", "#c06a4d"].map((c, i) => <Soft key={i} size={[0.035 + (i % 3) * 0.006, 0.22 + (i % 2) * 0.03, 0.17]} r={0.003} color={c} position={[-0.98 + i * 0.045, 0.735 + (i % 2) * 0.015, 0.22]} />)}
      <Plant position={[0.95, 0.62, 0.22]} height={0.26} stems={5} leaves={9} leaf={SMALL} potR={0.075} seed={9} color="#4c8a5c" />
    </group>
  );
}
const SMALL: [number, number] = [0.13, 0.07];
