# PVP DRAFT — Minecraft 1v1 Mode Ban

Real-time two-player mode ban with coin toss, countdown, rematch, and a Minecraft-inspired UI.

## Layout

```
pvp-draft/
  public/
    index.html
    css/
      style.css
      animations.css
      responsive.css
    js/
      app.js
      rooms.js
      animations.js
      audio.js
      ui.js
      api.js
  server/
    server.js
    rooms.js
    game.js
    persistence.js
    security.js
  tests/
    rooms.test.js
    game.test.js
    security.test.js
    reconnect.test.js
  package.json
  README.md
  .env.example
```

## Run

```bash
npm start
# open http://localhost:3000
npm test
```

## Play

1. Host creates a room (optional ban timer 10/15/30/60s).
2. Guest joins with the 5-character code, or opens/pastes the invite link. The link fills the code automatically. Press Enter in the code field to join.
3. Both press **READY** → coin toss → countdown → ban phase.
4. Last mode standing is the arena.
5. **Rematch** resets the same room to lobby (no new code).

## Env

See `.env.example`. Export variables before `npm start`, or use your host’s env UI.

- `TRUST_PROXY=1` only when a trusted proxy sets `X-Forwarded-For`.
- `PUBLIC_URL=https://your-domain.example` when the app is behind a public domain or tunnel; copied invite links will use this address.

Rooms persist to `rooms-data.json` (atomic write + `.bak`).
