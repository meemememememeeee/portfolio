import { jobs, liveLinks, profile, scopes } from "@/content/profile";

/** The same content as the office, as an ordinary page: for search engines, screen readers and slow computers. */
export default function PlainPage() {
  return (
    <main className="plain">
      <header>
        <p className="plain-role">{profile.role}, {profile.location}</p>
        <h1>{profile.name}</h1>
        <p className="plain-lead">{profile.headline}</p>
        <a className="btn" href="./">Visit the 3D office</a>
      </header>
      <section>
        <h2>About</h2>
        <div>{profile.about.map((p) => <p key={p}>{p}</p>)}
          {profile.education.map((e) => <p key={e.school}><strong>{e.degree}</strong><br />{e.school}, {e.years}</p>)}
          <p><strong>Languages</strong><br />{profile.languages}</p>
        </div>
      </section>
      <section>
        <h2>Scope</h2>
        <div className="plain-scopes">
          {scopes.map((s) => (
            <article key={s.id}><h3>{s.title}</h3><p>{s.blurb}</p><ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul></article>
          ))}
        </div>
      </section>
      <section>
        <h2>Career</h2>
        <div>
          {jobs.map((j) => (
            <article key={j.id}>
              <h3>{j.company}{j.sample && <span className="sample">Sample text</span>}</h3>
              <p className="muted">{j.role}, {j.years}</p><p>{j.blurb}</p>
              <ul>{j.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Contact</h2>
        <div>{liveLinks.map((l) => <p key={l.label}><span className="muted">{l.label}</span><br /><a href={l.href}>{l.value}</a></p>)}</div>
      </section>
    </main>
  );
}
