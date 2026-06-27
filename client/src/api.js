const BASE = "/api";

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  health: () => fetch(`${BASE}/health`).then(handle),

  uploadMaterial: (file, title) => {
    const form = new FormData();
    form.append("file", file);
    if (title) form.append("title", title);
    return fetch(`${BASE}/materials`, { method: "POST", body: form }).then(handle);
  },

  listMaterials: () => fetch(`${BASE}/materials`).then(handle),

  getMaterial: (id) => fetch(`${BASE}/materials/${id}`).then(handle),

  deleteMaterial: (id) => fetch(`${BASE}/materials/${id}`, { method: "DELETE" }).then(handle),

  generateNotes: (id) =>
    fetch(`${BASE}/materials/${id}/notes`, { method: "POST" }).then(handle),

  generateFlashcards: (id, count) =>
    fetch(`${BASE}/materials/${id}/flashcards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    }).then(handle),

  generateQuiz: (id, count) =>
    fetch(`${BASE}/materials/${id}/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    }).then(handle),

  generateChart: (id) =>
    fetch(`${BASE}/materials/${id}/chart`, { method: "POST" }).then(handle),

  ask: (id, question) =>
    fetch(`${BASE}/materials/${id}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }).then(handle),
};
