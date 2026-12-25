"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cardWidth, NARROW, reduceMotion, SHEET, useRoom, type Page } from "../store";
import { ROOM } from "./Shell";

type Station = { at: [number, number, number]; dir: [number, number, number]; w: number; h: number };
/** what each page looks at, from which side, and how much of it must fit beside the card */
const STATIONS: Record<Exclude<Page, "home">, Station> = {
  about: { at: [1.15, 1.08, -1.45], dir: [-0.12, 0.12, 1], w: 1.0, h: 0.8 },
  contact: { at: [0.47, 0.86, -1.3], dir: [0.27, 0.3, 1], w: 0.2, h: 0.24 },
  partnering: { at: [2.95, 0.74, 1.7], dir: [-0.72, 0.8, -0.72], w: 1.35, h: 1.0 },
  talent: { at: [-1.75, 1.7, 3.97], dir: [0.04, 0.02, -1], w: 2.3, h: 1.62 },
  culture: { at: [-2.65, 0.6, -1.2], dir: [0.42, 0.42, 1], w: 2.5, h: 1.5 },
  team: { at: [4.72, 1.7, 1.75], dir: [-1, 0.05, -0.05], w: 2.1, h: 1.3 },
  career: { at: [4.75, 1.85, -1.15], dir: [-1, 0.0, 0.1], w: 2.5, h: 1.75 },
};
const FOV = 40, UP = new THREE.Vector3(0, 1, 0);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function CameraRig() {
  const { gl, size } = useThree();
  const still = useMemo(reduceMotion, []);
  const drag = useRef({ on: false, x: 0, y: 0, yaw: 0, pitch: 0, sy: 0, sp: 0, zoom: 1, sz: 1 });
  const fly = useRef({ key: "", t: 1, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 50, ox: 0, oy: 0, begun: false });
  const cur = useRef({ ox: 0, oy: 0 });
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), at: new THREE.Vector3(), dir: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion() }), []);

  useEffect(() => {
    const el = gl.domElement, d = drag.current;
    el.style.touchAction = "none";
    const down = (e: PointerEvent) => { d.on = true; d.x = e.clientX; d.y = e.clientY; };
    const move = (e: PointerEvent) => {
      if (!d.on) return;
      const home = useRoom.getState().page === "home", k = home ? 0.0032 : 0.0018;
      d.yaw += (e.clientX - d.x) * k;
      d.pitch += (e.clientY - d.y) * k;
      d.pitch = THREE.MathUtils.clamp(d.pitch, home ? -0.55 : -0.2, home ? 0.6 : 0.2);
      if (!home) d.yaw = THREE.MathUtils.clamp(d.yaw, -0.35, 0.35);
      d.x = e.clientX;
      d.y = e.clientY;
    };
    const up = () => { d.on = false; };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      d.zoom = THREE.MathUtils.clamp(d.zoom * Math.exp(-e.deltaY * 0.0012), 0.85, 2);
    };
    const key = (e: KeyboardEvent) => {
      if (useRoom.getState().page !== "home" || !useRoom.getState().entered) return;
      if (e.key === "ArrowLeft") d.yaw += 0.35;
      if (e.key === "ArrowRight") d.yaw -= 0.35;
    };
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("keydown", key);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("keydown", key);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl]);

  useFrame(({ camera }, delta) => {
    const cam = camera as THREE.PerspectiveCamera, dt = Math.min(delta, 0.2);
    const { page, entered } = useRoom.getState(), d = drag.current, f = fly.current;
    const key = entered ? page : "gate";
    if (key !== f.key) {
      f.pos.copy(cam.position);
      f.quat.copy(cam.quaternion);
      f.fov = cam.fov;
      f.ox = cur.current.ox;
      f.oy = cur.current.oy;
      f.t = f.begun && !still ? 0 : 1;
      f.begun = true;
      f.key = key;
      d.yaw = d.pitch = d.sy = d.sp = 0;
      d.zoom = d.sz = 1;
    }
    const k = still ? 1 : 1 - Math.exp(-dt * 9);
    d.sy += (d.yaw - d.sy) * k;
    d.sp += (d.pitch - d.sp) * k;
    d.sz += (d.zoom - d.sz) * k;

    const { width: W, height: H } = size, narrow = W < NARROW, aspect = W / H, { pos, at, dir, m, q } = tmp;
    let fov: number, ox = 0, oy = 0;
    if (page === "home" || !entered) {
      pos.set(0.1, entered ? 1.55 : 1.75, entered ? 2.75 : 3.6);
      const yaw = d.sy + 0.03, pitch = d.sp - 0.09;
      dir.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      at.copy(pos).add(dir);
      // wide screens keep the height; tall ones widen until the desk fits
      fov = Math.min(74, Math.max(55, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(0.5) / aspect))));
    } else {
      const s = STATIONS[page], tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const card = narrow ? 0 : cardWidth(W) + 24, sheet = narrow ? H * SHEET : 0;
      const top = narrow ? 64 : 80, foot = narrow ? 0 : 60;
      const freeW = (W - card) * 0.94, freeH = H - sheet - top - foot;
      const dist = Math.max(s.w / 2 / (tan * (freeW / H)), s.h / 2 / (tan * (freeH / H)));
      at.set(...s.at);
      dir.set(...s.dir).normalize();
      dir.applyAxisAngle(UP, -d.sy);
      dir.y = Math.max(-0.1, dir.y + d.sp);
      pos.copy(at).addScaledVector(dir.normalize(), dist);
      // stay inside the office
      pos.x = THREE.MathUtils.clamp(pos.x, ROOM.x0 + 0.25, ROOM.x1 - 0.25);
      pos.y = THREE.MathUtils.clamp(pos.y, 0.4, ROOM.h - 0.4);
      pos.z = THREE.MathUtils.clamp(pos.z, ROOM.z0 + 0.25, ROOM.z1 - 0.25);
      fov = FOV;
      ox = card / 2;
      oy = (sheet + foot - top) / 2;
    }
    fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) / d.sz));
    q.setFromRotationMatrix(m.lookAt(pos, at, UP));

    if (f.t < 1) {
      f.t = Math.min(1, f.t + dt / 1.5);
      const e = ease(f.t);
      cam.position.lerpVectors(f.pos, pos, e);
      cam.quaternion.slerpQuaternions(f.quat, q, e);
      cam.fov = f.fov + (fov - f.fov) * e;
      cur.current.ox = f.ox + (ox - f.ox) * e;
      cur.current.oy = f.oy + (oy - f.oy) * e;
    } else {
      cam.position.copy(pos);
      cam.quaternion.copy(q);
      cam.fov = fov;
      cur.current.ox = ox;
      cur.current.oy = oy;
    }
    // slide the picture over so the subject sits in the space the card leaves
    cam.setViewOffset(W, H, cur.current.ox, cur.current.oy, W, H);
  });
  return null;
}
