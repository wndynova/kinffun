# Kinffun

Play-based early learning web app for ages 3–6, aligned with the **Cambridge Early Years** stages (**EY1**, **EY2**, **EY3**) in **English** and **Bahasa Indonesia**.

**Live Demo:** https://wndynova.github.io/kinffun/

## Islands & Activities

Children progress sequentially through 3 themed islands (6 interactive games total), with separate completion tracking for each Cambridge stage:

| Step | Island | Area | Games |
| :---: | :--- | :--- | :--- |
| 1 | **Phonics Bay** (*Pulau Huruf*) | Communication & Literacy | **Sound Safari** (*Tebak Bunyi*) · **Letter Basket** (*Keranjang Huruf*) |
| 2 | **Number Meadow** (*Taman Angka*) | Mathematics | **Count & Feed** (*Kasih Makan Kelinci*) · **Pattern Bridge** (*Jembatan Pola*) |
| 3 | **Wonder Woods** (*Hutan Cerita*) | Understanding the World & PSED | **Feelings Mirror** (*Cermin Perasaan*) · **Home Sweet Habitat** (*Rumah Hewan & Alam*) |

## Highlights

- **Sequential Learning Path:** Unlocks step-by-step from Island 1 to Island 3, tracked independently per stage (`EY1: 3–4`, `EY2: 4–5`, `EY3: 5–6`).
- **Bilingual Voice Guidance:** Pre-recorded character voice clips in English and Bahasa Indonesia with browser TTS fallback, gentle Web Audio chimes, and audio-synced round transitions.
- **Touch-First Interaction:** Unified Pointer Events drag-and-drop with tap-to-place fallback, `>= 56px` touch targets, and `prefers-reduced-motion` support.
- **Personalization & Rewards:** Custom child name, 6 explorer avatars, interactive Golden Stars & Sticker Achievements showcase, and confetti milestone celebrations.
- **Parent Drawer (3-Second Hold Gate):** Switch language (`en` / `id`), change Cambridge stage, toggle **Free Play** (unlock all islands for demos/practice), view weekly play activity, or reset local progress.
- **Privacy by Default:** Runs 100% client-side with `localStorage` persistence — no accounts, no trackers, no external database.

## Tech Stack

- **UI:** React 19, TypeScript 5.8, Tailwind CSS 3
- **Build & Test:** Vite 6, Vitest, React Testing Library
- **Deployment:** GitHub Actions → GitHub Pages

## Run Locally

```bash
git clone https://github.com/wndynova/kinffun.git
cd kinffun
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server (`--host`) |
| `npm test` | Run Vitest unit & integration test suite |
| `npm run build` | Type-check (`tsc -b`) and build production bundle |
| `npm run preview` | Preview the production `dist/` build locally |

## Deployment (GitHub Pages)

The repository includes `.github/workflows/deploy-pages.yml`, which runs tests, builds with the `/kinffun/` base path, and deploys automatically on every push to `main`.

To enable it in your repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
