import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DEFAULT_PROJECTS,
  STORAGE_KEYS,
  TONE_STYLES,
  type AccentTone,
  type PortfolioProject,
} from '../data/portfolioData';
import { ProjectVisualCard } from './DeviceShowcase';

interface ProjectsSectionProps {
  onInquireSimilar: (topic: string) => void;
}

const TONE_OPTIONS: { id: AccentTone; label: string; dot: string }[] = [
  { id: 'blue', label: 'Blue', dot: 'bg-[#2563EB]' },
  { id: 'teal', label: 'Teal', dot: 'bg-[#0D9488]' },
  { id: 'amber', label: 'Amber', dot: 'bg-[#D97706]' },
  { id: 'coral', label: 'Coral', dot: 'bg-[#E11D48]' },
];

function loadProjects(): PortfolioProject[] {
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEYS.projects);
    let current: PortfolioProject[] = DEFAULT_PROJECTS;
    if (rawV3) {
      const parsed = JSON.parse(rawV3);
      if (Array.isArray(parsed)) {
        current = parsed as PortfolioProject[];
      }
    }

    // Recover any custom projects saved under earlier storage keys (e.g. "selftrack")
    const legacyKeys = ['modiksha_portfolio_projects_v2', 'modiksha_portfolio_projects_v1'];
    const existingIds = new Set(current.map((p) => p.id));
    const existingTitles = new Set(current.map((p) => p.title.trim().toLowerCase()));
    const recovered: PortfolioProject[] = [];

    for (const key of legacyKeys) {
      const rawLegacy = window.localStorage.getItem(key);
      if (!rawLegacy) continue;
      const parsedLegacy = JSON.parse(rawLegacy);
      if (!Array.isArray(parsedLegacy)) continue;
      for (const item of parsedLegacy as PortfolioProject[]) {
        if (!item || typeof item.title !== 'string') continue;
        const normalizedTitle = item.title.trim().toLowerCase();
        const isCustom = !item.isDefault;
        if (isCustom && !existingIds.has(item.id) && !existingTitles.has(normalizedTitle)) {
          existingIds.add(item.id);
          existingTitles.add(normalizedTitle);
          recovered.push(item);
        }
      }
    }

    return recovered.length > 0 ? [...current, ...recovered] : current;
  } catch {
    return DEFAULT_PROJECTS;
  }
}

function isSafeUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function ProjectsSection({ onInquireSimilar }: ProjectsSectionProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(() => loadProjects());
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [platform, setPlatform] = useState('Web, Android & iOS');
  const [period, setPeriod] = useState('2026');
  const [summary, setSummary] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [stackText, setStackText] = useState('ReactJS, React Native, TypeScript');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [tone, setTone] = useState<AccentTone>('amber');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [projects]);

  useEffect(() => {
    if (!selected && !editorOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setEditorOpen(false);
        setSelected(null);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, editorOpen]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setPlatform('Web, Android & iOS');
    setPeriod('2026');
    setSummary('');
    setHighlightsText('');
    setStackText('ReactJS, React Native, TypeScript');
    setLiveUrl('');
    setRepoUrl('');
    setTone(projects.length % 2 === 0 ? 'blue' : projects.length % 3 === 0 ? 'coral' : 'amber');
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (project: PortfolioProject) => {
    setSelected(null);
    setEditingId(project.id);
    setTitle(project.title);
    setSubtitle(project.subtitle);
    setPlatform(project.platform);
    setPeriod(project.period);
    setSummary(project.summary);
    setHighlightsText(project.highlights.join('\n'));
    setStackText(project.stack.join(', '));
    setLiveUrl(project.liveUrl ?? '');
    setRepoUrl(project.repoUrl ?? '');
    setTone(project.tone);
    setFormError('');
    setEditorOpen(true);
  };

  const handleSaveProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a project title.');
      return;
    }
    if (!summary.trim()) {
      setFormError('Please add a short project summary.');
      return;
    }
    if (!isSafeUrl(liveUrl) || !isSafeUrl(repoUrl)) {
      setFormError('Links must start with https:// or http://');
      return;
    }

    const parsedHighlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedStack = stackText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: PortfolioProject = {
      id: editingId ?? `custom-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Freelance Web & Mobile Project',
      platform: platform.trim() || 'Web, Android & iOS',
      period: period.trim() || '2026',
      summary: summary.trim(),
      highlights:
        parsedHighlights.length > 0
          ? parsedHighlights
          : [summary.trim()],
      stack: parsedStack.length > 0 ? parsedStack : ['React Native'],
      liveUrl: liveUrl.trim() || undefined,
      repoUrl: repoUrl.trim() || undefined,
      tone,
      isDefault: false,
    };

    if (editingId) {
      setProjects((prev) => prev.map((item) => (item.id === editingId ? payload : item)));
    } else {
      setProjects((prev) => [...prev, payload]);
    }

    setEditorOpen(false);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== id));
    setSelected(null);
  };

  return (
    <section id="projects" className="border-b border-[#E2E8F0] bg-[#FAFBFD]">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#2563EB]">Best 3 Projects</p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#0F172A] text-balance">
              Featured web &amp; mobile builds
            </h2>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[#475569]">
              Three featured cross-platform builds across web, Android, and iOS — including
              Shatranj. Add or edit projects anytime right here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Project
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const toneStyles = TONE_STYLES[project.tone];
            return (
              <article
                key={project.id}
                className="group flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="flex flex-1 flex-col text-left"
                >
                  <ProjectVisualCard
                    tone={project.tone}
                    platform={project.platform}
                    title={project.title}
                    stack={project.stack}
                  />

                  <div className="mt-5 flex flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                      <span className={`font-semibold ${toneStyles.text}`}>
                        {project.subtitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.period}</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#0F172A]">
                      {project.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                      {project.summary}
                    </p>
                  </div>
                </button>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${toneStyles.text}`}
                  >
                    View details
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      aria-label={`Edit ${project.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project.id)}
                      aria-label={`Remove ${project.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

        </div>

        <p className="mt-5 text-xs text-[#64748B]">
          All projects and edits are saved automatically in your browser.
        </p>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
              <div>
                <p className="text-xs text-[#64748B]">
                  <span className={`font-semibold ${TONE_STYLES[selected.tone].text}`}>
                    {selected.subtitle}
                  </span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{selected.period}</span>
                </p>
                <h3
                  id="project-detail-title"
                  className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F172A]"
                >
                  {selected.title}
                </h3>
                <p className="mt-1 text-sm text-[#475569]">{selected.platform}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:border-[#0F172A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <ProjectVisualCard
                tone={selected.tone}
                platform={selected.platform}
                title={selected.title}
                stack={selected.stack}
              />
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[#475569]">{selected.summary}</p>

            <div className="mt-6">
              <h4 className="text-sm font-semibold text-[#0F172A]">Key Highlights</h4>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#475569]">
                {selected.highlights.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${TONE_STYLES[selected.tone].bar}`}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-[#E2E8F0] pt-4">
              <h4 className="text-sm font-semibold text-[#0F172A]">Technologies</h4>
              <p className="mt-1.5 text-sm text-[#475569]">{selected.stack.join(' · ')}</p>
            </div>

            {(selected.liveUrl || selected.repoUrl) && (
              <div className="mt-5 flex flex-wrap gap-3">
                {selected.liveUrl && (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Live App / Demo
                  </a>
                )}
                {selected.repoUrl && (
                  <a
                    href={selected.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Source / Case Link
                  </a>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
              <button
                type="button"
                onClick={() => openEditModal(selected)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:border-[#0F172A]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit Project
              </button>
              <button
                type="button"
                onClick={() => {
                  const topic = selected.title;
                  setSelected(null);
                  onInquireSimilar(topic);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                Build something similar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <h3
                id="project-editor-title"
                className="font-display text-xl font-bold text-[#0F172A]"
              >
                {editingId ? 'Edit Project' : 'Add a Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close project editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:border-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="proj-title"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Project title
                </label>
                <input
                  id="proj-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Web Dashboard & Mobile App"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-subtitle"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    Client / Category
                  </label>
                  <input
                    id="proj-subtitle"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Freelance · FinTech"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proj-period"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    Year / Period
                  </label>
                  <input
                    id="proj-period"
                    type="text"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    placeholder="2026"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="proj-platform"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Platforms
                </label>
                <input
                  id="proj-platform"
                  type="text"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="Web, Android, iOS, Play Store"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-summary"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Short summary
                </label>
                <textarea
                  id="proj-summary"
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="What problem did the app solve and what did you build?"
                  className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-highlights"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Key highlights (one per line, optional)
                </label>
                <textarea
                  id="proj-highlights"
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder={'Built smooth onboarding & navigation\nIntegrated REST APIs with Redux\nPublished on Google Play Store'}
                  className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-stack"
                  className="mb-1 block text-xs font-medium text-[#0F172A]"
                >
                  Tech stack (comma separated)
                </label>
                <input
                  id="proj-stack"
                  type="text"
                  value={stackText}
                  onChange={(e) => setStackText(e.target.value)}
                  placeholder="React Native, TypeScript, Redux, REST API"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-live"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    Store / live link (optional)
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://play.google.com/..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proj-repo"
                    className="mb-1 block text-xs font-medium text-[#0F172A]"
                  >
                    GitHub / case link (optional)
                  </label>
                  <input
                    id="proj-repo"
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#0F172A]">Card accent color</p>
                <div className="flex flex-wrap gap-2">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTone(opt.id)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        tone === opt.id
                          ? 'border-[#0F172A] bg-[#F1F5F9] text-[#0F172A]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`} aria-hidden="true" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#BE123C]">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:border-[#0F172A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  {editingId ? 'Save Changes' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
