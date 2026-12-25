import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const INK = "#14213a", JADE = "#0b7a63", PAPER = "#f7f8f8", BRASS = "#b98a3e";
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

const family = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "sans-serif";
export const font = (size: number, weight = 500, display = false) => `${weight} ${size}px ${family(display ? "--font-display" : "--font-body")}`;

/** a texture drawn on a canvas; drawn again once the fonts have arrived, and when `deps` change */
export function useDrawn(w: number, h: number, draw: Draw, deps: unknown[] = []) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h]);
  useEffect(() => {
    let live = true;
    const paint = () => {
      if (!live) return;
      const c = (tex.image as HTMLCanvasElement).getContext("2d")!;
      c.clearRect(0, 0, w, h);
      c.textBaseline = "alphabetic";
      c.textAlign = "left";
      draw(c, w, h);
      tex.needsUpdate = true;
    };
    paint();
    Promise.all([document.fonts.load(font(20, 500)), document.fonts.load(font(20, 700)), document.fonts.load(font(20, 700, true))]).then(paint, () => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, ...deps]);
  return tex;
}

export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
/** writes text wrapped to a width, and returns the next line's y */
export function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, lines = 9) {
  let line = "", n = 0;
  for (const word of text.split(" ")) {
    if (line && c.measureText(`${line} ${word}`).width > max) {
      c.fillText(line, x, y);
      y += lh;
      line = word;
      if (++n >= lines) return y;
    } else line = line ? `${line} ${word}` : word;
  }
  c.fillText(line, x, y);
  return y + lh;
}
/** a little seeded random, so the office is the same on every visit */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
