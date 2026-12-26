import { useState } from 'react';

type SkinTypeId = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';

interface SkinTypeInfo {
  id: SkinTypeId;
  name: string;
  tagline: string;
  desc: string;
  signs: string[];
  careFocus: { label: string; text: string }[];
  actives: string[];
  avoid: string[];
  image: string;
}

const SKIN_TYPES: SkinTypeInfo[] = [
  {
    id: 'oily',
    name: 'Oily',
    tagline: 'Shiny T-zone · visible pores · frequent breakouts',
    desc: 'Produces more sebum than average across the forehead, nose and cheeks. Pores look more visible and makeup can slide by midday — but oily skin also tends to age more slowly and stay better hydrated.',
    signs: [
      'Shine appears within 1–2 hours of cleansing',
      'Enlarged or visible pores around nose and cheeks',
      'Frequent blackheads, clogged pores or pimples',
      'Makeup tends to break down faster',
    ],
    careFocus: [
      { label: 'AM', text: 'Gentle non-stripping cleanse · lightweight gel moisturizer · SPF 50' },
      { label: 'PM', text: 'Double-cleanse if SPF applied · BHA or niacinamide · lightweight repair' },
    ],
    actives: ['Salicylic Acid 2%', 'Niacinamide 10%', 'Benzoyl Peroxide (spot)', 'SPF 50 gel'],
    avoid: ['Heavy occlusive creams', 'Over-washing / harsh scrubs', 'Alcohol-heavy toners'],
    image:
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'dry',
    name: 'Dry',
    tagline: 'Tight after washing · flaky patches · dull finish',
    desc: 'Produces less sebum and often has a weaker moisture barrier. Skin feels tight soon after cleansing, looks dull, and can show fine flakiness around the cheeks, mouth or jawline.',
    signs: [
      'Tight or uncomfortable after washing',
      'Flaking or rough patches',
      'Pores barely visible',
      'Fine lines appear faster around dry areas',
    ],
    careFocus: [
      { label: 'AM', text: 'Creamy or milk cleanser · hydrating serum · rich moisturizer · SPF 50' },
      { label: 'PM', text: 'Gentle cleanse · ceramide cream · occlusive layer on dry patches' },
    ],
    actives: ['Ceramides', 'Panthenol (B5)', 'Glycerin', 'Squalane', 'Hyaluronic Acid'],
    avoid: ['Foaming / stripping cleansers', 'High-strength acids daily', 'Alcohol-based products'],
    image:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'combination',
    name: 'Combination',
    tagline: 'Oily T-zone · normal-to-dry cheeks',
    desc: 'A mix of both: forehead, nose and chin (T-zone) behave oily, while cheeks and outer face feel normal, dry or sensitive. Very common and often changes with climate and season.',
    signs: [
      'Shine on forehead / nose by midday',
      'Cheeks feel normal or slightly tight',
      'Occasional breakouts in T-zone only',
      'Different skin feels across one face',
    ],
    careFocus: [
      { label: 'AM', text: 'Gentle cleanse · light gel-cream · SPF 50 (matte finish)' },
      { label: 'PM', text: 'Double cleanse · BHA on T-zone only · moisturizer on dry cheeks' },
    ],
    actives: ['Niacinamide 10%', 'Salicylic Acid 2% (T-zone)', 'Ceramides', 'SPF 50 lightweight'],
    avoid: ['One heavy product all over', 'High-strength acid daily', 'Over-cleansing cheeks'],
    image:
      'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'normal',
    name: 'Normal',
    tagline: 'Balanced oil · calm barrier · consistent tone',
    desc: 'Rare but achievable: sebum production is balanced, barrier is healthy, and skin rarely reacts or flakes. Pores are small and breakouts are occasional rather than constant.',
    signs: [
      'Little shine and little tightness',
      'Pores barely visible',
      'Rare breakouts or redness',
      'Comfortable after cleansing',
    ],
    careFocus: [
      { label: 'AM', text: 'Rinse or gentle cleanse · light moisturizer · SPF 50' },
      { label: 'PM', text: 'Gentle cleanse · antioxidant serum (optional) · moisturizer' },
    ],
    actives: ['Niacinamide', 'Vitamin C', 'Ceramides', 'SPF 50'],
    avoid: ['Over-treating when nothing is wrong', 'Daily strong acids'],
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'sensitive',
    name: 'Sensitive',
    tagline: 'Reacts fast · stings easily · flushes with heat',
    desc: 'The barrier is easily stressed. Skin can sting, flush, itch, or break out after new products, weather changes, heat, or fragrance. It may look oily on the surface while actually being dehydrated.',
    signs: [
      'Stinging or burning after products',
      'Frequent redness or flushing',
      'Reacts to fragrance or new products',
      'Tight + oily at the same time',
    ],
    careFocus: [
      { label: 'AM', text: 'Rinse with water or gentle cleanser · barrier cream · mineral SPF 50' },
      { label: 'PM', text: 'One gentle cleanse · ceramide / panthenol repair · no actives until calm' },
    ],
    actives: ['Ceramides', 'Panthenol', 'Centella (Cica)', 'Mineral SPF'],
    avoid: ['Fragrance', 'Essential oils', 'Physical scrubs', 'High-strength acids & retinoids'],
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
  },
];

export default function SkinTypePage() {
  const [active, setActive] = useState<SkinTypeId>('oily');
  const current = SKIN_TYPES.find((s) => s.id === active) || SKIN_TYPES[0];

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
            Skin Type Guide
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] max-w-2xl">
            Know your base{' '}
            <span className="font-serif-italic font-normal text-[#0F3D2E]">
              skin type.
            </span>
          </h1>
          <p className="text-neutral-600 mt-4 max-w-xl text-base sm:text-lg">
            Your skin type is the foundation of every routine. GlowDx detects your skin type from
            your portrait — this page explains what each type means and how to care for it.
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="sticky top-16 z-30 border-b border-black/[0.07] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex gap-2 overflow-x-auto py-4">
            {SKIN_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer border ${
                  active === t.id
                    ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white shadow-sm'
                    : 'bg-[#FAF9F6] border-black/[0.08] text-neutral-600 hover:border-[#0F3D2E] hover:text-[#0B1210]'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active type panel */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left visual + quick summary */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] overflow-hidden shadow-[0_20px_50px_-30px_rgba(11,18,16,0.25)]">
                <div className="relative h-64 sm:h-72 overflow-hidden bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
                  <img
                    src={current.image}
                    alt={current.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8A68] mb-1">
                      Skin Type
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                      {current.name}
                    </h2>
                    <p className="text-xs text-white/75 mt-1">{current.tagline}</p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <p className="text-sm text-neutral-700 leading-relaxed">{current.desc}</p>

                  <div className="rounded-2xl bg-white border border-black/[0.06] p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400 mb-2">
                      How to recognize it
                    </span>
                    <ul className="space-y-2">
                      {current.signs.map((s) => (
                        <li key={s} className="flex items-start gap-2 text-xs text-neutral-700">
                          <span className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            ✓
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Right details */}
            <div className="lg:col-span-7 space-y-6">
              {/* Care focus */}
              <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-4">
                  Care Focus
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {current.careFocus.map((c) => (
                    <div key={c.label} className="rounded-2xl bg-white border border-black/[0.06] p-4">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#0F3D2E] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full mb-2">
                        {c.label}
                      </span>
                      <p className="text-sm text-neutral-700 leading-relaxed">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended actives + avoid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F3D2E] mb-4">
                    ✓ Look for
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {current.actives.map((a) => (
                      <span
                        key={a}
                        className="bg-white text-[#0F3D2E] text-xs font-semibold px-2.5 py-1 rounded-full border border-black/[0.06]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-[#FF5A36]/25 bg-[#FFF0EC] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C43E22] mb-4">
                    ⚠ Avoid
                  </p>
                  <ul className="space-y-2">
                    {current.avoid.map((a) => (
                      <li key={a} className="text-xs text-[#5A2216] flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36] shrink-0 mt-1.5" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick comparison grid */}
      <section className="border-t border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
              Quick Comparison
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              All 5 skin types side by side.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKIN_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActive(t.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`text-left rounded-3xl border bg-white p-6 transition-all duration-300 cursor-pointer ${
                  active === t.id
                    ? 'border-[#0F3D2E] shadow-[0_16px_36px_-24px_rgba(15,61,46,0.35)]'
                    : 'border-black/[0.08] hover:border-[#0F3D2E]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-xl font-bold text-[#0B1210]">{t.name}</h3>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                    {active === t.id ? 'Viewing' : 'View →'}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">{t.tagline}</p>
                <div className="mt-4 pt-3 border-t border-black/[0.06] flex flex-wrap gap-1.5">
                  {t.actives.slice(0, 2).map((a) => (
                    <span
                      key={a}
                      className="text-[10px] font-semibold bg-[#E6F4EA] text-[#0F3D2E] px-2 py-0.5 rounded-full"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </button>
            ))}

            {/* CTA card to scan */}
            <div className="rounded-3xl border border-black/[0.08] bg-[#0F3D2E] text-white p-6 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8A68] mb-2">
                  Not sure?
                </p>
                <h3 className="font-display text-xl font-bold mb-2">
                  Let GlowDx detect it for you.
                </h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Upload one portrait and get your skin type automatically alongside concern
                  severity and a routine.
                </p>
              </div>
              <a
                href="#scanner"
                className="mt-5 inline-flex items-center justify-center gap-2 bg-[#FF5A36] hover:bg-[#E04826] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition"
              >
                Run Free Scan →
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}