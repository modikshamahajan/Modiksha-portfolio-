export type AccentTone = 'blue' | 'teal' | 'amber' | 'coral';

export interface Profile {
  name: string;
  title: string;
  experienceYears: string;
  location: string;
  phone: string;
  phoneDigits: string;
  email: string;
  linkedinUrl: string;
  linkedinLabel: string;
  whatsappUrl: string;
  resumeUrl: string;
  resumeFileName: string;
  heroHeadline: string;
  heroLead: string;
  aboutHeading: string;
  aboutIntro: string;
  aboutDetail: string;
}

export interface ProofItem {
  value: string;
  label: string;
  tone: AccentTone;
}

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  tone: AccentTone;
}

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  platform: string;
  period: string;
  summary: string;
  highlights: string[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  tone: AccentTone;
  isDefault?: boolean;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  stack: string[];
  highlights: string[];
  tone: AccentTone;
}

export interface ProcessStep {
  number: string;
  title: string;
  summary: string;
  outcome: string;
  tone: AccentTone;
}

export interface ClientReview {
  id: string;
  clientName: string;
  roleAndCompany: string;
  quote: string;
  projectLabel: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
  tone: AccentTone;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  date: string;
}

export const TONE_STYLES: Record<
  AccentTone,
  {
    bgSoft: string;
    bgStrong: string;
    text: string;
    border: string;
    bar: string;
    surfaceTint: string;
  }
> = {
  blue: {
    bgSoft: 'bg-[#EFF6FF]',
    bgStrong: 'bg-[#2563EB]',
    text: 'text-[#1D4ED8]',
    border: 'border-[#BFDBFE]',
    bar: 'bg-[#2563EB]',
    surfaceTint: 'from-[#EFF6FF] via-[#F8FAFC] to-[#FFFFFF]',
  },
  teal: {
    bgSoft: 'bg-[#F0FDFA]',
    bgStrong: 'bg-[#0D9488]',
    text: 'text-[#0F766E]',
    border: 'border-[#99F6E4]',
    bar: 'bg-[#0D9488]',
    surfaceTint: 'from-[#F0FDFA] via-[#F8FAFC] to-[#FFFFFF]',
  },
  amber: {
    bgSoft: 'bg-[#FFFBEB]',
    bgStrong: 'bg-[#D97706]',
    text: 'text-[#B45309]',
    border: 'border-[#FDE68A]',
    bar: 'bg-[#D97706]',
    surfaceTint: 'from-[#FFFBEB] via-[#F8FAFC] to-[#FFFFFF]',
  },
  coral: {
    bgSoft: 'bg-[#FFF1F2]',
    bgStrong: 'bg-[#E11D48]',
    text: 'text-[#BE123C]',
    border: 'border-[#FECDD3]',
    bar: 'bg-[#E11D48]',
    surfaceTint: 'from-[#FFF1F2] via-[#F8FAFC] to-[#FFFFFF]',
  },
};

export const PROFILE: Profile = {
  name: 'Modiksha Mahajan',
  title: 'Web & Mobile App Developer',
  experienceYears: '4.5 Years',
  location: 'Bengaluru, India 560102',
  phone: '+91 8770012688',
  phoneDigits: '8770012688',
  email: 'modikshamahajan8651@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/modikshamahajan',
  linkedinLabel: 'linkedin.com/in/modikshamahajan',
  whatsappUrl: 'https://wa.me/918770012688',
  resumeUrl: '/assets/aistudio/Modiksha_Mahajan_-_CV_85750a5b.pdf',
  resumeFileName: 'Modiksha_Mahajan_CV.pdf',
  heroHeadline: 'Fast, polished web & mobile apps built to ship.',
  heroLead:
    'I am a freelance Web & Mobile Developer helping startups and teams build responsive websites, Android, and iOS apps with ReactJS, Angular, and React Native — complete with clean API integration and reliable production releases.',
  aboutHeading: 'Turning ideas into fast, secure, and easy-to-use web & mobile experiences.',
  aboutIntro:
    'I am a Cross-Platform Web & Mobile Developer skilled in building and deploying responsive web applications alongside Android and iOS mobile apps. I focus on clean code, thoughtful API integration, and strong performance across desktop and mobile devices.',
  aboutDetail:
    'With 4.5 years of hands-on experience across Astria Digitals, EldersIndia, Capgemini, and Money Patrol, I deliver ReactJS, Angular (v12–v16), and Tailwind CSS web apps as well as React Native mobile builds, Gradle configurations, runtime permissions, NodeJS API integration, and Play Store / App Store publishing.',
};

export const PROOF_ITEMS: ProofItem[] = [
  {
    value: '4.5 Years',
    label: 'Web, Android & iOS engineering',
    tone: 'blue',
  },
  {
    value: 'Web & Mobile',
    label: 'ReactJS, Angular & React Native builds',
    tone: 'teal',
  },
  {
    value: '4 Teams',
    label: 'Astria, EldersIndia, Capgemini & Money Patrol',
    tone: 'amber',
  },
  {
    value: 'End-to-End',
    label: 'UI, APIs, bug fixes & store launches',
    tone: 'coral',
  },
];

export const MARQUEE_ITEMS: string[] = [
  'Web & Mobile Apps',
  'React Native',
  'ReactJS',
  'Angular (v12–v16)',
  'Android & iOS',
  'TypeScript',
  'Tailwind CSS',
  'Redux State',
  'REST & GraphQL APIs',
  'NodeJS Integration',
  'Play Store & App Store',
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Web & Mobile App Development',
    summary:
      'Responsive web applications and cross-platform Android & iOS apps built with ReactJS, Angular, React Native, and TypeScript for a consistent experience everywhere.',
    deliverables: ['Web, Android & iOS', 'Responsive UI screens', 'Reusable architecture'],
    tone: 'blue',
  },
  {
    number: '02',
    title: 'Store & Production Releases',
    summary:
      'End-to-end deployment for web and mobile — including Google Play Store and Apple App Store publishing, Gradle setup, runtime permissions, and dependency fixes.',
    deliverables: ['Play Store & App Store', 'Gradle & permissions', 'Web release setup'],
    tone: 'teal',
  },
  {
    number: '03',
    title: 'API Integration & State Setup',
    summary:
      'Clean, reliable connections between your web and mobile clients and RESTful APIs, GraphQL endpoints, NodeJS middleware, or MySQL-backed services using Redux.',
    deliverables: ['REST & GraphQL', 'Redux flows', 'Async error handling'],
    tone: 'amber',
  },
  {
    number: '04',
    title: 'Speed, Bug Fixes & UI Upgrades',
    summary:
      'Targeted performance tuning, navigation and rendering refactors, crash fixes, new feature additions, and modern Tailwind CSS interfaces for existing web and mobile products.',
    deliverables: ['Issue resolution', 'UI modernization', 'Speed optimization'],
    tone: 'coral',
  },
];

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: 'project-astria',
    title: 'Cross-Platform Web & Mobile Suite',
    subtitle: 'Astria Digitals · Full-Platform Delivery',
    platform: 'Web, Android & iOS',
    period: '2024 – 2025',
    summary:
      'Developed and optimized React Native mobile apps alongside responsive ReactJS and Angular web interfaces, resolving native Android Gradle builds, runtime permissions, and NodeJS API middleware flows.',
    highlights: [
      'Built cross-platform web and mobile features in ReactJS, Angular (v12–v16), React Native, TypeScript, and ES6+.',
      'Managed Android Gradle configurations, runtime permission modules, and package version conflict fixes.',
      'Integrated NodeJS backend support logic and API middleware for asynchronous web & mobile data flows.',
    ],
    stack: ['React Native', 'ReactJS', 'Angular', 'TypeScript', 'NodeJS'],
    tone: 'blue',
    isDefault: true,
  },
  {
    id: 'project-eldersindia',
    title: 'Consumer Web & Mobile App Launch',
    subtitle: 'EldersIndia · End-to-End Publishing',
    platform: 'Web, Play Store & App Store',
    period: '2023 – 2024',
    summary:
      'Crafted user-friendly cross-platform mobile and web interfaces with React Native and Tailwind CSS, owning complete production packaging and store deployments for both Android and iOS.',
    highlights: [
      'Delivered accessible, responsive web and mobile UI with React Native, JavaScript, Tailwind CSS, and HTML5/CSS3.',
      'Handled end-to-end production packaging and releases on Google Play Store and Apple App Store.',
      'Applied C/C++ fundamentals to support reusable utility logic and responsive workflows.',
    ],
    stack: ['React Native', 'JavaScript', 'Tailwind CSS', 'Play Store', 'App Store'],
    tone: 'teal',
    isDefault: true,
  },
  {
    id: 'project-shatranj',
    title: 'Shatranj — Play, Learn & Master Chess',
    subtitle: 'Cross-Platform · Web, PWA & Android',
    platform: 'Web, PWA & Android',
    period: '2026',
    summary:
      'An offline-first chess platform for web, PWA, and Android built with React, TypeScript, Capacitor, and Stockfish WASM — featuring adaptive bots, multi-PV analysis, puzzles, and optional real-time friend play.',
    highlights: [
      'Cross-platform web, PWA, and Android app using React 19, TypeScript, Tailwind CSS, Vite PWA, and Capacitor.',
      'Offline-first chess gameplay powered by bundled Stockfish WASM engine (700–2800 Elo) and chess.js with 21 bot personalities.',
      'Real-time Play Friend rooms and optional cross-device sync via Firebase Authentication & Firestore, plus Theme Studio customization.',
    ],
    stack: ['React', 'TypeScript', 'Capacitor Android', 'PWA', 'Stockfish WASM', 'Firebase', 'Tailwind CSS'],
    repoUrl: 'https://github.com/lltusharll/Shatranj',
    tone: 'amber',
    isDefault: true,
  },
];

export const WORK_PROCESS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover & Scope',
    summary:
      'We align on your web or mobile product goals, target users, required screens, APIs, and launch deadlines to set a clear plan and milestones.',
    outcome: 'Clear scope & timeline',
    tone: 'blue',
  },
  {
    number: '02',
    title: 'Design & Build',
    summary:
      'I build clean, responsive web and mobile screens with proper state management, API integration, and reusable React/React Native components.',
    outcome: 'Regular web & mobile builds',
    tone: 'teal',
  },
  {
    number: '03',
    title: 'Test & Polish',
    summary:
      'We test across desktop browsers and real Android/iOS devices to fix bugs, improve speed, resolve permission or package issues, and refine the UI.',
    outcome: 'Fast, stable release candidate',
    tone: 'amber',
  },
  {
    number: '04',
    title: 'Ship & Support',
    summary:
      'I handle production web delivery and Play Store / App Store publishing, and stay available for updates, fixes, or follow-up features.',
    outcome: 'Live product & clean handover',
    tone: 'coral',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'astria',
    company: 'Astria Digitals',
    role: 'React Native / Frontend Developer',
    location: 'Bengaluru, India',
    period: '11/2024 – 11/2025',
    stack: ['React Native', 'TypeScript', 'JavaScript (ES6+)', 'ReactJS', 'Angular (v12–v16)', 'NodeJS', 'Gradle'],
    highlights: [
      'Developed and optimized cross-platform mobile applications for Android and iOS using React Native, TypeScript, and JavaScript (ES6+), alongside responsive web interfaces in ReactJS and Angular (v12–v16).',
      'Engineered Android-specific mobile features, managed Gradle build configurations, implemented runtime permission modules, and resolved third-party package version conflicts for production releases.',
      'Integrated NodeJS backend support logic and API middleware to handle asynchronous data flows cleanly across mobile and web clients.',
      'Partnered with cross-functional product and engineering teams in Agile sprints to deliver scheduled releases and maintain clean, reusable component architecture.',
    ],
    tone: 'blue',
  },
  {
    id: 'eldersindia',
    company: 'EldersIndia',
    role: 'Software Developer',
    location: 'Bengaluru, India',
    period: '01/2023 – 07/2024',
    stack: ['React Native', 'JavaScript', 'Tailwind CSS', 'HTML5 / CSS3', 'Play Store & App Store', 'C/C++'],
    highlights: [
      'Built user-friendly cross-platform mobile applications and web interfaces using React Native, JavaScript, Tailwind CSS, and HTML5/CSS3.',
      'Managed end-to-end production build packaging and app store deployments on both Google Play Store and Apple App Store.',
      'Applied C/C++ programming fundamentals to support reusable utility logic and performance-conscious application workflows.',
      'Collaborated closely with designers, backend engineers, and product stakeholders to ship features on schedule and resolve technical bottlenecks.',
    ],
    tone: 'teal',
  },
  {
    id: 'capgemini',
    company: 'Capgemini',
    role: 'Software Engineer',
    location: 'Pune, India',
    period: '11/2021 – 12/2022',
    stack: ['React Native', 'Angular', 'JavaScript', 'HTML5 / CSS3', 'MySQL', 'C/C++'],
    highlights: [
      'Developed cross-platform mobile and web features using React Native, Angular, JavaScript, HTML5/CSS3, and MySQL.',
      'Refactored core React Native navigation and rendering flows to improve runtime responsiveness and application stability.',
      'Integrated native and lower-level C/C++ libraries for resource-intensive processing modules where required by client architecture.',
      'Coordinated with technical project managers to ensure timely, milestone-driven delivery of client-facing software releases.',
    ],
    tone: 'amber',
  },
  {
    id: 'moneypatrol',
    company: 'Money Patrol',
    role: 'Application Developer',
    location: 'Pune, India',
    period: '01/2021 – 09/2021',
    stack: ['React Native', 'JavaScript', 'Redux', 'MySQL', 'C/C++'],
    highlights: [
      'Developed consumer-facing mobile interfaces for personal financial tracking and budgeting workflows using React Native, JavaScript, Redux, and MySQL.',
      'Built predictable global state management with Redux and integrated C/C++ utility modules to maintain smooth, responsive data rendering.',
    ],
    tone: 'coral',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Mobile & Frontend',
    tone: 'blue',
    items: [
      'React Native',
      'ReactJS',
      'TypeScript',
      'JavaScript (ES5/ES6+)',
      'Angular (v12–v16)',
      'Redux',
      'Tailwind CSS',
      'HTML5 & CSS3',
    ],
  },
  {
    category: 'Native & Deployment',
    tone: 'teal',
    items: [
      'Android Development',
      'Gradle Configuration',
      'Native Permissions',
      'Google Play Store Deployment',
      'Apple App Store Deployment',
    ],
  },
  {
    category: 'Backend & APIs',
    tone: 'amber',
    items: ['NodeJS', 'RESTful APIs', 'GraphQL', 'MySQL'],
  },
  {
    category: 'Tools & Foundations',
    tone: 'coral',
    items: ['Git', 'GitHub', 'Bitbucket', 'Jira', 'C & C++'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'PG Diploma in Advanced Computing (PG-DAC) — Full Stack Developer',
    institution: 'Centre for Development of Advanced Computing (CDAC)',
    location: 'Pune',
    date: '11/2020',
  },
  {
    degree: 'Bachelor of Engineering (B.E.)',
    institution: 'Thakur Shivkumar Singh Group of Institutions (RGPV University)',
    location: 'Burhanpur, M.P.',
    date: '08/2019',
  },
];

export const LANGUAGES: { name: string; proficiency: string }[] = [
  { name: 'English', proficiency: 'Fluent' },
  { name: 'Hindi', proficiency: 'Fluent' },
  { name: 'Marathi', proficiency: 'Fluent' },
  { name: 'Kannada', proficiency: 'Basic' },
];

export const STORAGE_KEYS = {
  projects: 'modiksha_portfolio_projects_v3',
  reviews: 'modiksha_portfolio_reviews_v1',
};
