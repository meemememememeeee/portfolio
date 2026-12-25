# Nguyen Ha Linh · portfolio

A portfolio as a 3D corner office, on Vietnam time. The monitor is **About**; the meeting table, talent board, lounge
and wall screen are **Scope**; the badge wall is **Career**; the phone is **Contact**. The jar in the lounge gives out
one-to-one questions. A soft piano plays three
public-domain carols, made in code ([`music.ts`](components/room/lib/music.ts)). A plain page (`?plain=1`) has the same content for search engines and screen readers.

Next.js (static export), React Three Fiber and three.js. Everything in the room is drawn in code.
The idea of a portfolio as a room comes from [mnhatdaous/portfolio](https://github.com/mnhatdaous/portfolio).

## Edit it

All the words are in [`content/profile.ts`](content/profile.ts). Remove `sample: true` once the text is yours.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

Every push to `main` deploys to GitHub Pages. Add `?time=18:30` to the address to see another hour.
Keys: `1` to `4` for sections, arrows to look around or flip through, `Esc` back to the office.
