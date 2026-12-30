import { ChevronDown, MessageSquareQuote, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  EXPERIENCE,
  SKILL_GROUPS,
  STORAGE_KEYS,
  TONE_STYLES,
  type ClientReview,
} from '../data/portfolioData';

function loadReviews(): ClientReview[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.reviews);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientReview[]) : [];
  } catch {
    return [];
  }
}

export function TrustSection() {
  const [openRoleIds, setOpenRoleIds] = useState<string[]>(['astria']);
  const [reviews, setReviews] = useState<ClientReview[]>(() => loadReviews());
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const [clientName, setClientName] = useState('');
  const [roleAndCompany, setRoleAndCompany] = useState('');
  const [projectLabel, setProjectLabel] = useState('');
  const [quote, setQuote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  useEffect(() => {
    if (!reviewModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setReviewModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewModalOpen]);

  const toggleRole = (id: string) => {
    setOpenRoleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!clientName.trim() || !quote.trim()) {
      setError('Please enter the client name and review text.');
      return;
    }
    const newReview: ClientReview = {
      id: `review-${Date.now()}`,
      clientName: clientName.trim(),
      roleAndCompany: roleAndCompany.trim() || 'Client',
      projectLabel: projectLabel.trim() || 'Web & Mobile Project',
      quote: quote.trim(),
    };
    setReviews((prev) => [...prev, newReview]);
    setClientName('');
    setRoleAndCompany('');
    setProjectLabel('');
    setQuote('');
    setError('');
    setReviewModalOpen(false);
  };

  return (
    <section id="trust" className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#BE123C]">Trust Builders · Skills &amp; Reviews</p>
          <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#0F172A] text-balance">
            Proven skills, real team experience &amp; client feedback
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SKILL_GROUPS.map((group) => {
            const tone = TONE_STYLES[group.tone];
            return (
              <div
                key={group.category}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD]"
              >
                <div className={`h-1.5 w-full ${tone.bar}`} aria-hidden="true" />
                <div className="p-5">
                  <h3 className={`font-display text-base font-bold ${tone.text}`}>
                    {group.category}
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-[#334155]">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="border-b border-[#E2E8F0]/80 pb-2 last:border-b-0 last:pb-0"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-[#0F172A]">
              Teams I&apos;ve Built With
            </h3>
            <p className="mt-1 text-sm text-[#475569]">
              4.5 years shipping production software across product companies and enterprises.
            </p>

            <div className="mt-5 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {EXPERIENCE.map((role) => {
                const isOpen = openRoleIds.includes(role.id);
                const tone = TONE_STYLES[role.tone];
                return (
                  <div key={role.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <span className="font-display text-lg font-semibold text-[#0F172A]">
                            {role.company}
                          </span>
                          <span className={`text-xs font-semibold ${tone.text}`}>{role.role}</span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                          {role.period} · {role.location}
                        </p>
                      </div>
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-3 space-y-2 pr-4 text-sm leading-relaxed text-[#475569]">
                        {role.highlights.map((bullet) => (
                          <div key={bullet} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone.bar}`}
                            />
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">Client Reviews</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Verified feedback as you complete freelance projects.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Review
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F2] text-[#E11D48]">
                    <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h4 className="mt-4 font-display text-base font-semibold text-[#0F172A]">
                    No client reviews added yet
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Only real feedback belongs here — no placeholder quotes. After completing a
                    project, click &ldquo;Add Review&rdquo; to showcase your client&apos;s testimonial.
                  </p>
                </div>
              ) : (
                reviews.map((review) => (
                  <blockquote
                    key={review.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-5"
                  >
                    <p className="text-sm leading-relaxed text-[#334155]">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                    <footer className="mt-4 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-xs">
                      <div>
                        <span className="font-semibold text-[#0F172A]">{review.clientName}</span>
                        <span className="text-[#64748B]">
                          {' '}
                          · {review.roleAndCompany} · {review.projectLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setReviews((prev) => prev.filter((item) => item.id !== review.id))
                        }
                        aria-label={`Remove review from ${review.clientName}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#64748B] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </footer>
                  </blockquote>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {reviewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          onClick={() => setReviewModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <h3
                id="review-modal-title"
                className="font-display text-lg font-bold text-[#0F172A]"
              >
                Add a Client Review
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close review modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rev-name"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    Client name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rev-role"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    Role / Company
                  </label>
                  <input
                    id="rev-role"
                    type="text"
                    value={roleAndCompany}
                    onChange={(e) => setRoleAndCompany(e.target.value)}
                    placeholder="e.g. Founder, Studio"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-project"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Project name
                </label>
                <input
                  id="rev-project"
                  type="text"
                  value={projectLabel}
                  onChange={(e) => setProjectLabel(e.target.value)}
                  placeholder="e.g. iOS & Android Store Release"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-quote"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Review quote
                </label>
                <textarea
                  id="rev-quote"
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Paste your client's genuine feedback here."
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#BE123C]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
