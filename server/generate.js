import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = "claude-sonnet-4-6";

// Truncate very long source text to stay within reasonable token limits.
// ~100k characters is a generous cap for a single document's worth of study material.
function capText(text, max = 100000) {
  if (text.length <= max) return text;
  return text.slice(0, max) + "\n\n[...content truncated due to length...]";
}

async function askClaude(systemPrompt, userPrompt, maxTokens = 4000) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });
  return response.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
}

function stripJsonFences(text) {
  return text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

/**
 * Generates engaging, structured study notes from raw extracted text.
 * Designed to be creative and easy to digest, not a dry summary.
 */
export async function generateNotes(sourceText, title) {
  const system = `You are an expert tutor who turns dense source material into clear, engaging study notes.
Your notes should:
- Use a friendly, encouraging tone — like a great teacher explaining things, not a textbook.
- Break complex ideas into simple analogies or real-world examples where helpful.
- Use headers, bullet points, bold key terms, and short paragraphs.
- Highlight the "why it matters" or "key takeaway" for major sections.
- Include a short "Big Picture" summary at the top (2-3 sentences).
- Include a "Key Terms" glossary section if technical vocabulary appears.
- Never pad with filler — every sentence should teach something.
Output clean Markdown only. Do not wrap in code fences.`;

  const user = `Source material titled "${title}":\n\n${capText(sourceText)}\n\nCreate comprehensive but digestible study notes from this material.`;

  const notes = await askClaude(system, user, 6000);
  return notes;
}

/**
 * Generates flashcards (Q/A pairs) as structured JSON for the flashcard UI.
 */
export async function generateFlashcards(sourceText, title, count = 15) {
  const system = `You are an expert tutor creating spaced-repetition flashcards.
Rules:
- Create exactly ${count} flashcards covering the most important, testable concepts.
- Mix question types: definitions, "why/how" reasoning, comparisons, application questions.
- Keep the front (question) short and clear. Keep the back (answer) concise but complete — 1-3 sentences.
- Avoid trivial yes/no questions.
- Output ONLY valid JSON, no preamble, no markdown fences, in this exact shape:
{"flashcards": [{"front": "question text", "back": "answer text", "topic": "short topic label"}]}`;

  const user = `Source material titled "${title}":\n\n${capText(sourceText)}\n\nGenerate the flashcards now as pure JSON.`;

  const raw = await askClaude(system, user, 4000);
  try {
    return JSON.parse(stripJsonFences(raw));
  } catch (e) {
    console.error("Flashcard JSON parse failed:", e, raw.slice(0, 300));
    return { flashcards: [], error: "Failed to parse flashcards" };
  }
}

/**
 * Generates a multiple-choice + short-answer quiz as structured JSON.
 */
export async function generateQuiz(sourceText, title, count = 10) {
  const system = `You are an expert tutor creating a quiz to test real understanding.
Rules:
- Create exactly ${count} questions: roughly 70% multiple choice (4 options), 30% short-answer.
- Multiple choice questions must have exactly one correct answer and 3 plausible, well-constructed distractors.
- Include a brief "explanation" for every answer — why it's correct, taught like a tutor would.
- Vary difficulty: include some recall questions and some applied/reasoning questions.
- Output ONLY valid JSON, no preamble, no markdown fences, in this exact shape:
{"questions": [
  {"type": "mcq", "question": "...", "options": ["A","B","C","D"], "correctIndex": 0, "explanation": "..."},
  {"type": "short", "question": "...", "answer": "...", "explanation": "..."}
]}`;

  const user = `Source material titled "${title}":\n\n${capText(sourceText)}\n\nGenerate the quiz now as pure JSON.`;

  const raw = await askClaude(system, user, 4500);
  try {
    return JSON.parse(stripJsonFences(raw));
  } catch (e) {
    console.error("Quiz JSON parse failed:", e, raw.slice(0, 300));
    return { questions: [], error: "Failed to parse quiz" };
  }
}

/**
 * Answers a follow-up question about the uploaded material (the "chat with your notes" feature).
 */
export async function askAboutMaterial(sourceText, title, question, history = []) {
  const system = `You are a patient, encouraging tutor helping a student understand material they've uploaded, titled "${title}".
Answer based on the provided source material. If the answer isn't in the material, say so honestly, then offer your best general knowledge answer clearly labeled as such.
Keep answers focused and conversational — like a tutor explaining one-on-one, not an encyclopedia. Use examples or analogies for hard concepts.`;

  const historyText = history
    .map((h) => `${h.role === "user" ? "Student" : "Tutor"}: ${h.content}`)
    .join("\n");

  const user = `SOURCE MATERIAL:\n${capText(sourceText, 60000)}\n\nCONVERSATION SO FAR:\n${historyText}\n\nStudent's new question: ${question}`;

  return await askClaude(system, user, 2000);
}

/**
 * Suggests a chart/visual structure for key concepts (returns data Chart.js can render),
 * e.g. comparisons, timelines, or relationships found in the material.
 */
export async function generateConceptChart(sourceText, title) {
  const system = `You analyze study material and identify ONE quantifiable or comparable relationship suitable for a simple chart
(e.g. comparing stats, timeline of events with durations, frequency of concepts, before/after values).
If nothing genuinely chartable exists, return {"chartable": false}.
Output ONLY valid JSON, no fences, in this shape:
{"chartable": true, "title": "...", "type": "bar"|"line", "labels": ["..."], "values": [number,...], "insight": "one sentence on what this shows"}
or
{"chartable": false}`;

  const user = `Source material titled "${title}":\n\n${capText(sourceText, 40000)}`;

  const raw = await askClaude(system, user, 1000);
  try {
    return JSON.parse(stripJsonFences(raw));
  } catch (e) {
    return { chartable: false };
  }
}
