import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TabBar from "./components/TabBar.jsx";
import NotesView from "./components/NotesView.jsx";
import FlashcardsView from "./components/FlashcardsView.jsx";
import QuizView from "./components/QuizView.jsx";
import ChatView from "./components/ChatView.jsx";
import { api } from "./api.js";

export default function App() {
  const [materials, setMaterials] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [tab, setTab] = useState("notes");
  const [uploading, setUploading] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(null);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  // Load library + check server health on mount
  useEffect(() => {
    api.health().then((h) => setApiKeyMissing(!h.hasApiKey)).catch(() => {});
    refreshLibrary();
  }, []);

  const refreshLibrary = () => {
    api.listMaterials().then(setMaterials).catch((e) => setError(e.message));
  };

  const loadMaterial = useCallback((id) => {
    setActiveId(id);
    setTab("notes");
    api.getMaterial(id).then(setActiveMaterial).catch((e) => setError(e.message));
  }, []);

  const handleUpload = async (file) => {
    setError(null);
    setUploading(true);
    try {
      const res = await api.uploadMaterial(file, file.name.replace(/\.[^/.]+$/, ""));
      if (res.warning) setError(res.warning);
      refreshLibrary();
      loadMaterial(res.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    await api.deleteMaterial(id);
    if (activeId === id) {
      setActiveId(null);
      setActiveMaterial(null);
    }
    refreshLibrary();
  };

  const reloadActive = () => activeId && api.getMaterial(activeId).then(setActiveMaterial);

  const handleGenerateNotes = async () => {
    setGenLoading(true);
    setError(null);
    try {
      await api.generateNotes(activeId);
      await reloadActive();
    } catch (e) {
      setError(e.message);
    } finally {
      setGenLoading(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    setGenLoading(true);
    setError(null);
    try {
      await api.generateFlashcards(activeId, 15);
      await reloadActive();
    } catch (e) {
      setError(e.message);
    } finally {
      setGenLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setGenLoading(true);
    setError(null);
    try {
      await api.generateQuiz(activeId, 10);
      await reloadActive();
    } catch (e) {
      setError(e.message);
    } finally {
      setGenLoading(false);
    }
  };

  const handleGenerateChart = async () => {
    setChartLoading(true);
    setError(null);
    try {
      await api.generateChart(activeId);
      await reloadActive();
    } catch (e) {
      setError(e.message);
    } finally {
      setChartLoading(false);
    }
  };

  const handleAsk = async (question) => {
    setAsking(true);
    setError(null);
    // optimistic UI: push the user's message immediately
    setActiveMaterial((m) => ({
      ...m,
      chatHistory: [...(m.chatHistory || []), { role: "user", content: question }],
    }));
    try {
      await api.ask(activeId, question);
      await reloadActive();
    } catch (e) {
      setError(e.message);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="flex h-screen bg-ink-deep">
      <Sidebar
        materials={materials}
        activeId={activeId}
        onSelect={loadMaterial}
        onUpload={handleUpload}
        onDelete={handleDelete}
        uploading={uploading}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {apiKeyMissing && (
          <div className="bg-rose/15 border-b border-rose/30 text-rose-dark text-sm px-8 py-2.5">
            ⚠ No Anthropic API key configured on the server — AI features won't work until you add one.
            See the README for setup steps.
          </div>
        )}
        {error && (
          <div className="bg-amber/15 border-b border-amber/30 text-amber-dark text-sm px-8 py-2.5 flex justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="font-bold ml-4">
              ✕
            </button>
          </div>
        )}

        {!activeMaterial ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-sm px-4">
              <h2 className="font-display text-3xl font-semibold text-parchment mb-2">
                Pick a notebook, or start a new one
              </h2>
              <p className="text-parchment/45 text-sm leading-relaxed">
                Upload a PDF, a Word doc, a typed page, or even a photo of handwritten notes.
                I'll turn it into notes, flashcards, a quiz, and a chat you can ask anything in.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="px-8 pt-5 bg-parchment">
              <p className="font-display text-xl font-semibold text-ink truncate">{activeMaterial.title}</p>
            </div>
            <TabBar active={tab} onChange={setTab} />
            <div className="flex-1 overflow-y-auto bg-parchment-dim">
              {tab === "notes" && (
                <NotesView
                  material={activeMaterial}
                  onGenerateNotes={handleGenerateNotes}
                  onGenerateChart={handleGenerateChart}
                  loading={genLoading}
                  chartLoading={chartLoading}
                />
              )}
              {tab === "flashcards" && (
                <FlashcardsView material={activeMaterial} onGenerate={handleGenerateFlashcards} loading={genLoading} />
              )}
              {tab === "quiz" && (
                <QuizView material={activeMaterial} onGenerate={handleGenerateQuiz} loading={genLoading} />
              )}
              {tab === "chat" && <ChatView material={activeMaterial} onAsk={handleAsk} asking={asking} />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
