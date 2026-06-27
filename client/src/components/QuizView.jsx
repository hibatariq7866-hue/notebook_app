import React, { useState } from "react";
import { EmptyState } from "./NotesView.jsx";

export default function QuizView({ material, onGenerate, loading }) {
  const questions = material.quiz;
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [shortInputs, setShortInputs] = useState({});

  if (!questions || questions.length === 0) {
    return (
      <EmptyState
        title="No quiz yet"
        body="Test yourself with a mix of multiple choice and short-answer questions, each with a clear explanation."
        actionLabel={loading ? "Writing your quiz…" : "Generate quiz"}
        onAction={onGenerate}
        loading={loading}
      />
    );
  }

  const selectAnswer = (qIndex, optionIndex) => {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [qIndex]: optionIndex }));
  };

  const score = submitted
    ? questions.reduce((acc, q, i) => {
        if (q.type === "mcq" && answers[i] === q.correctIndex) return acc + 1;
        return acc;
      }, 0)
    : 0;
  const mcqCount = questions.filter((q) => q.type === "mcq").length;

  const retake = () => {
    setAnswers({});
    setShortInputs({});
    setSubmitted(false);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {submitted && mcqCount > 0 && (
        <div className="bg-white rounded-lg shadow-stack px-6 py-4 mb-6 flex items-center justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {score} / {mcqCount} correct
            </p>
            <p className="text-xs text-ink/45">on multiple choice questions</p>
          </div>
          <button
            onClick={retake}
            className="text-sm font-medium px-4 py-2 rounded-md bg-ink text-parchment hover:bg-ink-light"
          >
            Retake quiz
          </button>
        </div>
      )}

      <div className="space-y-5">
        {questions.map((q, i) => (
          <QuestionCard
            key={i}
            q={q}
            index={i}
            selected={answers[i]}
            onSelect={(opt) => selectAnswer(i, opt)}
            submitted={submitted}
            shortInput={shortInputs[i] || ""}
            onShortInput={(val) => setShortInputs((s) => ({ ...s, [i]: val }))}
          />
        ))}
      </div>

      {!submitted ? (
        <button
          onClick={() => setSubmitted(true)}
          className="mt-6 w-full bg-amber hover:bg-amber-dark text-white font-semibold py-3 rounded-md transition-colors"
        >
          Check answers
        </button>
      ) : (
        <button
          onClick={onGenerate}
          disabled={loading}
          className="mt-6 text-xs text-ink/40 hover:text-amber-dark underline-offset-2 hover:underline disabled:opacity-50"
        >
          {loading ? "Regenerating…" : "Generate a new quiz"}
        </button>
      )}
    </div>
  );
}

function QuestionCard({ q, index, selected, onSelect, submitted, shortInput, onShortInput }) {
  return (
    <div className="bg-white rounded-lg shadow-stack px-6 py-5">
      <p className="font-display text-base font-semibold text-ink mb-3">
        {index + 1}. {q.question}
      </p>

      {q.type === "mcq" ? (
        <div className="space-y-2">
          {q.options.map((opt, oi) => {
            const isSelected = selected === oi;
            const isCorrect = oi === q.correctIndex;
            let style = "border-ink/15 hover:border-ink/30";
            if (submitted) {
              if (isCorrect) style = "border-sage bg-sage/10";
              else if (isSelected) style = "border-rose bg-rose/10";
            } else if (isSelected) {
              style = "border-amber bg-amber/10";
            }
            return (
              <button
                key={oi}
                onClick={() => onSelect(oi)}
                disabled={submitted}
                className={`w-full text-left px-4 py-2.5 rounded-md border text-sm transition-colors ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        <textarea
          value={shortInput}
          onChange={(e) => onShortInput(e.target.value)}
          disabled={submitted}
          placeholder="Type your answer…"
          className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber resize-none disabled:bg-parchment-dim"
          rows={2}
        />
      )}

      {submitted && (
        <div className="mt-3 text-sm bg-parchment-dim rounded-md px-4 py-3">
          {q.type === "short" && (
            <p className="text-ink/70 mb-1">
              <span className="font-semibold text-sage-dark">Model answer: </span>
              {q.answer}
            </p>
          )}
          <p className="text-ink/60 text-[13px] leading-relaxed">
            <span className="font-semibold text-ink/80">Why: </span>
            {q.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
