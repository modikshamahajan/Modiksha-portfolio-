/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProcessSection } from './components/ProcessSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { ServicesSection } from './components/ServicesSection';
import { TrustSection } from './components/TrustSection';
import { PROFILE } from './data/portfolioData';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [prefilledProjectType, setPrefilledProjectType] = useState('');

  const jumpToContactWith = (topic: string) => {
    setPrefilledProjectType(topic);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0F172A]">
      <Header />

      <main>
        <Hero onOpenResume={() => setResumeOpen(true)} />
        <ProjectsSection onInquireSimilar={jumpToContactWith} />
        <ServicesSection onSelectService={jumpToContactWith} />
        <AboutSection onOpenResume={() => setResumeOpen(true)} />
        <TrustSection />
        <ProcessSection />
        <ContactSection prefilledProjectType={prefilledProjectType} />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#0F172A] text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-sm sm:flex-row sm:items-center lg:px-8">
          <p className="text-white">
            &copy; {new Date().getFullYear()} {PROFILE.name}
            <span className="text-slate-400"> · {PROFILE.title}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-white"
            >
              {PROFILE.email}
            </a>
            <a
              href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
              className="font-mono tabular-nums transition-colors hover:text-white"
            >
              {PROFILE.phone}
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              LinkedIn
            </a>
            <a
              href={PROFILE.resumeUrl}
              download={PROFILE.resumeFileName}
              className="transition-colors hover:text-white"
            >
              Download CV
            </a>
          </div>
        </div>
      </footer>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
