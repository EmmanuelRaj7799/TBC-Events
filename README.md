# Christmas Celebrations 2026 — Transfiguration Baptist Church

An interactive, mobile-first 3D Christmas invitation web application for **Transfiguration Baptist Church, Hyderabad, India**, hosted by **Pastor Ramesh & Mrs. Sridevi**.

## Project Structure

- `src/config.ts` — Single editable file containing all church details, hosts, event dates/times/venues/directions, palette colors, asset paths, daily December Bible verses, and placeholders (`pastorWhatsAppDigits`, `pastorPhonePlaceholder`, `musicUrl`).
- `src/translations.ts` — Full English (`en`) & Telugu (`te`) translation dictionary.
- `src/components/three/` — Three.js / React Three Fiber 3D sky, aurora GLSL shader, twinkling instanced stars, cursor-repelled snow, Bethlehem hills & glowing church silhouette, interactive rotating 3D Church Medallion, Road to Bethlehem golden path, 3D Nativity climax, New Year 2027 fireworks, 2D fallback world, and the 3D Velvet Envelope opening experience.
- `src/components/` — Navbar, Hero flip-clock countdown, 3D-tilting & flippable Event Ornament Cards, Climax & Finale sections, Daily Verse card, Print-friendly At-a-Glance schedule, Dark-styled Google Map embed, WhatsApp RSVP & Prayer Request forms, Floating Back-to-Top & Share buttons, and Footer.
- `src/utils/` — IST (`Asia/Kolkata`) smart event status & countdown math, `.ics` & Google Calendar export, Web Audio API carol & chime synthesizer, and WebGL capability detection.

## Customization (`src/config.ts`)

1. **Pastor WhatsApp Number**: Set `pastorWhatsAppDigits` (e.g. `"919849012345"`) and `pastorPhonePlaceholder` (e.g. `"+91 98490 12345"`) in `src/config.ts`.
2. **Background Music**: Set `musicUrl` in `src/config.ts` to an `.mp3`/`.ogg` URL if desired; if left empty, a soft procedural Web Audio instrumental carol (*Silent Night*) plays when unmuted.
3. **Events & Links**: Edit `CONFIG.events` in `src/config.ts`.

## Local Development & Static Deployment

```bash
npm install
npm run dev      # Starts development server on port 3000
npm run build    # Produces static production bundle in dist/
npm run lint     # Type-checks TypeScript
```

Deploy the `dist/` folder directly to **Netlify**, **Vercel**, or **Hostinger** as a static single-page site.
