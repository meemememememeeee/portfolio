"use client";
import { Canvas } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import Hud from "./Hud";
import Scene from "./scene/Scene";
import { stopMusic } from "./lib/music";
import { pageFromHash, useRoom } from "./store";

export default function Experience() {
  const ready = useRoom((s) => s.ready);
  useEffect(() => {
    const sync = () => useRoom.getState().go(pageFromHash(), true);
    sync();
    // someone who followed a link to a section goes straight there
    if (pageFromHash() !== "home") useRoom.setState({ entered: true, music: false });
    addEventListener("popstate", sync);
    addEventListener("hashchange", sync);
    return () => { stopMusic(); removeEventListener("popstate", sync); removeEventListener("hashchange", sync); };
  }, []);
  return (
    <div className="room">
      <div className={`stage ${ready ? "on" : ""}`} aria-hidden="true">
        <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 1.75]} camera={{ near: 0.05, far: 1200, fov: 50, position: [0.1, 1.75, 3.6] }} gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}>
          <Scene />
        </Canvas>
      </div>
      <Hud />
    </div>
  );
}
