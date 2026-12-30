import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolioData';

interface ContactSectionProps {
  prefilledProjectType: string;
}

const PROJECT_TYPES = [
  'Web Application Development',
  'Mobile App (Android & iOS)',
  'Cross-Platform Web & Mobile Build',
  'Play Store, App Store & Web Releases',
  'API Integration & State Setup',
  'Speed, Bug Fixes & UI Upgrades',
  'General Freelance Inquiry',
];

export function ContactSection({ prefilledProjectType }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    if (!prefilledProjectType) return;
    if (PROJECT_TYPES.includes(prefilledProjectType)) {
      setProjectType(prefilledProjectType);
    } else {
      setProjectType(PROJECT_TYPES[0]);
      setMessage((prev) =>
        prev.trim()
          ? prev
          : `Hi Modiksha, I would like to discuss a freelance project similar to: ${prefilledProjectType}.`,
      );
    }
    setSubmitted(false);
  }, [prefilledProjectType]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.phoneDigits);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      setCopiedPhone(false);
    }
  };

  const formattedBrief = `Hi Modiksha,\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nService: ${projectType}\nTimeline: ${timeline.trim() || 'Flexible'}\n\nProject Details:\n${message.trim()}`;

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Freelance Inquiry: ${projectType} — ${name.trim() || 'New Project'}`,
  )}&body=${encodeURIComponent(formattedBrief)}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      setCopiedBrief(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share a short project brief (at least 10 characters).');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="bg-gradient-to-br from-[#EFF6FF]/60 via-[#FAFBFD] to-[#FFFBEB]/50"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#2563EB]">Easy Contact</p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#0F172A] text-balance">
              Let&apos;s build something great together.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#475569]">
              Reach out directly by email, phone, WhatsApp, or LinkedIn — or send your project
              brief using the quick form.
            </p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <div className="divide-y divide-[#E2E8F0]">
                <div className="flex items-center gap-3.5 px-5 py-4">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-[11px] font-medium text-[#64748B]">Name</span>
                    <span className="text-sm font-semibold text-[#0F172A]">{PROFILE.name}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="flex min-w-0 items-center gap-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:text-[#2563EB]"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#E11D48]">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-medium text-[#64748B]">Email</span>
                      <span className="block truncate">{PROFILE.email}</span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FAFBFD] px-2.5 py-1 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  <a
                    href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                    className="flex min-w-0 items-center gap-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:text-[#0F766E]"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0D9488]">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-medium text-[#64748B]">Mobile</span>
                      <span className="block font-mono tabular-nums">{PROFILE.phone}</span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FAFBFD] px-2.5 py-1 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 transition-colors hover:border-[#0D9488] hover:text-[#0F766E]"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="px-5 py-4">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 text-sm font-semibold text-[#0F172A] transition-colors hover:text-[#2563EB]"
                  >
                    <span className="flex min-w-0 items-center gap-3.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706]">
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-[#64748B]">
                          LinkedIn
                        </span>
                        <span className="block truncate">{PROFILE.linkedinLabel}</span>
                      </span>
                    </span>
                  </a>
                </div>

                <div className="flex items-center gap-3.5 px-5 py-4 text-sm text-[#475569]">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#475569]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{PROFILE.location}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={PROFILE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0F766E]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Send Email
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
              {submitted ? (
                <div className="space-y-5">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#0D9488]">Ready to Send</p>
                    <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                      Your project brief is ready
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      Open your email app or copy the formatted message below to send it directly to{' '}
                      <span className="font-semibold text-[#0F172A]">{PROFILE.email}</span>.
                    </p>
                  </div>

                  <pre className="whitespace-pre-wrap rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 font-sans text-sm leading-relaxed text-[#0F172A]">
                    {formattedBrief}
                  </pre>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Open in Email App
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F172A]"
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                          Brief Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copy Brief
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-3 py-2 text-sm font-medium text-[#475569] underline decoration-[#CBD5E1] underline-offset-4 hover:text-[#0F172A]"
                    >
                      Edit details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
                      Send a Quick Project Inquiry
                    </h3>
                    <p className="mt-1 text-sm text-[#475569]">
                      Tell me what you need built, fixed, or shipped.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                      >
                        Your name
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Sharma"
                        className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                      >
                        Email address
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-type"
                        className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                      >
                        What do you need help with?
                      </label>
                      <select
                        id="inquiry-type"
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#0F172A] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      >
                        {PROJECT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="inquiry-timeline"
                        className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                      >
                        Target timeline (optional)
                      </label>
                      <input
                        id="inquiry-timeline"
                        type="text"
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        placeholder="e.g. Next 4–6 weeks"
                        className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                    >
                      Project brief
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your target platforms (Web, Android, iOS), key features, or any bugs/release issues."
                      className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-sm font-medium text-[#BE123C]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#64748B]">
                      Prepares a ready-to-send email directly to Modiksha.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1D4ED8]"
                    >
                      Prepare Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
