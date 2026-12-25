# Khaled Al Tamimi's personal website

My portfolio: who I am, where I've worked, and what I've built. One page, made with React and Vite.

**Live at [khaledaltamimi.com](https://khaledaltamimi.com)**

[![The site in dark mode: photo, signed identity card, resume and contact links, work timeline and projects](docs/screenshot.webp)](https://khaledaltamimi.com)

## Design decisions

- **The important links come first.** Resume, GitHub, LinkedIn and email sit right under the identity card, so nobody has to scroll to reach me. The resume is a plain link that opens in a new tab.
- **The hero is an identity card that flips.** The front has my name and what I do. The back has a QR code, my local time, a button that switches the page's look, and my live Chess.com rating. A small icon in the corner flips it, and so does a double-click or double-tap.
- **My name is signed, not typed.** The signature is an SVG revealed stroke by stroke in writing order, and it is signed again every 45 seconds. Screen readers get the name as a normal heading.
- **Two looks, picked at random.** First-time visitors get either the original design or a Neobrutalism one, 50/50. A small script chooses before the first paint, so there is no flash, and the browser remembers the choice.
- **The content is in the HTML.** The build renders the page into `index.html`, so it can be read before any JavaScript runs, and by search engines and tools that never run it. React then takes over the same markup.
- **Locked down by default.** A strict Content-Security-Policy blocks inline scripts and styles, and the only outside connections allowed are Google Fonts and the Chess.com API.
- **Motion is optional.** With reduced motion turned on, the signature is simply there, the card flips instantly, and the page's extra effects stay off.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` makes the production build, `npm run preview` serves it, and `npm run lint` checks the code.

## Where things are

- `src/PersonalWebsite.jsx`: the page and its content (`WORK` and `PROJECTS` are near the top)
- `src/PersonalWebsite.css`: the original look
- `src/neobrutalism.css`: the second look
- `src/Signature.jsx`: the animated signature
- `src/glassSphere.js`: the WebGL glass sphere over the projects
- `public/theme-init.js`: applies the theme before the page paints
- `scripts/prerender.js`: writes the page's content into the built `index.html`
- `vercel.json`: security headers
