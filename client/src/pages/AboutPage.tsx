export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
            About GlowDx
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] max-w-2xl">
            Honest skin science,{' '}
            <span className="font-serif-italic font-normal text-[#0F3D2E]">
              explained.
            </span>
          </h1>
          <p className="text-neutral-600 mt-4 max-w-xl text-base sm:text-lg">
            GlowDx is a free, browser-based cosmetic skin reading tool. Here is exactly how it
            works, what it can and cannot do, and the principles we build it on.
          </p>
        </div>
      </section>

      {/* How it works pipeline */}
      <section className="py-14 sm:py-20 border-b border-black/[0.07]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
              Methodology
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              How a reading is generated.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                n: '01',
                t: 'Local preview',
                d: 'Your browser creates a temporary local preview URL. The portrait never leaves your device until you start the scan.',
              },
              {
                n: '02',
                t: 'Compress & send',
                d: 'The image is compressed in memory and sent once to the analysis endpoint. No permanent server storage.',
              },
              {
                n: '03',
                t: 'Vision AI reading',
                d: 'A vision model inspects texture, pores, redness, tone, and hydration, and returns a structured JSON dossier.',
              },
              {
                n: '04',
                t: 'Structured dossier',
                d: 'Skin type, 0–100 vitality score, concern severity with confidence %, and a tailored AM/PM ritual.',
              },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6"
              >
                <span className="font-display text-4xl font-extrabold text-[#0F3D2E]/20 block mb-3">
                  {s.n}
                </span>
                <h3 className="font-display text-lg font-bold mb-1.5">{s.t}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-14 sm:py-20 border-b border-black/[0.07] bg-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
              Trust Principles
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              Built on transparency, not trends.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                t: 'Transparency',
                d: 'Every detected concern shows its severity (1–5) and confidence %. No hidden beauty score, no vague claims.',
              },
              {
                t: 'Evidence-Led',
                d: 'Routines use studied actives — Salicylic Acid, Niacinamide, Ceramides, Panthenol, Broad-Spectrum SPF.',
              },
              {
                t: 'Zero Friction',
                d: 'No signup, no paywall, no email wall. Upload one portrait and get a structured reading.',
              },
              {
                t: 'Private by Default',
                d: 'No account, no server gallery. Scan history and routine progress stay in your browser localStorage.',
              },
            ].map((p) => (
              <div
                key={p.t}
                className="rounded-3xl border border-black/[0.08] bg-white p-6"
              >
                <div className="w-8 h-1 bg-[#FF5A36] rounded-full mb-4" />
                <h3 className="font-display text-xl font-bold mb-2">{p.t}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Limitations */}
      <section className="py-14 sm:py-20 border-b border-black/[0.07]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
              Limitations
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight mb-4">
              What GlowDx cannot do.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Honesty matters more than hype. A single photo cannot replace a dermatologist's
              in-person exam, dermoscopy, or clinical history.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {[
              'It cannot diagnose acne, rosacea, eczema, psoriasis, dermatitis, or any medical condition.',
              'Lighting, angle, filters, makeup, and compression can change the reading.',
              'Two photos of the same person may return slightly different results.',
              'It does not replace a dermatologist for persistent, painful, or severe symptoms.',
              'It is not an emergency service.',
            ].map((l) => (
              <div
                key={l}
                className="flex items-start gap-3 rounded-2xl border border-black/[0.08] bg-[#FAF9F6] p-4"
              >
                <span className="w-5 h-5 rounded-full bg-[#FF5A36]/15 text-[#FF5A36] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  !
                </span>
                <span className="text-sm text-neutral-700 leading-relaxed">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0B1210] text-white px-6 py-14 sm:px-14 sm:py-20 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#FF5A36]/20 blur-[100px]" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#FF5A36] mb-4">
                Ready?
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight max-w-2xl mx-auto mb-4">
                Run your first{' '}
                <span className="font-serif-italic font-normal text-[#FF5A36]">
                  reading.
                </span>
              </h2>
              <p className="text-white/70 max-w-md mx-auto mb-8 text-sm sm:text-base">
                One portrait. Instant clarity. No sign-up, no payment, no fluff.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="#scanner"
                  className="bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-7 py-3.5 rounded-full transition shadow-lg shadow-[#FF5A36]/25"
                >
                  Scan My Skin Now →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}