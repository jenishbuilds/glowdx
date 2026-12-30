import { useState, useEffect } from 'react';
import type { Analysis, HistoryItem } from '../state/storage';
import ReportSkeleton from '../components/ReportSkeleton';

interface Props {
  report: Analysis | null;
  preview: string | null;
  onBack: () => void;
  onNewScan: () => void;
  savedItem: HistoryItem | null;
}

export default function ReportPage({
  report,
  preview,
  onBack,
  onNewScan,
  savedItem,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Reset broken state whenever preview changes
  useEffect(() => {
    setImgError(false);
  }, [preview]);

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl px-5 sm:px-8 py-20 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
          No report yet
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
          Run a scan first
        </h1>
        <p className="text-neutral-600 mb-8 max-w-md mx-auto">
          Upload a clear portrait on the scanner page to generate your skin dossier.
        </p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-6 py-3.5 rounded-full transition cursor-pointer"
        >
          Go to Scanner →
        </button>
      </div>
    );
  }

  const score = typeof report.skin_score === 'number' ? report.skin_score : 0;
  const circumference = 2 * Math.PI * 42;

  // Accept data: (base64) and http(s) URLs. Block stale blob: URLs.
  const usablePreview =
  preview &&
  (preview.startsWith('data:') ||
    preview.startsWith('http://') ||
    preview.startsWith('https://') ||
    preview.startsWith('/'));

  const copySummary = async () => {
    const text = `GlowDx Skin Reading
Skin type: ${report.skin_type}
Skin score: ${score}/100

Summary: ${report.summary}

Concerns:
${(report.concerns || [])
  .map(
    (c) =>
      `- ${c.name} (severity ${c.severity}/5, ${Math.round(
        (c.confidence || 0.8) * 100
      )}% confidence)`
  )
  .join('\n')}

AM routine:
${(report.morning_routine || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}

PM routine:
${(report.evening_routine || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}

Care notes:
${(report.recommendations || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}

For cosmetic reference only — not medical advice.`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-black/10 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-2">
            Clinical Skin Dossier
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Your skin reading.
          </h1>
          {savedItem && (
            <p className="text-xs text-neutral-500 mt-2">
              Saved {new Date(savedItem.date).toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={copySummary}
            className="bg-white border border-black/15 hover:border-[#0F3D2E] text-sm font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
          >
            {copied ? '✓ Copied' : 'Copy Summary'}
          </button>
          <button
            onClick={onNewScan}
            className="bg-[#0F3D2E] text-white hover:bg-[#16523E] text-sm font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
          >
            ↺ New Scan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-4 shadow-sm">
            {usablePreview && !imgError ? (
              <img
                src={preview as string}
                alt="Analyzed portrait"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full aspect-[4/5] object-cover rounded-xl border border-black/5"
              />
            ) : (
              <div className="w-full aspect-[4/5] rounded-xl border border-black/5 bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42] flex flex-col items-center justify-center text-white/80 text-center px-4">
                <span className="font-display text-3xl mb-1">✦</span>
                <span className="text-[11px] uppercase tracking-wider text-white/65">
                  Portrait preview
                </span>
                <span className="text-[11px] text-white/50 mt-1">
                  Run a new scan to refresh
                </span>
              </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-black/5">
                <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                  Skin Type
                </span>
                <span className="font-display font-bold text-lg text-[#0F3D2E]">
                  {report.skin_type}
                </span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-black/5">
                <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                  Concerns Found
                </span>
                <span className="font-display text-lg font-bold">
                  {report.concerns?.length || 0} concerns
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#0F3D2E] text-white rounded-2xl p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/60 mb-1">
                Skin Vitality Score
              </p>
              <p className="font-display text-3xl font-extrabold">{score}/100</p>
              <p className="text-xs text-white/70 mt-1 max-w-[180px]">
                Based on clarity, redness balance &amp; surface hydration.
              </p>
            </div>
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#FF5A36"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - score / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-display font-bold text-sm">
                {score}%
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-3">
              I. Clinical Overview
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-neutral-800 font-medium">
              {report.summary}
            </p>
          </div>

          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-5">
              II. Detected Concerns &amp; Severity
            </h3>
            <div className="space-y-5">
              {report.concerns?.map((c, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="font-display font-bold text-base text-[#0B1210]">
                      {c.name}
                    </span>
                    <span className="text-xs font-mono text-neutral-500">
                      Severity {c.severity}/5 ·{' '}
                      {Math.round((c.confidence || 0.8) * 100)}% confidence
                    </span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border border-black/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0F3D2E] to-[#FF5A36] transition-all duration-1000"
                      style={{
                        width: `${Math.min(100, (c.severity / 5) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-4">
                III. Daily Ritual
              </h3>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F3D2E] mb-2">
                Morning
              </p>
              {(report.morning_routine || []).length === 0 ? (
                <p className="text-xs text-neutral-500 mb-5">
                  Morning ritual not saved for this older scan. Run a new scan to refresh.
                </p>
              ) : (
                <ul className="space-y-2.5 mb-5">
                  {(report.morning_routine || []).map((step, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm text-neutral-700 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F3D2E] mb-2">
                Evening
              </p>
              {(report.evening_routine || []).length === 0 ? (
                <p className="text-xs text-neutral-500">
                  Evening ritual not saved for this older scan. Run a new scan to refresh.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {(report.evening_routine || []).map((step, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm text-neutral-700 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-4">
                IV. Care Notes &amp; Guardrails
              </h3>
              {(report.recommendations || []).length === 0 ? (
                <p className="text-xs text-neutral-500">
                  Care notes not saved for this older scan. Run a new scan to refresh.
                </p>
              ) : (
                <ol className="space-y-3.5">
                  {(report.recommendations || []).map((rec, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm text-neutral-700 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-bold text-[#FF5A36] shrink-0 mt-0.5">
                        0{i + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}