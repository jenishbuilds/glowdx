import { useState } from 'react';

type LegalTab = 'privacy' | 'terms' | 'disclaimer';

export default function LegalPage() {
  const [tab, setTab] = useState<LegalTab>('privacy');

  const tabs: { id: LegalTab; label: string; short: string }[] = [
    { id: 'privacy', label: 'Privacy Policy', short: 'How your photo & data are handled' },
    { id: 'terms', label: 'Terms of Use', short: 'Rules for using GlowDx' },
    { id: 'disclaimer', label: 'Medical Disclaimer', short: 'Cosmetic guidance, not diagnosis' },
  ];

  return (
    <div className="bg-white">
      {/* Page header */}
      <section className="border-b border-black/[0.07] bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
            Legal &amp; Trust
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] max-w-2xl">
            Clear rules.{' '}
            <span className="font-serif-italic font-normal text-[#0F3D2E]">
              No fine-print traps.
            </span>
          </h1>
          <p className="text-neutral-600 mt-4 max-w-xl text-base sm:text-lg">
            GlowDx is a free cosmetic skin-reading tool. Below is exactly how your portrait is
            handled, what you agree to when using the app, and the boundaries of what GlowDx can
            and cannot tell you.
          </p>
          <p className="text-xs text-neutral-400 mt-4">
            Last updated: February 2026 · Applies to the GlowDx web app and local clone.
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="sticky top-16 z-30 border-b border-black/[0.07] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex gap-2 overflow-x-auto py-4">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer border ${
                  tab === t.id
                    ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white shadow-sm'
                    : 'bg-[#FAF9F6] border-black/[0.08] text-neutral-600 hover:border-[#0F3D2E] hover:text-[#0B1210]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main content */}
          <div className="lg:col-span-8">
            {tab === 'privacy' && <PrivacyContent />}
            {tab === 'terms' && <TermsContent />}
            {tab === 'disclaimer' && <DisclaimerContent />}
          </div>

          {/* Side summary card */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-36 rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
                Quick Summary
              </p>
              <h3 className="font-display text-xl font-bold text-[#0B1210] mb-3">
                {tabs.find((t) => t.id === tab)?.label}
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed mb-5">
                {tabs.find((t) => t.id === tab)?.short}
              </p>

              <div className="space-y-3 border-t border-black/[0.08] pt-4 text-xs text-neutral-600">
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>No account or email required</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>Portrait preview stays in your browser</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>No permanent server-side gallery</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#FF5A36]/15 text-[#FF5A36] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    !
                  </span>
                  <span>Cosmetic reference only — not medical advice</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-black/[0.08] text-[11px] text-neutral-500 leading-relaxed">
                GlowDx uses third-party vision AI to analyze the compressed image you upload.
                By using the app you acknowledge that this image is sent to that AI provider for
                the single analysis request.
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               PRIVACY POLICY                               */
/* -------------------------------------------------------------------------- */
function PrivacyContent() {
  return (
    <div className="space-y-10">
      <Block
        title="1. What GlowDx does with your portrait"
        body="When you upload a portrait, your browser creates a local preview URL so you can see the image on screen. Only when you start an analysis is a compressed version of that image sent to our analysis endpoint, which forwards it to a third-party vision AI provider for the single purpose of generating your skin reading."
      />
      <Block
        title="2. What is stored"
        body="GlowDx does not maintain a server-side gallery or database of uploaded portraits. The compressed image is processed in memory for the single analysis request and discarded after the response. Your scan history (skin type, score, concern list) is stored only in your browser's localStorage unless you clear it."
      />
      <Block
        title="3. Third-party AI processing"
        body="To perform the analysis, GlowDx sends the compressed image and a text prompt to a third-party vision model (for example via an OpenAI-compatible provider such as OpenRouter). That provider processes the image according to its own terms and privacy policy. Do not upload images containing sensitive personal information you do not want processed by a third-party model."
      />
      <Block
        title="4. Cookies & local storage"
        body="GlowDx does not use advertising cookies or tracking pixels. We use browser localStorage to remember your dark mode preference, recent scans, and current page so the app feels consistent between visits. You can clear this at any time from your browser settings or the app's Clear Local History control."
      />
      <Block
        title="5. Your controls"
        body="You can clear your local scan history, remove any stored preference, and stop using GlowDx at any time. Since no account exists, there is no account to delete. If you self-host this clone, you control the backend and can disable third-party AI calls or replace them with your own local model."
      />
      <Block
        title="6. Contact"
        body="For privacy questions about this clone or deployment, contact the operator of the instance you are using. GlowDx itself is a cosmetic skin-reading tool and does not operate a public account system."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                TERMS OF USE                                */
/* -------------------------------------------------------------------------- */
function TermsContent() {
  return (
    <div className="space-y-10">
      <Block
        title="1. What GlowDx is"
        body="GlowDx is a free, browser-based cosmetic skin reading tool. It evaluates visible skin markers from a portrait and returns a structured skincare reading: skin type, concerns with severity and confidence, and a suggested AM/PM routine."
      />
      <Block
        title="2. What GlowDx is not"
        body="GlowDx is not a medical device, not a dermatologist, and not a diagnostic service. It does not diagnose, treat, cure, or prevent any disease. If you have persistent, painful, severe, or spreading skin symptoms, consult a qualified dermatologist or medical professional."
      />
      <Block
        title="3. Acceptable use"
        body="You agree to upload only portraits you have the right to use for analysis. Do not upload images of other people without their consent, images of minors without appropriate consent, or content intended to abuse, mislead, or overload the analysis endpoint."
      />
      <Block
        title="4. Free tier & availability"
        body="GlowDx is provided free of charge. Free AI provider tiers may be temporarily busy or rate-limited, which can cause analysis requests to fail. We may retry automatically or ask you to retry later. Features and availability may change without notice."
      />
      <Block
        title="5. No warranty"
        body="The service is provided 'as is' and 'as available'. We make no warranties about the accuracy, completeness, reliability, or suitability of any skin reading, concern list, or routine suggestion. Use your own judgment before changing any skincare routine."
      />
      <Block
        title="6. Limitation of liability"
        body="To the maximum extent permitted by law, GlowDx and its operators are not liable for any indirect, incidental, or consequential damages arising from use of the service, reliance on a reading, or inability to access the service."
      />
      <Block
        title="7. Changes to these terms"
        body="These terms may be updated as the product evolves. Continued use of GlowDx after changes means you accept the updated terms."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            MEDICAL DISCLAIMER                              */
/* -------------------------------------------------------------------------- */
function DisclaimerContent() {
  return (
    <div className="space-y-10">
      <div className="rounded-3xl border border-[#FF5A36]/30 bg-[#FFF0EC] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C43E22] mb-2">
          Important
        </p>
        <h3 className="font-display text-2xl font-extrabold text-[#0B1210] mb-3">
          GlowDx is cosmetic guidance only — not medical advice.
        </h3>
        <p className="text-sm sm:text-base text-[#5A2216] leading-relaxed">
          Every reading, skin score, concern severity, and routine suggestion generated by
          GlowDx is for educational and cosmetic reference only. It is not a diagnosis, not a
          treatment plan, and not a substitute for professional dermatological care.
        </p>
      </div>

      <Block
        title="1. Not a diagnosis"
        body="GlowDx cannot diagnose acne, rosacea, eczema, psoriasis, dermatitis, pigmentation disorders, infections, or any other medical skin condition. A concern shown in the report is a visual observation, not a clinical diagnosis."
      />
      <Block
        title="2. Model limitations"
        body="The analysis is generated by a vision AI model from a single photograph. Image lighting, angle, camera filters, makeup, image compression, and model variability can all affect results. Two different photos of the same person may produce different readings."
      />
      <Block
        title="3. Do not delay care"
        body="Never delay seeking professional medical advice, and never stop a prescribed treatment, because of something GlowDx reported. If you experience severe pain, spreading redness, swelling, fever, sudden breakouts, or signs of infection, contact a medical professional immediately."
      />
      <Block
        title="4. Patch test & gradual introduction"
        body="Before introducing any new skincare active (especially exfoliating acids, retinoids, benzoyl peroxide, or niacinamide), patch test on a small area and introduce products one at a time. If irritation occurs, stop use and consult a professional."
      />
      <Block
        title="5. Pregnancy, medication & special conditions"
        body="If you are pregnant, breastfeeding, taking medication, or managing a medical skin condition, consult a qualified dermatologist or doctor before following any routine or active ingredient suggestion from GlowDx."
      />
      <Block
        title="6. Emergency"
        body="GlowDx is not an emergency service. In case of a serious medical emergency, contact local emergency services immediately."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               REUSABLE BLOCK                               */
/* -------------------------------------------------------------------------- */
function Block({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-t border-black/[0.07] pt-6 first:border-t-0 first:pt-0">
      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1210] mb-3">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">{body}</p>
    </div>
  );
}