"use client";
import { profile } from "@/content/profile";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { skyAt } from "../lib/sky";
import { officeHour, useRoom } from "../store";
import CameraRig from "./CameraRig";
import City from "./City";
import Desk from "./Desk";
import Lounge from "./Lounge";
import Meeting, { CareerWall, TeamScreen } from "./Meeting";
import { Plant } from "./Plants";
import Shell from "./Shell";
import TalentBoard from "./TalentBoard";

const BIG: [number, number] = [0.4, 0.25], MID: [number, number] = [0.27, 0.12];

function Ready() {
  const n = useRef(0);
  useFrame(() => { if (++n.current === 6) useRoom.setState({ ready: true }); });
  return null;
}

/** draws at a lower resolution when frames come slowly */
function Adaptive() {
  const setDpr = useThree((s) => s.setDpr), st = useRef({ avg: 16, wait: 3 });
  useFrame(({ viewport }, dt) => {
    if (dt > 0.25) return;
    const s = st.current;
    s.avg += (dt * 1000 - s.avg) * 0.05;
    if ((s.wait -= dt) > 0 || s.avg < 24 || viewport.dpr <= 0.75) return;
    setDpr(Math.max(0.75, viewport.dpr - 0.25));
    s.wait = 2.5;
  });
  return null;
}

export default function Scene() {
  const hour = useRoom((s) => s.hour), lights = useRoom((s) => s.lights);
  const sky = useMemo(() => skyAt(hour), [hour]);
  const on = lights ?? sky.night > 0.3;
  const { gl, scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);

  useEffect(() => {
    const tick = () => useRoom.setState({ hour: officeHour(profile.timeZone) });
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const p = new THREE.PMREMGenerator(gl), env = p.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); p.dispose(); };
  }, [gl, scene]);
  useLayoutEffect(() => {
    scene.environmentIntensity = 0.12 + 0.3 * (1 - sky.night) + (on ? 0.14 : 0);
    sun.current?.position.copy(sky.dir).multiplyScalar(14);
  }, [scene, sky, on]);

  return (
    <>
      <hemisphereLight args={[sky.amb, "#d6d3cd", sky.ambK * 1.35]} />
      <directionalLight ref={sun} color={sky.sun} intensity={sky.sunK} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={2} shadow-camera-far={30} shadow-bias={-0.0004} shadow-normalBias={0.015} shadow-radius={3} />
      {on && [[-1.7, 0.3], [1.9, -0.6], [2.4, 1.8]].map(([x, z], i) => <pointLight key={i} position={[x, 2.6, z]} color="#ffe6c4" intensity={5} distance={9} decay={1.6} />)}
      <City sky={sky} />
      <Shell lightsOn={on} onLights={() => useRoom.setState({ lights: !on })} />
      <Desk on={on} />
      <Lounge on={on} />
      <Meeting />
      <TeamScreen />
      <CareerWall />
      <TalentBoard />
      <Plant position={[-4.25, 0, 0.45]} height={1.55} stems={4} leaves={13} leaf={BIG} potR={0.24} seed={4} />
      <Plant position={[-0.35, 0, -2.8]} height={1.0} stems={5} leaves={12} leaf={MID} potR={0.18} pot="#0b7a63" seed={21} color="#4b8650" />
      <Plant position={[4.3, 0, -2.75]} height={1.75} stems={3} leaves={16} leaf={BIG} potR={0.22} pot="#2a2f37" seed={33} color="#2b6b4f" />
      <CameraRig />
      <Ready />
      <Adaptive />
    </>
  );
}
