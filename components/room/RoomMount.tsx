"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Experience = dynamic(() => import("./Experience"), { ssr: false });

/** three.js is only downloaded when the room is going to be shown */
export default function RoomMount() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(document.documentElement.dataset.mode === "room"), []);
  return on ? <Experience /> : null;
}
