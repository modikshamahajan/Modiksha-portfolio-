import { ArrowDownRight, ArrowRight, FileText } from 'lucide-react';
import { MARQUEE_ITEMS, PROFILE, PROOF_ITEMS, TONE_STYLES } from '../data/portfolioData';
import { HeroDeviceShowcase } from './DeviceShowcase';

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume }: HeroProps) {
  return (
    <section
      id="top"
      className="border-b border-[#E2E8F0] bg-gradient-to-b from-[#EFF6FF]/65 via-[#FAFBFD] to-[#FAFBFD]"
    >
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-14 lg:px-8 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-medium text-[#2563EB]">
              {PROFILE.title}
              <span aria-hidden="true" className="mx-2 text-[#94A3B8]">
                ·
              </span>
              <span className="text-[#475569]">Bengaluru, India</span>
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.45rem,4.5vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0F172A] text-balance">
              {PROFILE.heroHeadline}
            </h1>

            <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[#475569] sm:text-[17px]">
              {PROFILE.heroLead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1D4ED8]"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#projects"
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                Best 3 Projects
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex min-h-[46px] items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#475569] whitespace-nowrap shrink-0 underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#0F172A] hover:decoration-[#0F172A]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Preview CV
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroDeviceShowcase />
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {PROOF_ITEMS.map((item) => {
            const tone = TONE_STYLES[item.tone];
            return (
              <div key={item.value} className="min-w-0">
                <p
                  className={`font-display text-2xl font-bold tracking-tight tabular-nums ${tone.text}`}
                >
                  {item.value}
                </p>
                <p className="mt-1 text-sm leading-snug text-[#475569]">{item.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="marquee-wrapper overflow-hidden border-t border-[#0F172A]/10 bg-[#0F172A] py-3.5"
        aria-label="Core technical capabilities"
      >
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-8 pr-8 text-sm font-medium text-slate-200"
            >
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span aria-hidden="true" className="text-[#38BDF8]">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
