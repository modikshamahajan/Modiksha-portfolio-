import { Download, FileText, GraduationCap, MapPin } from 'lucide-react';
import { EDUCATION, LANGUAGES, PROFILE } from '../data/portfolioData';

interface AboutSectionProps {
  onOpenResume: () => void;
}

export function AboutSection({ onOpenResume }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="border-b border-[#E2E8F0] bg-gradient-to-br from-[#F0FDFA]/60 via-[#FAFBFD] to-[#EFF6FF]/60"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#B45309]">About Me</p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.55rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#0F172A] text-balance">
              {PROFILE.aboutHeading}
            </h2>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#334155]">
              {PROFILE.aboutIntro}
            </p>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-[#475569]">
              {PROFILE.aboutDetail}
            </p>

            <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#475569]">
              <MapPin className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              Based in {PROFILE.location} · Available for remote freelance work
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Preview CV
              </button>
              <a
                href={PROFILE.resumeUrl}
                download={PROFILE.resumeFileName}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:border-[#0F172A]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Resume
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Education &amp; Languages
              </h3>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {EDUCATION.map((item) => (
                <div key={item.degree} className="py-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0F172A]">{item.degree}</p>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                      {item.date}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {item.institution}, {item.location}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E2E8F0] pt-4">
              <p className="text-xs font-semibold text-[#0F172A]">Spoken Languages</p>
              <p className="mt-2 text-sm text-[#475569]">
                {LANGUAGES.map((l) => `${l.name} (${l.proficiency})`).join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
