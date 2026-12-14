# Tamesh Bhave Portfolio

Vite + React + TypeScript portfolio.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run check:assets
npm run build
npm run preview
```

## Vercel deployment (important)

This project must be deployed from the **repository root that contains `package.json`**.

- Framework preset: `Vite`
- Install command: `npm install --include=dev`
- Build command: `npx vite build`
- Output directory: `dist`

`vercel.json` is included to enforce the build settings and SPA rewrites for `/sanctuary` and `/admin`.

### Environment variables

Copy `.env.example` values into Vercel Project Settings → Environment Variables:

- `VITE_SHEETS_API_URL` — Google Apps Script Web App URL (read/write sync)
- `VITE_SHEETS_WRITE_TOKEN` — write token used by `/admin` sync actions (keep secret)
- `VITE_SHEETS_WEBHOOK_URL` — optional legacy webhook

## Git / repo root note

If Vercel shows `ENOENT: /vercel/path0/package.json` or `vite: command not found`, the Git repository root is above the app folder. Deploy from a repo whose root is this folder (the one containing `package.json`).
