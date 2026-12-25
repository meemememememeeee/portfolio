"use client";
import { jobs, liveLinks, profile, questions, scopes } from "@/content/profile";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cardWidth, isScope, MENU, useRoom, type Page } from "./store";

const Sample = () => <span className="sample">Sample text</span>;

const MusicIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18V6l11-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />{!on && <path d="M3 3l18 18" />}
  </svg>
);

function Pager({ label, onPrev, onNext }: { label: string; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="pager">
      <button onClick={onPrev} aria-label="Previous">←</button>
      <span>{label}</span>
      <button onClick={onNext} aria-label="Next">→</button>
    </div>
  );
}

function content(page: Page, job: number, question: number): { where: string; title: string; body: ReactNode } | null {
  const { go, selectJob, drawQuestion } = useRoom.getState();
  if (page === "about")
    return {
      where: "The desk", title: `Hi, I'm ${profile.name}`,
      body: (
        <>
          {profile.sample && <Sample />}
          <p className="lead">{profile.headline}</p>
          {profile.about.map((p) => <p key={p}>{p}</p>)}
          {profile.education.map((e) => <p key={e.school}><strong>{e.degree}</strong><br />{e.school}, {e.years}</p>)}
          <p><strong>Languages</strong><br />{profile.languages}</p>
          <button className="btn" onClick={() => go("partnering")}>See what I do</button>
        </>
      ),
    };
  if (isScope(page)) {
    const s = scopes.find((x) => x.id === page)!;
    return {
      where: s.place, title: s.title,
      body: (
        <>
          <p className="lead">{s.blurb}</p>
          <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          {page === "culture" && (
            <div className="jar">
              <p className="jar-label">From the jar of one-to-one questions</p>
              <p className="jar-q" aria-live="polite">{question < 0 ? "Take one and try it in your next conversation." : questions[question]}</p>
              <button className="btn" onClick={drawQuestion}>{question < 0 ? "Take a question" : "Take another"}</button>
            </div>
          )}
        </>
      ),
    };
  }
  if (page === "career") {
    const j = jobs[job];
    return {
      where: "The badge wall", title: j.company,
      body: (
        <>
          {j.sample && <Sample />}
          <p className="lead">{j.role}</p>
          <p className="muted">{j.years}</p>
          <p>{j.blurb}</p>
          <ul>{j.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          {jobs.length > 1 && <Pager label={`Badge ${job + 1} of ${jobs.length}`} onPrev={() => selectJob(job - 1)} onNext={() => selectJob(job + 1)} />}
        </>
      ),
    };
  }
  if (page === "contact")
    return {
      where: "The phone", title: "Say hello",
      body: (
        <>
          <p className="lead">Coffee, a question, or a role to talk about.</p>
          <ul className="links">
            {liveLinks.map((l) => <li key={l.label}><a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"><span>{l.label}</span>{l.value}</a></li>)}
          </ul>
        </>
      ),
    };
  return null;
}

function Card() {
  const { page, job, question, entered } = useRoom();
  const card = useRef<HTMLElement>(null);
  const [w, setW] = useState(400);
  useEffect(() => {
    const fit = () => setW(cardWidth(innerWidth));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  useEffect(() => { card.current?.focus({ preventScroll: true }); }, [page]);
  const c = content(page, job, question);
  if (!c || !entered) return null;
  return (
    <section ref={card} key={isScope(page) ? "scope" : page} tabIndex={-1} className="card" aria-label={c.title} style={{ "--card": `${w}px` } as React.CSSProperties}>
      {isScope(page) && (
        <nav className="tabs" aria-label="Scope">
          {scopes.map((s) => <button key={s.id} aria-current={s.id === page} onClick={() => useRoom.getState().go(s.id)}>{s.short}</button>)}
        </nav>
      )}
      <div className="card-body" key={page + job}>
        <p className="where">{c.where}</p>
        <h2>{c.title}</h2>
        {c.body}
      </div>
    </section>
  );
}

/** the welcome screen: a visitor's badge to tap in with */
function Gate() {
  const { entered, ready, music, enter, toggleMusic } = useRoom();
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!entered) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [entered]);
  if (gone) return null;
  const today = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  return (
    <div className={`gate ${entered ? "leave" : ""}`}>
      <div className="pass">
        <div className="strap" aria-hidden="true" />
        <div className="pass-card">
          <div className="pass-top"><span className="slot" aria-hidden="true" />Visitor</div>
          <div className="pass-body">
            <p>Welcome to the office of</p>
            <h1>{profile.name}</h1>
            <p className="pass-role">{profile.role}</p>
            <button className="btn" disabled={!ready} onClick={enter}>{ready ? "Tap in" : "Opening the office…"}</button>
            <button className="pass-music" aria-pressed={music} onClick={toggleMusic}><MusicIcon on={music} />Christmas piano: {music ? "on" : "off"}</button>
            <p className="pass-date">{today}</p>
          </div>
        </div>
      </div>
      <a className="gate-plain" href="./?plain=1">Read it as a plain page</a>
    </div>
  );
}

function Tip() {
  const hover = useRoom((s) => (s.entered ? s.hover : null)), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (ref.current) ref.current.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 230)}px, ${e.clientY + 18}px)`; };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} className={`tip ${hover ? "on" : ""}`} aria-hidden="true">{hover}</div>;
}

export default function Hud() {
  const { page, entered, go, music, toggleMusic } = useRoom();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = useRoom.getState();
      if (!s.entered || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return s.go("home");
      const m = MENU[Number(e.key) - 1];
      if (m) return s.go(m.page);
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      if (s.page === "career") s.selectJob(s.job + step);
      if (isScope(s.page)) {
        const i = scopes.findIndex((x) => x.id === s.page);
        s.go(scopes[(i + step + scopes.length) % scopes.length].id);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const home = page === "home";
  return (
    <>
      <div className={`hud ${entered ? "on" : ""}`} inert={!entered}>
        <button className="who" onClick={() => go("home")}><strong>{profile.name}</strong><span>{profile.role}</span></button>
        <nav className="menu" aria-label="Site">
          {MENU.map((m) => <button key={m.page} aria-current={m.page === page || (m.label === "Scope" && isScope(page))} onClick={() => go(m.page)}>{m.label}</button>)}
        </nav>
        {home
          ? <p className="hint">Drag to look around. Open the badges, the board or the jar.</p>
          : <button className="back" onClick={() => go("home")}>← Back to the office</button>}
        <button className="music" aria-pressed={music} aria-label="Christmas piano" onClick={toggleMusic}><MusicIcon on={music} /><span>Piano {music ? "on" : "off"}</span></button>
        <a className="plain-link" href="./?plain=1">Plain page</a>
        <Card />
      </div>
      <Tip />
      <Gate />
    </>
  );
}
