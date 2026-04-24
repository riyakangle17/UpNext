# UpNext

> Your campus life, organised. — NMIMS MPSTME

A React + Vite PWA for discovering committees, tracking events, managing attendance, and connecting with fellow students.

---

## 🚀 Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local and fill in your Supabase URL and anon key

# 3. Run the dev server
npm run dev
```

---

## ☁️ Deploy to Vercel

### Option A — Vercel CLI
```bash
npm i -g vercel
vercel
```

### Option B — GitHub Integration
1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. Vercel auto-detects Vite — no build config needed
4. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL` → your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
5. Click **Deploy** ✅

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL (e.g. `https://xyz.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key |

> ⚠️ Never commit `.env.local` — it's in `.gitignore`. Set secrets via Vercel's dashboard for production.

---

## 🛠 Tech Stack

- **React 18** — UI
- **Vite 6** — bundler & dev server
- **Supabase** — auth & database
- **Vercel** — hosting

---

## 📁 Project Structure

```
upnext/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx       # React entry point
│   └── App.jsx        # Entire app (single-file architecture)
├── .env.example       # Template for env vars
├── .gitignore
├── index.html
├── package.json
├── vercel.json        # SPA routing config
└── vite.config.js
```
