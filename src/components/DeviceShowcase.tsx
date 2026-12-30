import { Check, Code2, Globe, Layers, Lock, Smartphone, Zap } from 'lucide-react';
import { useState } from 'react';
import { TONE_STYLES, type AccentTone } from '../data/portfolioData';

type PreviewPlatform = 'web' | 'ios' | 'android';

export function HeroDeviceShowcase() {
  const [platform, setPlatform] = useState<PreviewPlatform>('web');

  const isWeb = platform === 'web';
  const isIos = platform === 'ios';

  const checklist = isWeb
    ? [
        { label: 'ReactJS, Angular & TypeScript', detail: 'Responsive desktop & mobile web', tone: 'blue' as AccentTone },
        { label: 'Tailwind CSS Design Systems', detail: 'Clean, accessible UI components', tone: 'amber' as AccentTone },
        { label: 'REST, GraphQL & NodeJS APIs', detail: 'Smooth async data flows', tone: 'teal' as AccentTone },
      ]
    : isIos
      ? [
          { label: 'React Native & TypeScript UI', detail: 'Smooth screens & gestures', tone: 'blue' as AccentTone },
          { label: 'REST & GraphQL APIs', detail: 'Redux state synchronization', tone: 'amber' as AccentTone },
          { label: 'Apple App Store Ready', detail: 'Signed build & review support', tone: 'coral' as AccentTone },
        ]
      : [
          { label: 'Gradle Build Setup', detail: 'Clean package compatibility', tone: 'teal' as AccentTone },
          { label: 'Runtime Permissions', detail: 'Native Android integration', tone: 'blue' as AccentTone },
          { label: 'Google Play Store Ready', detail: 'Production AAB bundle', tone: 'amber' as AccentTone },
        ];

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-[#0F172A] p-6 text-white sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="font-mono text-xs text-slate-400">Cross-Platform Preview</p>
          <p className="mt-0.5 text-sm font-semibold text-white">
            {isWeb ? 'Web Application' : isIos ? 'iOS Experience' : 'Android Experience'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Preview platform"
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 p-1"
        >
          {(['web', 'ios', 'android'] as const).map((tab) => {
            const active = platform === tab;
            const activeClass =
              tab === 'web'
                ? 'bg-[#D97706] text-white'
                : tab === 'ios'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#0D9488] text-white';
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPlatform(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active ? activeClass : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab === 'web' ? 'Web' : tab === 'ios' ? 'iOS' : 'Android'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="my-6 flex flex-1 items-center justify-center">
        {isWeb ? (
          <div className="w-full overflow-hidden rounded-xl border border-white/15 bg-white text-[#0F172A] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F1F5F9] px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]/80" />
              </div>
              <div className="ml-2 flex-1 truncate rounded-md bg-white px-2.5 py-1 font-mono text-[10px] text-[#64748B]">
                web-app.production
              </div>
            </div>

            <div className="p-5">
              <div className="rounded-xl bg-gradient-to-br from-[#D97706] to-[#B45309] p-4 text-white">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-white/85">Responsive Frontend</p>
                    <p className="font-display text-lg font-bold tracking-tight">
                      Web Application
                    </p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                    <Globe className="h-4 w-4 text-white" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="mt-4 divide-y divide-[#E2E8F0]">
                {checklist.map((item) => {
                  const tone = TONE_STYLES[item.tone];
                  return (
                    <div key={item.label} className="flex items-start gap-3 py-2.5">
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tone.bgSoft} ${tone.text}`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F172A]">{item.label}</p>
                        <p className="text-[11px] text-[#64748B]">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between rounded-lg bg-[#F1F5F9] px-3 py-2 text-[11px]">
                <span className="font-medium text-[#475569]">Desktop &amp; Mobile Web</span>
                <span className="font-mono font-semibold text-[#B45309]">React / Angular</span>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`w-full max-w-[300px] border border-white/15 bg-[#1E293B] p-2.5 shadow-2xl transition-all duration-200 ${
              isIos ? 'rounded-[36px]' : 'rounded-[24px]'
            }`}
          >
            <div
              className={`overflow-hidden bg-white text-[#0F172A] transition-all duration-200 ${
                isIos ? 'rounded-[28px]' : 'rounded-[16px]'
              }`}
            >
              <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[11px] font-medium text-[#64748B]">
                <span className="font-mono tabular-nums">9:41</span>
                {isIos ? (
                  <div className="h-4 w-16 rounded-full bg-[#0F172A]" aria-hidden="true" />
                ) : (
                  <div className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" aria-hidden="true" />
                )}
                <span className="font-mono text-[10px] font-semibold">
                  {isIos ? 'iOS' : 'AND'}
                </span>
              </div>

              <div className="px-5 pt-2 pb-5">
                <div
                  className={`rounded-xl p-3.5 text-white transition-colors duration-200 ${
                    isIos
                      ? 'bg-gradient-to-br from-[#2563EB] to-[#1E40AF]'
                      : 'bg-gradient-to-br from-[#0D9488] to-[#0F766E]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-white/80">Production Build</p>
                      <p className="font-display text-lg font-bold tracking-tight">
                        {isIos ? 'App Store' : 'Play Store'}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                      <Smartphone className="h-4 w-4 text-white" aria-hidden="true" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-[#E2E8F0]">
                  {checklist.map((item) => {
                    const tone = TONE_STYLES[item.tone];
                    return (
                      <div key={item.label} className="flex items-start gap-3 py-3">
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tone.bgSoft} ${tone.text}`}
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F172A]">{item.label}</p>
                          <p className="text-[11px] text-[#64748B]">{item.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between rounded-lg bg-[#F1F5F9] px-3 py-2 text-[11px]">
                  <span className="font-medium text-[#475569]">Single Codebase</span>
                  <span
                    className={`font-mono font-semibold ${
                      isIos ? 'text-[#2563EB]' : 'text-[#0D9488]'
                    }`}
                  >
                    {isIos ? 'IPA Ready' : 'AAB Ready'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-slate-400">
        <span>One engineer for Web &amp; Mobile</span>
        <span className="font-mono text-white">
          {isWeb ? 'React · Angular' : isIos ? 'iOS · RN' : 'Android · RN'}
        </span>
      </div>
    </div>
  );
}

export function ProjectVisualCard({
  tone,
  platform,
  title,
  stack,
}: {
  tone: AccentTone;
  platform: string;
  title: string;
  stack: string[];
}) {
  const styles = TONE_STYLES[tone];

  const Icon =
    platform.toLowerCase().includes('web') && !platform.toLowerCase().includes('android')
      ? Globe
      : tone === 'blue'
        ? Layers
        : tone === 'teal'
          ? Smartphone
          : tone === 'amber'
            ? Zap
            : Code2;

  const isChess = title.toLowerCase().includes('shatranj');

  return (
    <div
      className={`relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-gradient-to-br ${styles.surfaceTint} p-5`}
      aria-hidden="true"
    >
      {isChess && (
        <div className="pointer-events-none absolute -top-2 -right-2 grid h-24 w-24 grid-cols-4 grid-rows-4 overflow-hidden rounded-bl-2xl border-b border-l border-[#FDE68A]/70 opacity-65">
          {Array.from({ length: 16 }).map((_, idx) => {
            const row = Math.floor(idx / 4);
            const col = idx % 4;
            const dark = (row + col) % 2 === 1;
            return (
              <div
                key={idx}
                className={dark ? 'bg-[#D97706]/30' : 'bg-[#FFFBEB]'}
              />
            );
          })}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${styles.bgStrong} text-white`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="font-mono text-[11px] font-medium text-[#475569]">{platform}</span>
      </div>

      <div className="relative z-10 mt-auto rounded-t-xl border border-b-0 border-[#CBD5E1]/80 bg-white p-3.5 shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
          <span className="truncate text-xs font-semibold text-[#0F172A]">{title}</span>
          <Lock className={`h-3 w-3 shrink-0 ${styles.text}`} />
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          <div className={`h-1.5 w-2/3 rounded-full ${styles.bar}`} />
          <div className="h-1.5 flex-1 rounded-full bg-[#E2E8F0]" />
        </div>
        <p className="mt-2 truncate font-mono text-[10px] text-[#64748B]">
          {stack.slice(0, 3).join(' · ')}
        </p>
      </div>
    </div>
  );
}
