# ALIAS Group — React site

React port of the static ALIAS Group site (Vite + React 18 + React Router + three.js).

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the build locally
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Home (3D hero, upcoming rail, statement, values, legacy, rotation, gallery, partners, newsletter) |
| `/events` | Upcoming shows with genre filters and grid/list toggle |
| `/events/:slug` | Event detail (flip clock, add to calendar, share, lineup, venue, FAQ) |
| `/past-events` | Archive with cursor-follow preview image |
| `/past-events/:slug` | Past show gallery with lightbox |
| `/about` | Particle-mask hero, story, mission cards, values, crew, milestones |
| `/partners` | Partner tiers, audience stats, inquiry form |

## Where things live

```
src/
  data.js                 all content: events, past shows, partners, copy, image URLs
  main.jsx / App.jsx      router setup and routes
  styles/style.css        the original stylesheet (unchanged class names)
  components/
    Layout.jsx            loader, cursor, header, footer around every page
    Transition.jsx        lime page "wipe" + <A to="..."> link that uses it
    Header.jsx            nav, mobile menu, "sound on" house loop
    UI.jsx                Duo image, Countdown, FlipClock, Ticker, Counter, EventCard, PageHero…
    Sections.jsx          HScroll rail, word-fill statement, Accordion, Rotation, DragGallery
    AboutHero.jsx         particle mask on the About page
  hero/
    Hero.jsx              home hero + scroll zoom
    heroFx.js             laser / star / square background canvas
    mask3d.js             three.js mask (loaded on demand, so other pages stay light)
  lib/
    reveal.jsx            scroll reveals: <Reveal>, <Split> headline, <ImgIn>
    util.js, usePageMeta.js, useHouseLoop.js
```

To add or edit an event, change `EVENTS` in `src/data.js`; the cards, detail page, filters and
"next show" countdown all read from it. The home page's next show is `EVENTS[1]` (see `pages/Home.jsx`).

## Deploying

It is a single-page app, so the host must send every path to `index.html`.
`public/_redirects` (Netlify) and `vercel.json` (Vercel) are included for that.

## Notes

- Photos and the logo still load from `aliasgroup.lovable.app`. Move them into `public/` and update
  `IMG` / `LOGO` in `src/data.js` before that site goes away.
- Forms (newsletter, partnership inquiry) only show a thank-you message; they need a backend or form
  service to actually send.
- When WebGL isn't available, or the 3D chunk fails to load, the hero falls back to the SVG mask.
- Animations respect `prefers-reduced-motion`.
