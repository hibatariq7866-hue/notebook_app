import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

export default function NotesView({ material, onGenerateNotes, onGenerateChart, loading, chartLoading }) {
  if (!material.notes) {
    return (
      <EmptyState
        title="No notes yet"
        body="Turn this material into clear, engaging study notes — with key terms, analogies, and a big-picture summary."
        actionLabel={loading ? "Writing your notes…" : "Generate notes"}
        onAction={onGenerateNotes}
        loading={loading}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="notes-content bg-white rounded-lg shadow-stack px-8 py-7">
        <ReactMarkdown>{material.notes}</ReactMarkdown>
      </div>

      <div className="mt-6">
        {material.chart === null || material.chart === undefined ? (
          <button
            onClick={onGenerateChart}
            disabled={chartLoading}
            className="text-sm font-medium text-amber-dark hover:text-amber underline-offset-2 hover:underline disabled:opacity-50"
          >
            {chartLoading ? "Looking for something to chart…" : "+ Try generating a visual for this"}
          </button>
        ) : material.chart.chartable ? (
          <div className="bg-white rounded-lg shadow-stack px-6 py-6">
            <h3 className="font-display text-lg font-semibold text-ink mb-1">{material.chart.title}</h3>
            <p className="text-sm text-ink/60 mb-4">{material.chart.insight}</p>
            {material.chart.type === "line" ? (
              <Line
                data={chartData(material.chart)}
                options={chartOptions}
              />
            ) : (
              <Bar data={chartData(material.chart)} options={chartOptions} />
            )}
          </div>
        ) : (
          <p className="text-sm text-ink/40 italic">No clean visual found in this material — that's okay, not everything charts well.</p>
        )}
      </div>
    </div>
  );
}

function chartData(chart) {
  return {
    labels: chart.labels,
    datasets: [
      {
        label: chart.title,
        data: chart.values,
        backgroundColor: "#D97B3F",
        borderColor: "#B8612B",
        tension: 0.3,
      },
    ],
  };
}

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { grid: { color: "#F1EAD9" } },
  },
};

export function EmptyState({ title, body, actionLabel, onAction, loading }) {
  return (
    <div className="max-w-md mx-auto py-24 px-4 text-center">
      <h2 className="font-display text-2xl font-semibold text-ink mb-2">{title}</h2>
      <p className="text-ink/55 text-sm mb-6 leading-relaxed">{body}</p>
      <button
        onClick={onAction}
        disabled={loading}
        className="bg-amber hover:bg-amber-dark text-white font-semibold px-6 py-2.5 rounded-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {actionLabel}
      </button>
    </div>
  );
}
