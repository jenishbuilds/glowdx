import { useEffect, useMemo, useState } from 'react';

type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';

type ConcernId =
  | 'acne'
  | 'redness'
  | 'darkmarks'
  | 'dehydration'
  | 'finelines'
  | 'uv';

interface RoutineStep {
  id: string;
  text: string;
}

interface BuiltRoutine {
  am: RoutineStep[];
  pm: RoutineStep[];
}

const SKIN_TYPES: { id: SkinType; label: string }[] = [
  { id: 'oily', label: 'Oily' },
  { id: 'dry', label: 'Dry' },
  { id: 'combination', label: 'Combination' },
  { id: 'normal', label: 'Normal' },
  { id: 'sensitive', label: 'Sensitive' },
];

const CONCERNS: { id: ConcernId; label: string }[] = [
  { id: 'acne', label: 'Acne & Congestion' },
  { id: 'redness', label: 'Redness & Sensitivity' },
  { id: 'darkmarks', label: 'Dark Marks & Tone' },
  { id: 'dehydration', label: 'Dehydration & Barrier' },
  { id: 'finelines', label: 'Fine Lines & Texture' },
  { id: 'uv', label: 'UV Protection' },
];

const ROUTINE_KEY = 'glowdx_routine_v1';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildRoutine(skinType: SkinType, concerns: ConcernId[]): BuiltRoutine {
  const am: RoutineStep[] = [];
  const pm: RoutineStep[] = [];

  // ---------- AM base ----------
  if (skinType === 'oily' || skinType === 'combination') {
    am.push({ id: 'am-cleanse', text: 'Gentle gel cleanser (no harsh foaming)' });
  } else if (skinType === 'dry' || skinType === 'sensitive') {
    am.push({ id: 'am-cleanse', text: 'Rinse with lukewarm water or use a milk/cream cleanser' });
  } else {
    am.push({ id: 'am-cleanse', text: 'Light gentle cleanser or warm water rinse' });
  }

  // AM hydrating / barrier
  if (skinType === 'dry' || skinType === 'sensitive' || concerns.includes('dehydration')) {
    am.push({ id: 'am-moist', text: 'Barrier cream with Ceramides or Panthenol' });
  } else if (skinType === 'oily') {
    am.push({ id: 'am-moist', text: 'Lightweight oil-free gel moisturizer' });
  } else {
    am.push({ id: 'am-moist', text: 'Lightweight gel-cream moisturizer' });
  }

  // AM targeted
  if (concerns.includes('redness') || concerns.includes('darkmarks')) {
    am.push({ id: 'am-nia', text: 'Niacinamide 5–10% serum (calms redness, fades marks)' });
  }
  if (concerns.includes('darkmarks')) {
    am.push({ id: 'am-vitc', text: 'Vitamin C serum before SPF (optional, brightening)' });
  }

  // AM SPF always
  am.push({
    id: 'am-spf',
    text:
      skinType === 'sensitive'
        ? 'Mineral broad-spectrum SPF 50 (2 finger lengths)'
        : 'Broad-spectrum SPF 50 (2 finger lengths)',
  });

  // ---------- PM base ----------
  if (skinType === 'dry' || skinType === 'sensitive') {
    pm.push({ id: 'pm-cleanse', text: 'Gentle cream cleanser — no double cleanse needed' });
  } else {
    pm.push({ id: 'pm-cleanse', text: 'Double-cleanse gently if SPF or makeup was applied' });
  }

  // PM targeted — acne / texture
  if (concerns.includes('acne')) {
    pm.push({
      id: 'pm-bha',
      text: 'Salicylic Acid 2% (2–3x per week) on congested areas only',
    });
  }
  if (concerns.includes('finelines')) {
    pm.push({
      id: 'pm-retinol',
      text: 'Retinol 0.2–0.5% (start 2x per week, never same night as BHA)',
    });
  }
  if (concerns.includes('darkmarks')) {
    pm.push({
      id: 'pm-tone',
      text: 'Targeted tone corrector on post-blemish marks (if tolerated)',
    });
  }

  // PM repair
  pm.push({
    id: 'pm-repair',
    text:
      skinType === 'dry' || concerns.includes('dehydration')
        ? 'Rich barrier-repair moisturizer on slightly damp skin'
        : 'Barrier-repair moisturizer (Ceramides / Panthenol)',
  });

  // Guardrails
  pm.push({
    id: 'pm-avoid',
    text: 'Avoid physical scrubs, picking, and layering too many new actives',
  });

  return { am, pm };
}

interface SavedState {
  skinType: SkinType;
  concerns: ConcernId[];
  checked: Record<string, boolean>;
  date: string;
}

function loadSaved(): SavedState | null {
  try {
    const raw = localStorage.getItem(ROUTINE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.date === todayKey()) return parsed;
    return null;
  } catch {
    return null;
  }
}

export default function RoutinePage() {
  const [skinType, setSkinType] = useState<SkinType>('combination');
  const [concerns, setConcerns] = useState<ConcernId[]>(['acne', 'redness']);
  const [built, setBuilt] = useState<BuiltRoutine | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  // Restore from today's saved state
  useEffect(() => {
    const saved = loadSaved();
    if (saved) {
      setSkinType(saved.skinType);
      setConcerns(saved.concerns);
      setChecked(saved.checked);
      setBuilt(buildRoutine(saved.skinType, saved.concerns));
    }
  }, []);

  // Persist whenever user changes
  useEffect(() => {
    if (!built) return;
    const state: SavedState = {
      skinType,
      concerns,
      checked,
      date: todayKey(),
    };
    try {
      localStorage.setItem(ROUTINE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [built, skinType, concerns, checked]);

  const toggleConcern = (id: ConcernId) => {
    setConcerns((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const generate = () => {
    setChecked({});
    setBuilt(buildRoutine(skinType, concerns));
  };

  const toggleStep = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetToday = () => {
    setChecked({});
  };

  const progress = useMemo(() => {
    if (!built) return { done: 0, total: 0, pct: 0 };
    const all = [...built.am, ...built.pm];
    const done = all.filter((s) => checked[s.id]).length;
    return {
      done,
      total: all.length,
      pct: all.length ? Math.round((done / all.length) * 100) : 0,
    };
  }, [built, checked]);

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
            Routine Builder
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] max-w-2xl">
            Build a routine{' '}
            <span className="font-serif-italic font-normal text-[#0F3D2E]">
              that fits you.
            </span>
          </h1>
          <p className="text-neutral-600 mt-4 max-w-xl text-base sm:text-lg">
            Pick your skin type and concerns, and GlowDx will generate a simple AM + PM checklist.
            Check steps off as you go — progress resets each day.
          </p>
        </div>
      </section>

      {/* Builder */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: selections */}
          <div className="lg:col-span-5 space-y-6">
            {/* Skin type */}
            <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
                Step 1 · Skin Type
              </p>
              <div className="flex flex-wrap gap-2">
                {SKIN_TYPES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSkinType(s.id)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer border ${
                      skinType === s.id
                        ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white'
                        : 'bg-white border-black/[0.08] text-neutral-600 hover:border-[#0F3D2E]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Concerns */}
            <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
                Step 2 · Concerns (multi-select)
              </p>
              <div className="flex flex-wrap gap-2">
                {CONCERNS.map((c) => {
                  const active = concerns.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleConcern(c.id)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer border ${
                        active
                          ? 'bg-[#FF5A36] border-[#FF5A36] text-white'
                          : 'bg-white border-black/[0.08] text-neutral-600 hover:border-[#FF5A36]/60'
                      }`}
                    >
                      {active ? '✓ ' : ''}
                      {c.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-neutral-500 mt-3">
                Pick 1–3 concerns for the cleanest routine.
              </p>
            </div>

            {/* Generate */}
            <button
              onClick={generate}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-6 py-4 rounded-full transition shadow-lg shadow-[#FF5A36]/20 cursor-pointer"
            >
              {built ? 'Rebuild My Routine' : 'Build My Routine'} →
            </button>

            <p className="text-[11px] text-neutral-500 leading-relaxed">
              ⚠️ For cosmetic reference only. Introduce one new active at a time and patch test on
              a small area first.
            </p>
          </div>

          {/* RIGHT: generated routine */}
          <div className="lg:col-span-7">
            {!built ? (
              <div className="rounded-3xl border border-dashed border-black/15 bg-[#FAF9F6] p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-[#E6F4EA] text-[#0F3D2E] flex items-center justify-center text-2xl mx-auto mb-4">
                  ✦
                </div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight mb-2">
                  Your routine will appear here
                </h2>
                <p className="text-sm text-neutral-600 max-w-sm mx-auto">
                  Select your skin type and concerns on the left, then tap{' '}
                  <strong>Build My Routine</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Progress */}
                <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-1">
                        Today · {new Date().toLocaleDateString()}
                      </p>
                      <h3 className="font-display text-xl font-extrabold tracking-tight">
                        Daily progress
                      </h3>
                    </div>
                    <span className="font-display text-2xl font-extrabold text-[#0F3D2E]">
                      {progress.pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border border-black/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0F3D2E] to-[#FF5A36] transition-all duration-500"
                      style={{ width: `${progress.pct}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-neutral-500">
                    <span>
                      {progress.done} of {progress.total} steps completed
                    </span>
                    <button
                      onClick={resetToday}
                      className="font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
                    >
                      Reset today
                    </button>
                  </div>
                </div>

                {/* AM */}
                <RoutineBlock title="Morning Ritual" subtitle="AM" steps={built.am} checked={checked} onToggle={toggleStep} accent="green" />

                {/* PM */}
                <RoutineBlock title="Evening Ritual" subtitle="PM" steps={built.pm} checked={checked} onToggle={toggleStep} accent="coral" />

                <div className="rounded-2xl border border-black/[0.06] bg-[#FAF9F6] px-5 py-4 text-xs text-neutral-600">
                  💡 Progress is saved for today only. Come back tomorrow for a fresh checklist.
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function RoutineBlock({
  title,
  subtitle,
  steps,
  checked,
  onToggle,
  accent,
}: {
  title: string;
  subtitle: string;
  steps: RoutineStep[];
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  accent: 'green' | 'coral';
}) {
  const doneCount = steps.filter((s) => checked[s.id]).length;

  return (
    <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full ${
              accent === 'green'
                ? 'bg-[#E6F4EA] text-[#0F3D2E]'
                : 'bg-[#FFF0EC] text-[#C43E22]'
            }`}
          >
            {subtitle}
          </span>
          <h3 className="font-display text-xl font-extrabold tracking-tight">{title}</h3>
        </div>
        <span className="text-xs font-mono text-neutral-500">
          {doneCount}/{steps.length}
        </span>
      </div>

      <ul className="space-y-3">
        {steps.map((s) => {
          const isDone = !!checked[s.id];
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onToggle(s.id)}
                className={`w-full text-left flex items-start gap-3 rounded-2xl border p-3.5 transition cursor-pointer ${
                  isDone
                    ? 'bg-white border-[#0F3D2E]/30'
                    : 'bg-white border-black/[0.06] hover:border-[#0F3D2E]/40'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition ${
                    isDone
                      ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white'
                      : 'border-neutral-300 text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span
                  className={`text-sm leading-relaxed ${
                    isDone ? 'text-neutral-400 line-through' : 'text-neutral-800'
                  }`}
                >
                  {s.text}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}