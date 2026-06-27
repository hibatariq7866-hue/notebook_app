# Notebook — your AI study companion

Upload a PDF, Word doc, typed notes, or even a photo of handwritten notes, and get:
- **Notes** — clear, engaging study notes with key terms and analogies (not a dry summary)
- **Flashcards** — flippable cards for quick review
- **Quiz** — multiple choice + short answer with explanations
- **Ask** — a chat to ask follow-up questions about that specific material
- **Chart** — auto-generated visual if the material contains something comparable/chartable

---

## 1. What you need before you start

1. **Node.js** (v18 or newer) — [download here](https://nodejs.org)
2. **An Anthropic API key** — this is what lets the app use Claude to generate everything.
   - Go to [console.anthropic.com](https://console.anthropic.com)
   - Sign up / log in → **Settings → API Keys → Create Key**
   - Add a small amount of credit (pay-as-you-go; a few cents per document is typical)
   - Copy the key — it starts with `sk-ant-`

---

## 2. Run it on your computer

### Backend
```bash
cd server
npm install
cp .env.example .env
# open .env and paste your real key after ANTHROPIC_API_KEY=
npm start
```
Backend runs at `http://localhost:4000`.

### Frontend (in a new terminal)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` — that's the app.

---

## 3. Deploy it for real (so you can use it from your phone, anywhere)

The easiest free/cheap path:

### Backend → Render.com
1. Push this whole project to a GitHub repo.
2. On [render.com](https://render.com) → New → Web Service → connect your repo.
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add an environment variable: `ANTHROPIC_API_KEY` = your key
7. Deploy. You'll get a URL like `https://your-app.onrender.com`

### Frontend → Vercel
1. On [vercel.com](https://vercel.com) → New Project → same GitHub repo.
2. Root directory: `client`
3. Before deploying, edit `client/src/api.js` and change:
   ```js
   const BASE = "/api";
   ```
   to:
   ```js
   const BASE = "https://your-app.onrender.com/api";
   ```
4. Deploy. You'll get a URL like `https://your-notebook.vercel.app` — open that on your phone or any device.

That's it — no server to maintain, both have free tiers.

---

## 4. How it works (so you're not stuck if something breaks)

- `server/extract.js` — pulls raw text out of whatever you upload (PDF parser, Word parser, OCR for images)
- `server/generate.js` — sends that text to Claude with specific instructions for notes/flashcards/quiz/chat
- `server/index.js` — the API that connects uploads → extraction → generation
- `client/` — the React interface you actually see and use

Study materials are currently stored in memory on the server — if you restart the backend, your uploaded library clears. For a permanent library across restarts, the next step would be swapping the in-memory `Map` in `server/index.js` for a real database (e.g. SQLite or Postgres) — ask me if you want this added.

---

## 5. Costs

You're charged by Anthropic based on usage, not a flat fee. Rough ballpark with Claude Sonnet 4.6:
- Generating notes/flashcards/quiz for one chapter-length PDF: a few cents
- A chat question: a fraction of a cent
- There's no subscription — you only pay for what you actually generate.

You can watch usage live at [console.anthropic.com](https://console.anthropic.com) under "Usage."
