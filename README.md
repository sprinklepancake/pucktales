# PuckTales

Hockey's history and fan culture, told rink by rink. A personal project, rebuilt in 2026.

- **The map:** 206 top-flight clubs in 17 leagues across 23 countries, from the NHL and KHL to the Asia League and the AIHL. Filter by league, search by club or city, and tap a pin for the story. A second layer pins the places where hockey history happened.
- **The Cup:** a 3D Stanley Cup in reflective silver, with every NHL-era champion engraved into its rings and barrel bands. Drag to turn it, tap a band to read it, or type a year.
- **The stick:** the timeline, drawn as a hockey stick. 1875 at the knob, today at the blade, filterable by the game, leagues, fan culture and firsts.
- **Home Ice:** a map game. We name a club, you drop a pin where it plays, on a map with no place names. Five rounds, three modes (NHL, Europe, World), best scores saved on your device. The Konami code still gets you there from any page.

Designed for phones first, then scaled up for bigger screens.

## Live data

The Express server proxies the public NHL web API (`api-web.nhle.com`, no key needed) and caches it:

| Endpoint | What it gives the site | Cache |
| --- | --- | --- |
| `GET /api/nhl/standings` | Live record, points and streak on every NHL pin | 15 min |
| `GET /api/nhl/scores` | The "Tonight in the NHL" scoreboard on the home page | 1 min |

The browser can't call the NHL API directly (it sends no CORS headers), which is why it goes through the server. If the API is down, the server keeps serving the last good copy, and the site still works without it.

The club list, Cup winners and timeline live in `client/src/data/` as plain JS, so they're easy to edit.

## Run it

Needs Node 20 or newer.

```bash
npm install        # installs the server and, through postinstall, the client
npm run dev        # API on :5000, site on http://localhost:3000
```

Production:

```bash
npm run build      # builds the client into client/dist
npm start          # one server on :5000 serves the site and the API
```

## Stack

React 19, React Router 7, Vite, Leaflet with OpenStreetMap tiles (and Natural Earth outlines for the game), Three.js for the Cup, Express 5. Fonts are Big Shoulders and Source Serif 4, bundled with the site.

## Project layout

```
pucktales/
├── src/                  Express server
│   ├── app.js            routes, and serves client/dist in production
│   └── lib/              NHL API wrapper and a tiny cache
└── client/               React app (Vite)
    └── src/
        ├── pages/        Home, MapPage, CupPage, Timeline, PlayPage
        ├── components/   Shell (navigation), Scoreboard, Icon
        ├── lib/          API hooks, the 3D Cup scene, geo maths
        ├── data/         leagues, clubs, Cup winners, timeline
        └── styles/       one stylesheet per page, written mobile first
```

## Credits

Map data and tiles &copy; OpenStreetMap contributors. Game outlines from Natural Earth. NHL data from the NHL's public web API. PuckTales isn't affiliated with the NHL or any league or club.

Hassan Najjar · [@sprinklepancake](https://github.com/sprinklepancake)
