import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], variable: "--font-display" });
const body = Hanken_Grotesk({ subsets: ["latin", "vietnamese"], variable: "--font-body" });

export const metadata: Metadata = {
  title: `${profile.name} · ${profile.role}`,
  description: profile.headline,
  openGraph: { title: `${profile.name} · ${profile.role}`, description: profile.headline, type: "website" },
};
export const viewport: Viewport = { themeColor: "#e8ebee", viewportFit: "cover" };

// Picks the room or the plain page before first paint: plain when asked for, or when the browser has no WebGL 2.
const pickMode = `(function(){var d=document.documentElement,m="room";try{var q=new URLSearchParams(location.search);
if(q.has("plain")||!document.createElement("canvas").getContext("webgl2"))m="plain"}catch(e){m="plain"}d.dataset.mode=m})()`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pickMode }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
