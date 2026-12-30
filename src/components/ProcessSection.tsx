import { ArrowRight } from 'lucide-react';
import { TONE_STYLES, WORK_PROCESS } from '../data/portfolioData';

export function ProcessSection() {
  return (
    <section id="process" className="bg-[#0F172A] text-white">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#38BDF8]">Simple Work Process</p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-white text-balance">
              Four straightforward steps from idea to live web or mobile app
            </h2>
          </div>
          <a
            href="#contact"
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#3B82F6] lg:self-end"
          >
            Start Step 01
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORK_PROCESS.map((step) => {
            const tone = TONE_STYLES[step.tone];
            return (
              <article
                key={step.number}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-mono text-sm font-bold text-white tabular-nums ${tone.bgStrong}`}
                  >
                    {step.number}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{step.summary}</p>
                </div>

                <p className="mt-6 border-t border-white/10 pt-3.5 text-xs font-medium text-slate-400">
                  Outcome: <span className="text-white">{step.outcome}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
