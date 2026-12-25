// A quiet piano playing three carols, all in the public domain. There is no recording: each note is made here, from the
// partials of a softly struck string, and played through a small hall.

type Carol = { title: string; beat: number; pickup: number; chords: string; tune: string };

// "G4:1.5" is a note and its length in beats, "|" is only for reading. One chord for each bar of three beats.
export const CAROLS: Carol[] = [
  {
    title: "Silent Night", beat: 0.98, pickup: 0,
    chords: "C C C C G G C C F F C C F F C C G G C C C G C C",
    tune: `G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3
      | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3
      | D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3 | C5:1 G4:1 E4:1 | G4:1.5 F4:.5 D4:1 | C4:3 | R:3`,
  },
  {
    title: "The First Noel", beat: 0.82, pickup: 1,
    chords: "C C F C F G C C C C F C F G C C C C F C F G C C",
    tune: `E4:.5 D4:.5 | C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:2 E4:.5 D4:.5
      | C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:2 E4:.5 D4:.5
      | C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 C5:.5 B4:.5 | A4:2 A4:1 | G4:3 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:3`,
  },
  {
    title: "What Child Is This?", beat: 0.72, pickup: 1,
    chords: "Am Am G G Am Am E E Am Am G G Am E Am Am C C G G Am Am E E C C G G Am E Am Am",
    tune: `A4:1 | C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:2 A4:1
      | C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | A4:3
      | G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:3
      | G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | A4:3`,
  },
];
// the left hand: a low root, then its fifth and tenth
const HAND: Record<string, number[]> = { C: [36, 43, 52], F: [41, 48, 57], G: [43, 50, 59], Am: [45, 52, 60], E: [40, 47, 56] };
const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export type Note = { at: number; midi: number; vel: number };
/** a carol as notes in seconds, and how long it lasts */
export function score(c: Carol): { notes: Note[]; length: number } {
  const notes: Note[] = [], bars = c.chords.split(" ");
  let beat = 0;
  for (const t of c.tune.split(/[\s|]+/).filter(Boolean)) {
    const [name, len] = t.split(":"), m = name.match(/^([A-G])(#?)(\d)$/);
    if (m) notes.push({ at: beat, midi: 12 * (Number(m[3]) + 1) + STEP[m[1]] + (m[2] ? 1 : 0), vel: 0.62 });
    beat += Number(len);
  }
  if (beat !== bars.length * 3 + c.pickup) throw new Error(`${c.title}: ${beat} beats for ${bars.length} bars`);
  bars.forEach((b, i) => HAND[b].forEach((midi, k) => notes.push({ at: c.pickup + i * 3 + k, midi, vel: k ? 0.24 : 0.34 })));
  // the last bars slow down a little
  const total = beat, time = (b: number) => (b + Math.max(0, b - (total - 6)) ** 2 * 0.035) * c.beat;
  return { notes: notes.map((n) => ({ ...n, at: time(n.at) })).sort((a, b) => a.at - b.at), length: time(total) + 3.5 };
}

/** one felt-soft piano note */
export function strike(midi: number, rate: number): Float32Array<ArrayBuffer> {
  const f = 440 * 2 ** ((midi - 69) / 12), secs = midi < 55 ? 5 : 4, n = Math.floor(rate * secs), out = new Float32Array(n);
  for (let p = 1; p <= 9; p++) {
    const fp = f * p * Math.sqrt(1 + 0.0004 * p * p);
    if (fp > 7000) break;
    const amp = Math.exp(-0.62 * (p - 1)) * (p === 7 ? 0.3 : 1), fall = (0.75 + f / 700) * (1 + 0.42 * (p - 1));
    // two strings a hair apart, so the note breathes
    for (const cents of [-0.7, 0.7]) {
      const w = (2 * Math.PI * fp * 2 ** (cents / 1200)) / rate, k = 2 * Math.cos(w);
      let a = Math.sin(-w), b = 0, env = amp * 0.5;
      const drop = Math.exp(-fall / rate);
      for (let i = 0; i < n; i++) {
        out[i] += b * env;
        const next = k * b - a;
        a = b;
        b = next;
        env *= drop;
      }
    }
  }
  const rise = rate * 0.007, tail = rate * 0.4;
  for (let i = 0; i < n; i++) out[i] *= Math.min(1, i / rise) * Math.min(1, (n - i) / tail) * 0.42;
  return out;
}

let ctx: AudioContext | null = null, out: GainNode | null = null, meter: AnalyserNode | null = null, timer = 0, wanted = false;
const cache = new Map<number, AudioBuffer>();
const play = { carol: 0, i: 0, start: 0, notes: [] as Note[], length: 0 };

function load(n: number, at: number) {
  play.carol = n % CAROLS.length;
  Object.assign(play, score(CAROLS[play.carol]), { i: 0, start: at });
}

function build() {
  ctx = new AudioContext();
  const c = ctx;
  out = c.createGain();
  out.gain.value = 0;
  const soft = c.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 3200;
  const hall = c.createConvolver(), wet = c.createGain(), len = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0, low = 0; i < len; i++) d[i] = (low += (Math.random() * 2 - 1 - low) * 0.35) * (1 - i / len) ** 3;
  }
  hall.buffer = ir;
  wet.gain.value = 0.32;
  meter = c.createAnalyser();
  soft.connect(out);
  soft.connect(hall).connect(wet).connect(out);
  out.connect(meter).connect(c.destination);
  load(0, c.currentTime + 0.9);
  // plays a second ahead, so a busy frame never makes it stumble
  timer = window.setInterval(() => {
    if (c.state !== "running") return;
    while (play.i < play.notes.length && play.start + play.notes[play.i].at < c.currentTime + 1) {
      const n = play.notes[play.i++], src = c.createBufferSource(), g = c.createGain(), pan = c.createStereoPanner();
      let buf = cache.get(n.midi);
      if (!buf) {
        const d = strike(n.midi, c.sampleRate);
        buf = c.createBuffer(1, d.length, c.sampleRate);
        buf.copyToChannel(d, 0);
        cache.set(n.midi, buf);
      }
      src.buffer = buf;
      g.gain.value = n.vel * (0.92 + Math.random() * 0.14);
      pan.pan.value = (n.midi - 62) / 60;
      src.connect(g).connect(pan).connect(soft);
      src.start(Math.max(c.currentTime, play.start + n.at + Math.random() * 0.012));
    }
    if (c.currentTime > play.start + play.length) load(play.carol + 1, c.currentTime + 1);
  }, 200);
  // quiet while the page is in the background
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void c.suspend();
    else if (wanted) void c.resume();
  });
}

/** call from a click: browsers only let a page make sound after one */
export function setMusic(on: boolean) {
  wanted = on;
  if (on && !ctx) build();
  if (!ctx || !out) return;
  if (on) void ctx.resume();
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, on ? 0.8 : 0.2);
  if (!on) setTimeout(() => { if (!wanted) void ctx?.suspend(); }, 1200);
}

export function stopMusic() {
  clearInterval(timer);
  void ctx?.close();
  ctx = out = meter = null;
}

/** how loud it is right now, for checking while developing */
export function level() {
  if (!meter) return 0;
  const d = new Float32Array(meter.fftSize);
  meter.getFloatTimeDomainData(d);
  return d.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
}
