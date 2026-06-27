import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { extractText } from "./extract.js";
import {
  generateNotes,
  generateFlashcards,
  generateQuiz,
  askAboutMaterial,
  generateConceptChart,
} from "./generate.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// --- File upload setup ---
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } }); // 25MB cap

// --- In-memory "database" of study materials (swap for a real DB in production) ---
// Each entry: { id, title, sourceText, notes, flashcards, quiz, chart, createdAt }
const library = new Map();

function requireApiKey(req, res, next) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error:
        "Server is missing ANTHROPIC_API_KEY. Add it to your .env file (see README) and restart the server.",
    });
  }
  next();
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) });
});

// --- Upload + process a file into a full study set ---
app.post("/api/materials", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });

    const title = req.body.title || req.file.originalname;
    const { text, method, warning } = await extractText(
      req.file.path,
      req.file.mimetype,
      req.file.originalname
    );

    // Clean up the uploaded file from disk once we've extracted its text
    fs.unlink(req.file.path, () => {});

    if (!text || text.trim().length < 20) {
      return res.status(422).json({
        error:
          warning ||
          "Couldn't extract usable text from this file. Try a clearer scan or a different format.",
      });
    }

    const id = uuidv4();
    library.set(id, {
      id,
      title,
      sourceText: text,
      extractionMethod: method,
      createdAt: new Date().toISOString(),
      notes: null,
      flashcards: null,
      quiz: null,
      chart: null,
      chatHistory: [],
    });

    res.json({ id, title, extractionMethod: method, warning, charCount: text.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload processing failed: " + err.message });
  }
});

// List all materials (for a "your library" view)
app.get("/api/materials", (req, res) => {
  const list = Array.from(library.values()).map((m) => ({
    id: m.id,
    title: m.title,
    createdAt: m.createdAt,
    hasNotes: Boolean(m.notes),
    hasFlashcards: Boolean(m.flashcards),
    hasQuiz: Boolean(m.quiz),
  }));
  res.json(list);
});

app.get("/api/materials/:id", (req, res) => {
  const m = library.get(req.params.id);
  if (!m) return res.status(404).json({ error: "Material not found." });
  res.json(m);
});

app.delete("/api/materials/:id", (req, res) => {
  library.delete(req.params.id);
  res.json({ ok: true });
});

// --- Generate notes ---
app.post("/api/materials/:id/notes", requireApiKey, async (req, res) => {
  try {
    const m = library.get(req.params.id);
    if (!m) return res.status(404).json({ error: "Material not found." });
    const notes = await generateNotes(m.sourceText, m.title);
    m.notes = notes;
    res.json({ notes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate notes: " + err.message });
  }
});

// --- Generate flashcards ---
app.post("/api/materials/:id/flashcards", requireApiKey, async (req, res) => {
  try {
    const m = library.get(req.params.id);
    if (!m) return res.status(404).json({ error: "Material not found." });
    const count = req.body.count || 15;
    const result = await generateFlashcards(m.sourceText, m.title, count);
    m.flashcards = result.flashcards;
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate flashcards: " + err.message });
  }
});

// --- Generate quiz ---
app.post("/api/materials/:id/quiz", requireApiKey, async (req, res) => {
  try {
    const m = library.get(req.params.id);
    if (!m) return res.status(404).json({ error: "Material not found." });
    const count = req.body.count || 10;
    const result = await generateQuiz(m.sourceText, m.title, count);
    m.quiz = result.questions;
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate quiz: " + err.message });
  }
});

// --- Generate a chart of a key concept, if one exists ---
app.post("/api/materials/:id/chart", requireApiKey, async (req, res) => {
  try {
    const m = library.get(req.params.id);
    if (!m) return res.status(404).json({ error: "Material not found." });
    const chart = await generateConceptChart(m.sourceText, m.title);
    m.chart = chart;
    res.json(chart);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate chart: " + err.message });
  }
});

// --- Ask a question about the material (chat) ---
app.post("/api/materials/:id/ask", requireApiKey, async (req, res) => {
  try {
    const m = library.get(req.params.id);
    if (!m) return res.status(404).json({ error: "Material not found." });
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: "Missing question." });

    const answer = await askAboutMaterial(m.sourceText, m.title, question, m.chatHistory);
    m.chatHistory.push({ role: "user", content: question });
    m.chatHistory.push({ role: "assistant", content: answer });
    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to answer question: " + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`StudyBuddy server running on http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("⚠️  ANTHROPIC_API_KEY not set — AI features will fail until you add it to .env");
  }
});
