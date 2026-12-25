import * as THREE from "three";

// The light of the hour, as a handful of keys through the day that are blended in between.
type Key = { h: number; top: string; low: string; sun: string; sunK: number; amb: string; ambK: number; night: number };
const KEYS: Key[] = [
  { h: 0, top: "#060b1c", low: "#1b2848", sun: "#8fa6da", sunK: 0.35, amb: "#5e6f9c", ambK: 0.35, night: 1 },
  { h: 5, top: "#101a38", low: "#4b4a68", sun: "#8fa6da", sunK: 0.3, amb: "#6c78a0", ambK: 0.4, night: 0.9 },
  { h: 6.2, top: "#5f83b8", low: "#f3c3a0", sun: "#ffc190", sunK: 2, amb: "#c9cfe0", ambK: 0.8, night: 0.25 },
  { h: 8, top: "#4a8fd6", low: "#d8e6f0", sun: "#fff0da", sunK: 3.6, amb: "#e2ecf6", ambK: 1.1, night: 0 },
  { h: 15.5, top: "#4389d2", low: "#dbe7ee", sun: "#fff2e0", sunK: 3.8, amb: "#e4edf5", ambK: 1.15, night: 0 },
  { h: 17.4, top: "#5a7fb8", low: "#f9c994", sun: "#ffb676", sunK: 3, amb: "#ddd2d2", ambK: 0.85, night: 0.15 },
  { h: 18.3, top: "#2c3a6e", low: "#e58c6d", sun: "#ff9a6a", sunK: 0.9, amb: "#8f8bb0", ambK: 0.55, night: 0.7 },
  { h: 19.5, top: "#0a1129", low: "#2a3358", sun: "#8fa6da", sunK: 0.35, amb: "#5e6f9c", ambK: 0.38, night: 1 },
  { h: 24, top: "#060b1c", low: "#1b2848", sun: "#8fa6da", sunK: 0.35, amb: "#5e6f9c", ambK: 0.35, night: 1 },
];

export type Sky = { top: THREE.Color; low: THREE.Color; sun: THREE.Color; sunK: number; amb: THREE.Color; ambK: number; night: number; dir: THREE.Vector3 };

export function skyAt(hour: number): Sky {
  const i = Math.max(1, KEYS.findIndex((k) => k.h > hour));
  const a = KEYS[i - 1], b = KEYS[i], t = (hour - a.h) / (b.h - a.h);
  const mix = (x: string, y: string) => new THREE.Color(x).lerp(new THREE.Color(y), t);
  const num = (x: number, y: number) => x + (y - x) * t;
  // the sun crosses the two glass walls: it stays low enough to reach the floor all day
  const day = THREE.MathUtils.clamp((hour - 6) / 12, 0, 1);
  const dir = new THREE.Vector3(-0.35 - 0.55 * day, 0.42 + 0.38 * Math.sin(day * Math.PI), -0.85 + 0.35 * day).normalize();
  return { top: mix(a.top, b.top), low: mix(a.low, b.low), sun: mix(a.sun, b.sun), sunK: num(a.sunK, b.sunK), amb: mix(a.amb, b.amb), ambK: num(a.ambK, b.ambK), night: num(a.night, b.night), dir };
}
