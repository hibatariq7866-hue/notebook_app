import React, { useRef, useState } from "react";

export default function Sidebar({ materials, activeId, onSelect, onUpload, onDelete, uploading }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files) => {
    if (files && files[0]) onUpload(files[0]);
  };

  return (
    <aside className="w-72 bg-ink-deep text-parchment flex flex-col h-screen border-r border-white/5">
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Notebook</h1>
        <p className="text-xs text-parchment/50 mt-1 font-mono">your study companion</p>
      </div>

      <div className="px-5 pb-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-lg border-2 border-dashed transition-colors px-4 py-6 text-center
            ${dragOver ? "border-amber bg-amber/10" : "border-white/15 hover:border-white/30"}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.docx,.txt,.md,image/*"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading ? (
            <p className="text-sm text-amber font-medium animate-pulse">Reading your file…</p>
          ) : (
            <>
              <p className="text-sm font-medium">Drop a file or tap to upload</p>
              <p className="text-xs text-parchment/40 mt-1">PDF, Word, text, or a photo of your notes</p>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll px-3 pb-4">
        <p className="px-2 text-xs uppercase tracking-wider text-parchment/40 font-mono mb-2">
          Your shelf — {materials.length}
        </p>
        {materials.length === 0 && (
          <p className="px-2 text-sm text-parchment/40 italic">
            Nothing here yet. Upload something to get started.
          </p>
        )}
        <ul className="space-y-1">
          {materials.map((m) => (
            <li key={m.id}>
              <button
                onClick={() => onSelect(m.id)}
                className={`group w-full text-left px-3 py-2.5 rounded-md transition-colors relative
                  ${activeId === m.id ? "bg-amber/15 text-amber" : "hover:bg-white/5 text-parchment/85"}`}
              >
                <span className="block text-sm font-medium truncate pr-6">{m.title}</span>
                <span className="block text-[11px] text-parchment/35 font-mono mt-0.5">
                  {new Date(m.createdAt).toLocaleDateString()}
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(m.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 absolute right-2 top-2.5 text-parchment/40 hover:text-rose text-xs transition-opacity"
                  title="Remove"
                >
                  ✕
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
