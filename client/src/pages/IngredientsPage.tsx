import { useMemo, useState } from 'react';

interface Ingredient {
  id: string;
  name: string;
  category: 'acne' | 'redness' | 'pigmentation' | 'barrier' | 'uv';
  categoryLabel: string;
  target: string;
  role: string;
  ph: string;
  timing: string;
  pairsWith: string[];
  avoidWith: string;
  image: string;
  concernMatches: string[];
}

const INGREDIENTS: Ingredient[] = [
  {
    id: 'salicylic',
    name: 'Salicylic Acid 2%',
    category: 'acne',
    categoryLabel: 'Acne',
    target: 'Acne, Breakouts & Oiliness',
    role: 'Oil-soluble beta-hydroxy acid that penetrates pores to dissolve sebum, clear dead skin cells, and reduce visible congestion without stripping the barrier.',
    ph: 'pH 3.2 – 3.8',
    timing: 'PM · 2–3x per week',
    pairsWith: ['Niacinamide', 'Vitamin B5 & Ceramides', 'SPF 50'],
    avoidWith: 'Retinoids / Benzoyl Peroxide in the same layer',
    image:
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Acne & Congestion', 'Oiliness', 'Blackheads', 'Clogged pores'],
  },
  {
    id: 'niacinamide',
    name: 'Niacinamide 10%',
    category: 'redness',
    categoryLabel: 'Redness',
    target: 'Acne Marks, Redness & Oily Skin',
    role: 'Vitamin B3 derivative that regulates sebum, strengthens the skin barrier, reduces redness, and gradually fades post-blemish dark spots.',
    ph: 'pH 5.0 – 6.5',
    timing: 'AM / PM · Daily',
    pairsWith: ['SPF 50', 'Salicylic Acid (alternate)', 'Ceramides'],
    avoidWith: 'High-strength Vitamin C (can be layered 15 min apart)',
    image:
      'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Post-Inflammatory Redness', 'Acne Marks', 'Oily Skin', 'Barrier'],
  },
  {
    id: 'b5',
    name: 'Vitamin B5 & Ceramides',
    category: 'barrier',
    categoryLabel: 'Barrier',
    target: 'Damaged Barrier & Dehydration',
    role: 'Replenishes intercellular lipids and binds moisture deeply to calm flakiness, tightness, and post-treatment sensitivity without feeling heavy.',
    ph: 'pH 5.0 – 5.8',
    timing: 'AM / PM · Daily',
    pairsWith: ['Niacinamide', 'SPF 50', 'All actives as recovery base'],
    avoidWith: 'Strong physical scrubs on the same day',
    image:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Dehydration', 'Flaking', 'Tightness', 'Sensitivity'],
  },
  {
    id: 'spf',
    name: 'Broad-Spectrum SPF 50',
    category: 'uv',
    categoryLabel: 'UV / SPF',
    target: 'UV Damage & Post-Acne Marks',
    role: 'Prevents UV-induced collagen breakdown and stops fresh acne marks from darkening into stubborn post-inflammatory hyperpigmentation.',
    ph: 'pH 5.5 – 6.5',
    timing: 'AM · Every Morning',
    pairsWith: ['Niacinamide', 'Vitamin B5', 'Any evening routine'],
    avoidWith: 'Skipping on cloudy days',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['UV Damage', 'Dark Marks', 'Pigmentation', 'Photo-aging'],
  },
  {
    id: 'vitc',
    name: 'Vitamin C 10–15%',
    category: 'pigmentation',
    categoryLabel: 'Pigmentation',
    target: 'Dullness, Uneven Tone & Dark Spots',
    role: 'Potent antioxidant that brightens dull skin, supports collagen, and gradually improves uneven pigmentation when used consistently in the morning.',
    ph: 'pH 2.5 – 3.5',
    timing: 'AM · Before SPF',
    pairsWith: ['SPF 50', 'Vitamin E', 'Ferulic Acid'],
    avoidWith: 'Direct layering with high-strength Niacinamide (space 15 min)',
    image:
      'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Dullness', 'Uneven Tone', 'Dark Spots', 'Antioxidant defense'],
  },
  {
    id: 'retinol',
    name: 'Retinol 0.2–0.5%',
    category: 'pigmentation',
    categoryLabel: 'Pigmentation',
    target: 'Fine Lines, Texture & Post-Acne Marks',
    role: 'Vitamin A derivative that accelerates surface renewal and stimulates collagen — improving texture, fine lines, and stubborn post-blemish marks over time.',
    ph: 'pH 5.0 – 6.0',
    timing: 'PM · 2–3x per week (start slow)',
    pairsWith: ['Ceramides', 'SPF 50 (next morning)'],
    avoidWith: 'BHA / AHA / Benzoyl Peroxide in the same routine night',
    image:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Fine Lines', 'Uneven Texture', 'Acne Marks', 'Photo-aging'],
  },
  {
    id: 'centella',
    name: 'Centella Asiatica (Cica)',
    category: 'redness',
    categoryLabel: 'Redness',
    target: 'Reactive, Flushed & Sensitive Skin',
    role: 'Soothing botanical extract that calms visible redness, supports barrier recovery, and helps reactive skin tolerate active ingredients better.',
    ph: 'pH 5.0 – 6.5',
    timing: 'AM / PM · As needed',
    pairsWith: ['Ceramides', 'Panthenol', 'Niacinamide'],
    avoidWith: 'Layering with strong essential oil blends',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Redness', 'Sensitivity', 'Barrier support', 'Post-procedure calm'],
  },
  {
    id: 'aha',
    name: 'Lactic Acid 5–10%',
    category: 'acne',
    categoryLabel: 'Acne',
    target: 'Rough Texture, Dullness & Mild Congestion',
    role: 'Gentle alpha-hydroxy acid that loosens dead surface cells, smooths rough texture, and boosts brightness — milder than glycolic for most skin types.',
    ph: 'pH 3.5 – 4.0',
    timing: 'PM · 1–2x per week',
    pairsWith: ['Ceramides', 'SPF 50'],
    avoidWith: 'Retinol or BHA on the same night',
    image:
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80',
    concernMatches: ['Rough Texture', 'Dullness', 'Mild Congestion', 'Uneven Tone'],
  },
];

type FilterId = 'all' | Ingredient['category'];

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'acne', label: 'Acne' },
  { id: 'redness', label: 'Redness' },
  { id: 'pigmentation', label: 'Pigmentation' },
  { id: 'barrier', label: 'Barrier' },
  { id: 'uv', label: 'UV / SPF' },
];

export default function IngredientsPage() {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INGREDIENTS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INGREDIENTS.filter((i) => {
      const matchesFilter = filter === 'all' || i.category === filter;
      const matchesQuery =
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.target.toLowerCase().includes(q) ||
        i.role.toLowerCase().includes(q) ||
        i.categoryLabel.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  const selected =
    filtered.find((i) => i.id === selectedId) || filtered[0] || null;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
            Ingredient Library
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] max-w-2xl">
            Learn the actives{' '}
            <span className="font-serif-italic font-normal text-[#0F3D2E]">
              that matter.
            </span>
          </h1>
          <p className="text-neutral-600 mt-4 max-w-xl text-base sm:text-lg">
            Search or filter clinically studied skincare ingredients by concern. Each entry shows
            how it works, ideal pH, timing, what pairs safely, and what to avoid mixing.
          </p>
        </div>
      </section>

      {/* Search + filters */}
      <div className="sticky top-16 z-30 border-b border-black/[0.07] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ingredients, e.g. salicylic, redness, barrier…"
                className="w-full rounded-full border border-black/[0.1] bg-[#FAF9F6] pl-11 pr-4 py-2.5 text-sm text-[#0B1210] outline-none focus:border-[#0F3D2E] transition"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">
                ⌕
              </span>
            </div>
            <span className="text-xs font-mono text-neutral-500 shrink-0">
              {filtered.length} / {INGREDIENTS.length} shown
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer border ${
                  filter === f.id
                    ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white'
                    : 'bg-[#FAF9F6] border-black/[0.08] text-neutral-600 hover:border-[#0F3D2E]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/15 p-12 text-center">
              <p className="text-sm text-neutral-600 mb-4">
                No ingredients match “{query}”.
              </p>
              <button
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="text-sm font-semibold text-[#0F3D2E] underline underline-offset-2 cursor-pointer"
              >
                Reset search & filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: list of cards */}
              <div className="lg:col-span-6 space-y-4">
                {filtered.map((item) => {
                  const isSelected = selected?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left rounded-3xl border p-4 sm:p-5 transition-all duration-300 cursor-pointer flex flex-col sm:flex-row gap-5 items-stretch sm:items-center ${
                        isSelected
                          ? 'border-[#0F3D2E] bg-[#FAF9F6] shadow-[0_16px_36px_-24px_rgba(15,61,46,0.45)]'
                          : 'border-black/[0.08] bg-white hover:border-[#0F3D2E]/50 hover:bg-[#FAF9F6]/60'
                      }`}
                    >
                      <div className="relative w-full sm:w-28 h-28 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-[#0F3D2E] text-white'
                                : 'bg-[#E6F4EA] text-[#0F3D2E]'
                            }`}
                          >
                            {item.categoryLabel}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400">
                            {item.ph}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-extrabold text-[#0B1210] mb-0.5">
                          {item.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#FF5A36] mb-1">
                          {item.target}
                        </p>
                        <p className="text-xs text-neutral-600 line-clamp-2">{item.role}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: selected detail */}
              <div className="lg:col-span-6 lg:sticky lg:top-40">
                {selected && <IngredientDetail item={selected} />}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Safety strip */}
      <section className="border-t border-black/[0.07] bg-[#FAF9F6] py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-600">
          <span>
            💡 <strong>Golden rule:</strong> introduce one new active at a time, patch-test first,
            and always keep a barrier moisturizer + SPF in your routine.
          </span>
          <a
            href="#faq"
            onClick={() => {
              window.location.reload();
            }}
            className="font-semibold text-[#0F3D2E] underline underline-offset-2"
          >
            Read safety FAQ →
          </a>
        </div>
      </section>
    </div>
  );
}

function IngredientDetail({ item }: { item: Ingredient }) {
  return (
    <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] overflow-hidden shadow-[0_24px_60px_-30px_rgba(11,18,16,0.25)]">
      {/* Header image */}
      <div className="relative h-60 sm:h-72 overflow-hidden bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-85"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="bg-white/95 text-[#0F3D2E] text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm">
            {item.categoryLabel}
          </span>
          <span className="bg-black/65 backdrop-blur-md text-white text-[11px] font-mono px-3 py-1.5 rounded-full border border-white/20">
            {item.ph}
          </span>
        </div>

        <div className="absolute bottom-4 left-5 right-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF8A68] mb-1">
            {item.target}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            {item.name}
          </h3>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">{item.role}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white border border-black/[0.06] p-3.5">
            <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">
              Best Timing
            </span>
            <span className="text-sm font-semibold text-[#0F3D2E]">{item.timing}</span>
          </div>
          <div className="rounded-2xl bg-white border border-black/[0.06] p-3.5">
            <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">
              Ideal pH
            </span>
            <span className="text-sm font-mono font-semibold text-[#0B1210]">{item.ph}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#E6F4EA] p-4">
          <span className="block text-[10px] uppercase tracking-wider text-[#0F3D2E] font-bold mb-2">
            ✓ Pairs safely with
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.pairsWith.map((p) => (
              <span
                key={p}
                className="bg-white text-[#0F3D2E] text-xs font-semibold px-2.5 py-1 rounded-full"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFF0EC] border border-[#FF5A36]/20 p-4">
          <span className="block text-[10px] uppercase tracking-wider text-[#C43E22] font-bold mb-1">
            ⚠ Avoid mixing directly with
          </span>
          <p className="text-xs sm:text-sm font-medium text-[#5A2216]">{item.avoidWith}</p>
        </div>

        <div className="pt-2">
          <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-2">
            Matches these concerns
          </span>
          <div className="flex flex-wrap gap-1.5">
            {item.concernMatches.map((c) => (
              <span
                key={c}
                className="text-[11px] font-semibold bg-white border border-black/[0.06] text-neutral-600 px-2.5 py-1 rounded-full"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}