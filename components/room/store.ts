import { create } from "zustand";
import { level, setMusic } from "./lib/music";
import { jobs, questions, scopes, type ScopeId } from "@/content/profile";

/** Each page is a place in the office that the camera flies to. */
export type Page = "home" | "about" | ScopeId | "career" | "contact";
export const MENU: { page: Page; label: string }[] = [
  { page: "about", label: "About" },
  { page: "partnering", label: "Scope" },
  { page: "career", label: "Career" },
  { page: "contact", label: "Contact" },
];
const PAGES: Page[] = ["home", "about", "partnering", "talent", "culture", "team", "career", "contact"];
export const isScope = (p: Page): p is ScopeId => scopes.some((s) => s.id === p);
export const pageFromHash = (): Page => {
  const h = location.hash.slice(1) as Page;
  return PAGES.includes(h) ? h : "home";
};

/** the hour in Vietnam, or the one in ?time=18:30 */
export function officeHour(timeZone: string): number {
  const t = new URLSearchParams(location.search).get("time")?.match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (t) return (Number(t[1]) % 24) + Number(t[2] ?? 0) / 60;
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date()).split(":");
  return (Number(h) % 24) + Number(m) / 60;
}

type State = {
  page: Page;
  entered: boolean;
  ready: boolean;
  hover: string | null;
  job: number;
  question: number;
  hour: number;
  /** null follows the daylight; the visitor's switch overrides it */
  lights: boolean | null;
  /** the visitor wants the piano; it only plays once they have come in */
  music: boolean;
  enter: () => void;
  toggleMusic: () => void;
  go: (p: Page, fromHistory?: boolean) => void;
  selectJob: (i: number) => void;
  drawQuestion: () => void;
};

export const useRoom = create<State>((set, get) => ({
  page: "home",
  entered: false,
  ready: false,
  hover: null,
  job: 0,
  question: -1,
  hour: 10,
  lights: null,
  music: true,
  enter: () => {
    set({ entered: true });
    setMusic(get().music);
  },
  toggleMusic: () => {
    const music = !get().music;
    set({ music });
    if (get().entered) setMusic(music);
  },
  go: (page, fromHistory) => {
    if (get().page === page) return;
    set({ page, hover: null });
    document.body.style.cursor = "";
    if (!fromHistory) history.pushState(null, "", page === "home" ? location.pathname + location.search : `#${page}`);
  },
  selectJob: (i) => set({ job: (i + jobs.length) % jobs.length }),
  drawQuestion: () =>
    set((s) => {
      let q = Math.floor(Math.random() * questions.length);
      if (q === s.question) q = (q + 1) % questions.length;
      return { question: q };
    }),
}));

export const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** below this width the card docks to the bottom as a sheet */
export const NARROW = 760;
export const cardWidth = (w: number) => Math.round(Math.min(430, Math.max(340, w * 0.31)));
export const SHEET = 0.48;

// for looking around from the console while developing
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") Object.assign(window, { __room: useRoom, __level: level });
