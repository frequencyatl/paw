# Frequency ATL — Path B PWA (standalone app)

This is a standalone Progressive Web App (PWA) that *does not require changing* your Squarespace site beyond adding a link (e.g. "App") to wherever you want.

## What it does (MVP)
- Pulls **Music News** + **Local Features** + **Live Photos** from frequencyatl.com by server-side scraping (no Squarespace access required).
- Shows **Events in Atlanta** from Bandsintown (city page), with **Add to Calendar** for every event.
- Saves “Bookmarked” articles/events locally (no login required).
- Zine/editorial black+white UI with orange accent (configurable).

## Quick start
```bash
npm i
npm run dev
```

## Deploy (recommended)
- **Vercel**: import this repo, set build command `npm run build`, output is Next.js.
- Use a subdomain like `app.frequencyatl.com` and point DNS to Vercel.
- Then on Squarespace, add a nav link/button to the subdomain.

## Config
Edit `src/config/brand.ts`:
- accent color
- font stacks (set to match your Squarespace fonts)
- base URL(s)

## Notes
This app scrapes your public pages. If your Squarespace layout changes, selectors may need tweaks.
