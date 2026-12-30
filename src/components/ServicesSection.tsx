import { ArrowRight, Code2, Rocket, Smartphone, Wrench } from 'lucide-react';
import { SERVICES, TONE_STYLES } from '../data/portfolioData';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const SERVICE_ICONS = [Smartphone, Rocket, Code2, Wrench];

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section id="services" className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#0F766E]">Services I Offer</p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#0F172A] text-balance">
              Everything you need to build, launch, and improve web &amp; mobile apps
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#475569]">
            Clear deliverables for responsive web applications, React Native mobile builds, store
            deployments, and ongoing improvements.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map((service, index) => {
            const tone = TONE_STYLES[service.tone];
            const Icon = SERVICE_ICONS[index] ?? Smartphone;
            return (
              <article
                key={service.number}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-6 transition-all duration-200 hover:border-[#CBD5E1] hover:bg-white hover:shadow-sm sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tone.bgSoft} ${tone.text}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className={`font-mono text-sm font-semibold tabular-nums ${tone.text}`}>
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[#0F172A]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                  <p className="text-xs font-medium text-[#64748B]">
                    {service.deliverables.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 ${tone.text}`}
                  >
                    Ask about this
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
