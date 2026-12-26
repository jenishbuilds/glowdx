import { useState, useEffect } from 'react';
import type { HistoryItem, Analysis } from '../state/storage';

interface Props {
  onOpenReport: (analysis: Analysis, thumbnail?: string, savedItem?: HistoryItem) => void;
  onGoScanner: () => void;
}

const STORAGE_KEY = 'glowdx_history_v1';

export default function HistoryPage({ onOpenReport, onGoScanner }: Props) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setItems(Array.isArray(parsed) ? parsed : []);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const deleteItem = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const clearAll = () => {
    setItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setConfirmClear(false);
  };

  const openSaved = (item: HistoryItem) => {
    // Rebuild a minimal Analysis object from the saved history item
    const analysis: Analysis = {
      skin_type: item.skin_type,
      skin_score: item.skin_score,
      summary: item.summary,
      concerns: item.concerns || [],
      morning_routine: [],
      evening_routine: [],
      recommendations: [],
    };
    onOpenReport(analysis, item.thumbnail, item);
  };

  const latest = items[0];
  const previous = items[1];
  const delta =
    latest && previous ? latest.skin_score - previous.skin_score : null;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
              Scan History
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]">
              Your skin{' '}
              <span className="font-serif-italic font-normal text-[#0F3D2E]">
                journey.
              </span>
            </h1>
            <p className="text-neutral-600 mt-4 text-base sm:text-lg">
              GlowDx keeps your last 5 readings in this browser only — so you can see how your
              skin score and concerns change over time.
            </p>
          </div>
          {items.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <button
                    onClick={clearAll}
                    className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
                  >
                    Confirm clear all
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="bg-white border border-black/15 text-sm font-semibold px-4 py-2.5 rounded-full hover:border-black/40 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  className="bg-white border border-black/15 hover:border-[#0F3D2E] text-sm font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
                >
                  Clear History
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Empty state */}
      {items.length === 0 && (
        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-md px-5 text-center">
            <div className="w-16 h-16 rounded-full bg-[#E6F4EA] text-[#0F3D2E] flex items-center justify-center text-2xl mx-auto mb-5">
              ◷
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight mb-2">
              No scans yet
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-7">
              Upload a portrait on the scanner page to generate your first reading. Every scan you
              run is saved locally so you can return to it later.
            </p>
            <button
              onClick={onGoScanner}
              className="inline-flex items-center gap-2 bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-6 py-3.5 rounded-full transition cursor-pointer"
            >
              Go to Scanner →
            </button>
          </div>
        </section>
      )}

      {/* History list */}
      {items.length > 0 && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
            {/* Comparison strip */}
            {latest && (
              <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-1">
                      Latest vs Previous
                    </p>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight">
                      Skin score trend
                    </h3>
                  </div>
                  {delta !== null && (
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                        delta > 0
                          ? 'bg-[#E6F4EA] text-[#0F3D2E]'
                          : delta < 0
                          ? 'bg-[#FFF0EC] text-[#C43E22]'
                          : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {delta > 0
                        ? `+${delta} improved`
                        : delta < 0
                        ? `${delta} declined`
                        : 'No change'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ScorePanel label="Latest" item={latest} accent />
                  {previous ? (
                    <ScorePanel label="Previous" item={previous} />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-black/15 p-5 flex items-center justify-center text-xs text-neutral-500">
                      Run one more scan to compare scores
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Scan cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                  Saved Readings
                </h2>
                <span className="text-xs font-mono text-neutral-500">
                  {items.length} / 5 stored
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-5 transition-all duration-300 hover:border-[#0F3D2E] hover:shadow-[0_16px_36px_-24px_rgba(15,61,46,0.3)] flex gap-5"
                  >
                    {/* Thumbnail */}
                    <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
                      {item.thumbnail && !item.thumbnail.startsWith('blob:') ? (
  <img
    src={item.thumbnail}
    alt="Scan thumbnail"
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover"
    onError={(e) => {
      (e.currentTarget as HTMLImageElement).style.display = 'none';
    }}
  />
) : (
  <div className="w-full h-full flex items-center justify-center text-white/60 text-xs font-mono">
    #{idx + 1}
  </div>
)}
                    </div>

                    {/* Meta */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                            {idx === 0 ? 'Latest scan' : `Scan #${items.length - idx}`}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400">
                            {new Date(item.date).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="font-display text-2xl font-extrabold text-[#0B1210]">
                            {item.skin_score}
                            <span className="text-xs text-neutral-400 font-mono">/100</span>
                          </span>
                          <span className="text-xs font-semibold text-[#0F3D2E] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full">
                            {item.skin_type}
                          </span>
                        </div>

                        <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[10px] text-neutral-500">
                          {item.concerns?.length || 0} concerns detected
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => deleteItem(item.id)}
                            className="text-[11px] font-semibold text-neutral-400 hover:text-red-600 transition cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => openSaved(item)}
                            className="text-[11px] font-bold text-[#0F3D2E] hover:text-[#FF5A36] transition cursor-pointer"
                          >
                            Open report →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.06] bg-[#FAF9F6] px-5 py-4 text-xs text-neutral-600 flex flex-wrap items-center justify-between gap-3">
              <span>
                🔒 History is stored locally in this browser only. Clearing browser data removes it.
              </span>
              <button
                onClick={onGoScanner}
                className="font-semibold text-[#0F3D2E] underline underline-offset-2 cursor-pointer"
              >
                Run new scan →
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ScorePanel({
  label,
  item,
  accent,
}: {
  label: string;
  item: HistoryItem;
  accent?: boolean;
}) {
  const score = Math.max(0, Math.min(100, item.skin_score || 0));
  return (
    <div
      className={`rounded-2xl border p-5 ${
        accent ? 'bg-white border-[#0F3D2E]' : 'bg-white border-black/[0.08]'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
          {label}
        </span>
        <span className="text-[10px] font-mono text-neutral-400">
          {new Date(item.date).toLocaleDateString()}
        </span>
      </div>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="font-display text-3xl font-extrabold text-[#0B1210]">
          {score}
          <span className="text-xs font-mono text-neutral-400">/100</span>
        </span>
        <span className="text-xs font-semibold text-[#0F3D2E] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full">
          {item.skin_type}
        </span>
      </div>
      <div className="h-2 bg-[#FAF9F6] rounded-full overflow-hidden border border-black/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0F3D2E] to-[#FF5A36]"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}