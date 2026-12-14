export const IDENTITY = {
  firstName: 'TAMESH',
  lastName: 'BHAVE',
  displayName: 'TAMESH BHAVE',
  age: 21,
  degree: 'B.Tech CSE',
  college: 'VIT-AP',
  focus: 'Full-Stack & Applied AI Development',
} as const;

/** Multiscript name system used by the hero, theme reel and meaning badge. */
export const IDENTITY_NAME = {
  latin: 'TAMESH BHAVE',
  display: 'Tamesh Bhave',
  petLatin: 'SAMADHNYA · SAMADHANAYA',
  petLatinShort: 'SAMADHNYA',
  petLatinAlt: 'SAMADHANAYA',
  petDevanagari: 'समाधन्या · समाधानाय',
  petDevanagariShort: 'समाधन्या',
  petDevanagariAlt: 'समाधानाय',
  petGreek: 'ΣΑΜΑΔΧΝΥΑ',
  devanagari: 'तमेश भावे',
  greek: 'ΤΑΜΕΣ ΜΠΑΒΕ',
  marathi: 'तमेश भावे',
} as const;

export const CONTACT = {
  email: 'tameshbhave1@gmail.com',
  emailSecondary: 'tameshbhave@gmail.com',
  phone: '+91 7020536632',
  whatsappUrl: 'https://wa.me/917020536632',
  whatsappDisplay: '+91 7020536632',
} as const;

export interface Social {
  id: string;
  name: string;
  handle: string;
  url: string;
  category: 'Social' | 'Developer' | 'Learning';
  preview: string;
}

export const SOCIALS: Social[] = [
  { id: 'github', name: 'GitHub', handle: '@TAMESH-ACE-CODErS', url: 'https://github.com/TAMESH-ACE-CODErS', category: 'Developer', preview: 'Live public repos, recent commits and contribution heatmap.' },
  { id: 'linkedin', name: 'LinkedIn', handle: '/in/tamesh-bhave-6110bb321', url: 'https://www.linkedin.com/in/tamesh-bhave-6110bb321/', category: 'Social', preview: 'Professional network and selected work history.' },
  { id: 'peerlist', name: 'Peerlist', handle: '@tameshbhave', url: 'https://peerlist.io/tameshbhave', category: 'Social', preview: 'Peer-reviewed developer community presence.' },
  { id: 'producthunt', name: 'Product Hunt', handle: '@tamesh_bhave', url: 'https://www.producthunt.com/@tamesh_bhave', category: 'Social', preview: 'Launches and community feedback loops.' },
  { id: 'youtube', name: 'YouTube', handle: '@tameshbhave', url: 'https://www.youtube.com/@tameshbhave', category: 'Social', preview: 'Build logs, dev logs and 3D process films.' },
  { id: 'substack', name: 'Substack', handle: '@tameshbhave', url: 'https://substack.com/@tameshbhave', category: 'Social', preview: 'Essays on engineering, fitness and craft.' },
  { id: 'devto', name: 'Dev.to', handle: '@tameshbhave1', url: 'https://dev.to/tameshbhave1', category: 'Social', preview: 'Technical write-ups and deep dives.' },
  { id: 'hashnode', name: 'Hashnode', handle: '@tameshbhave', url: 'https://hashnode.com/@tameshbhave', category: 'Social', preview: 'Blogging and engineering notes.' },
  { id: 'stackoverflow', name: 'Stack Overflow', handle: 'users/33184310/tamesh-bhave', url: 'https://stackoverflow.com/users/33184310/tamesh-bhave', category: 'Learning', preview: 'Q&A reputation and problem-solving history.' },
  { id: 'instagram', name: 'Instagram', handle: '@tameshbhave01', url: 'https://www.instagram.com/tameshbhave01/', category: 'Social', preview: 'Studio sketches, gym days and travel.' },
  { id: 'leetcode', name: 'LeetCode', handle: 'u/Tamesh-1', url: 'https://leetcode.com/u/Tamesh-1/', category: 'Learning', preview: '150+ DSA problems solved and contest rating.' },
  { id: 'hackerrank', name: 'HackerRank', handle: 'tamesh_success_1', url: 'https://www.hackerrank.com/profile/tamesh_success_1', category: 'Learning', preview: 'Challenge performance and skill badges.' },
  { id: 'codechef', name: 'CodeChef', handle: 'tameshbhave1', url: 'https://www.codechef.com/users/tameshbhave1', category: 'Learning', preview: 'Quizzes, leaderboards and job funnels.' },
  { id: 'geeksforgeeks', name: 'GeeksforGeeks', handle: 'tameshacecodes', url: 'https://www.geeksforgeeks.org/profile/tameshacecodes', category: 'Learning', preview: 'Interview prep and competitive programming.' },
];

export interface Project {
  id: string;
  name: string;
  url: string;
  tagline: string;
  description: string;
  accent: string;
  /** Tech-stack chips rendered under the description. */
  tags?: string[];
  /**
   * True when the site blocks iframe embedding (e.g. X-Frame-Options /
   * Vercel Deployment Protection). The hover preview then shows the
   * graceful fallback card instead of mounting a doomed iframe.
   */
  embedBlocked?: boolean;
}

export const PROJECTS: Project[] = [
  { id: 'aurel', name: 'Aurel - Ultra-Premium Cafe Demo', url: 'https://aurel-pink.vercel.app/', tagline: '3D model + immersive commerce', description: 'Immersive ultra-premium cafe experience with real-time 3D presentation.', accent: '#e879a9', tags: ['React', 'TypeScript', 'Three.js', 'Framer Motion'] },
  { id: 'sacred-circle', name: 'Sacred Circle - Client Website', url: 'https://sacred-circle-six.vercel.app/', tagline: 'Client launch site', description: 'Production client website delivered end to end.', accent: '#8f7bd8', tags: ['React', 'TypeScript', 'Tailwind CSS'] },
  { id: 'pulsegym', name: 'PulseGym - Fitness Demo Website', url: 'https://gym-demo-lilac-psi.vercel.app/', tagline: 'Fitness demo build', description: 'High-energy fitness studio demo with booking-style UI.', accent: '#5aa9e6', tags: ['React', 'TypeScript', 'Tailwind CSS'] },
  { id: 'shaanvi', name: 'Shaanvi Aanand Tiwari - Custom Portfolio', url: 'https://shaanvi-aanand-tiwari-portfolio.vercel.app', tagline: 'Collaboration', description: 'Custom creative portfolio collaboration.', accent: '#f0a35e', tags: ['React', 'TypeScript', 'Framer Motion'] },
  { id: 'pratham', name: 'Pratham Telang - Portfolio Collaboration', url: 'https://prathamtelang-portfolio.vercel.app/', tagline: 'Collaboration', description: 'Technical collaboration on personal portfolio stack.', accent: '#57b57d', tags: ['React', 'TypeScript', 'Tailwind CSS'] },
  { id: 'automation-demo', name: 'Automation Demo — AI Business Workflow Automation', url: 'https://automation-demo-git-main-tas-projects-d88d4624.vercel.app/', tagline: 'Erster Mond · Workflow Automation Demo', description: 'Live order, inquiry & payment reconciliation demo (Relay) with exception queues, UPI settlement and an ROI calculator — an applied-AI business workflow build for Erster Mond.', accent: '#2dd4bf', tags: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Radix UI', 'Lucide'], embedBlocked: true },
];

export interface TechItem {
  label: string;
  href: string;
  icon: string;
  description: string;
  usage: string;
  proof: string;
}

interface TechGroup { group: string; items: TechItem[]; }

export const TECH_GROUPS: TechGroup[] = [
  { group: 'Core & AI / CV', items: [
    { label: 'Python', href: 'https://www.python.org/', icon: 'python', description: 'General-purpose language used for AI, automation, APIs, and fast prototyping.', usage: 'Production use case: Python as the backbone for AI/CV experiments, data workflows, backend utilities, and problem-solving scripts.', proof: 'Used across applied AI builds, DSA practice, and backend prototypes.' },
    { label: 'OpenCV', href: 'https://opencv.org/', icon: 'opencv', description: 'Computer vision library for image/video processing and real-time visual pipelines.', usage: 'Production use case: OpenCV for vision experiments, frame processing, and practical AI/CV feature exploration.', proof: 'Applied in AI/CV learning builds and computer-vision prototype workflows.' },
    { label: 'NumPy', href: 'https://numpy.org/', icon: 'numpy', description: 'Numerical computing library for arrays, math, and fast vectorized operations.', usage: 'Production use case: NumPy for data transformations, matrix-style computations, and CV/ML preprocessing.', proof: 'Supports Python AI/CV experiments and data-handling tasks.' },
    { label: 'Pandas', href: 'https://pandas.pydata.org/', icon: 'pandas', description: 'Data analysis library for structured datasets and tabular workflows.', usage: 'Production use case: Pandas to clean, inspect, and transform datasets for analysis and model-ready inputs.', proof: 'Used in data-analysis practice and AI workflow preparation.' },
    { label: 'Scikit-Learn', href: 'https://scikit-learn.org/', icon: 'sklearn', description: 'Machine learning toolkit for classical ML models, pipelines, and evaluation.', usage: 'Production use case: Scikit-Learn to experiment with practical ML models, preprocessing, and evaluation flows.', proof: 'Applied in ML learning projects and model prototyping.' },
    { label: 'FastAPI', href: 'https://fastapi.tiangolo.com/', icon: 'fastapi', description: 'Modern Python web framework for high-performance APIs.', usage: 'Production use case: FastAPI to design clean backend endpoints for AI-powered features and product prototypes.', proof: 'Used for API-first backend experiments and service-style app design.' },
    { label: 'Django', href: 'https://www.djangoproject.com/', icon: 'django', description: 'Batteries-included Python framework for secure, scalable web applications.', usage: 'Production use case: Django when a product needs structured backend architecture, auth, and rapid delivery.', proof: 'Used in full-stack Python web app builds and backend architecture practice.' },
    { label: 'Flask (upcoming)', href: 'https://flask.palletsprojects.com/', icon: 'flask', description: 'Lightweight Python microframework for simple services and APIs.', usage: 'Tamesh is expanding Flask for quick microservices and lightweight AI endpoint prototypes.', proof: 'Roadmap-aligned backend tool for fast Python service experiments.' },
  ]},
  { group: 'Web & Tooling', items: [
    { label: 'React / MERN', href: 'https://react.dev/', icon: 'react', description: 'Component-driven frontend development with the React/MERN ecosystem.', usage: 'Engineering application: interactive product UIs, portfolios, and client experiences with React and MERN patterns.', proof: 'Shipped in Aurel, PulseGym, Sacred Circle, and portfolio collaborations.' },
    { label: 'HTML5', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML', icon: 'html5', description: 'Semantic markup foundation for accessible, structured web interfaces.', usage: 'Production use case: semantic HTML to keep interfaces accessible, SEO-aware, and structurally clean.', proof: 'Foundation across all shipped web projects.' },
    { label: 'CSS3', href: 'https://developer.mozilla.org/en-US/docs/Web/CSS', icon: 'css3', description: 'Modern styling for responsive layouts, motion, and visual systems.', usage: 'Production use case: CSS/Tailwind systems for polished responsive UI, animation, and premium visual direction.', proof: 'Used in every shipped portfolio/client demo with custom visual systems.' },
    { label: 'JavaScript / TypeScript', href: 'https://www.typescriptlang.org/', icon: 'javascript-typescript', description: 'Core web languages for interactive apps, with TypeScript for safer scaling.', usage: 'Production use case: JS/TS to ship interactive frontend behavior, typed components, and maintainable app logic.', proof: 'This portfolio and shipped demos are built with modern JS/TS workflows.' },
    { label: 'Git/GitHub', href: 'https://github.com/TAMESH-ACE-CODErS', icon: 'git', description: 'Version control and collaboration for shipping code safely.', usage: 'Production use case: Git/GitHub for versioned delivery, iteration, and public proof of work.', proof: 'Public repos and commit history: github.com/TAMESH-ACE-CODErS.' },
    { label: 'VS Code', href: 'https://code.visualstudio.com/', icon: 'vscode', description: 'Primary development environment for coding, debugging, and shipping.', usage: 'Production use case: VS Code as the daily build environment for web, AI, and product delivery workflows.', proof: 'Core editor across project builds and debugging sessions.' },
    { label: 'Vercel', href: 'https://vercel.com/', icon: 'vercel', description: 'Deployment platform for fast frontend and full-stack web shipping.', usage: 'Production use case: demos and client-facing experiences on Vercel for fast iteration and reliable hosting.', proof: 'Live shipped projects: Aurel, Sacred Circle, PulseGym, portfolio collaborations.' },
    { label: 'Claude CLI', href: 'https://claude.ai/', icon: 'claude', description: 'AI coding assistant workflow for high-velocity implementation and reasoning.', usage: 'Production use case: Claude CLI to accelerate coding, refactors, and structured problem-solving while keeping control of architecture.', proof: 'Used in real build workflows for rapid prototyping and delivery.' },
    { label: 'OpenCode CLI', href: 'https://opencode.ai/', icon: 'opencode', description: 'Agentic coding CLI for orchestrating AI-assisted development workflows.', usage: 'Production use case: OpenCode CLI to run agentic coding sessions and ship complex UI/3D changes efficiently.', proof: 'Used in this portfolio build workflow and iterative delivery.' },
    { label: '.mcp Setup', href: 'https://modelcontextprotocol.io/', icon: 'mcp', description: 'Model Context Protocol setup for connecting AI tools to real context/systems.', usage: 'Tamesh configures MCP-style tool connections to give AI workflows useful project/context access.', proof: 'Used in agent/tooling setup for practical AI-assisted development.' },
    { label: 'Agent Skills Setup', href: 'https://agentskills.io/', icon: 'agentskills', description: 'Reusable skill/workflow packaging for agentic systems.', usage: 'Tamesh sets up agent skills to standardize repeatable workflows and improve execution quality.', proof: 'Used in agentic coding environment configuration and workflow design.' },
    { label: 'Playwright', href: 'https://playwright.dev/', icon: 'playwright', description: 'End-to-end browser automation and testing framework.', usage: 'Production use case: Playwright to validate real UI flows, interactions, and regressions before shipping.', proof: 'Applied for UI smoke checks and interaction verification workflows.' },
    { label: 'Three.js / React Three Fiber', href: 'https://threejs.org/', icon: 'threejs', description: 'Web 3D engine and React renderer for interactive 3D experiences.', usage: 'Engineering application: the portfolio\'s 3D face/body stages, lighting, and scroll-driven motion with Three.js/R3F.', proof: 'Live in this portfolio hero 3D model stages and interactive controls.' },
    { label: 'Framer Motion', href: 'https://www.framer.com/motion/', icon: 'framermotion', description: 'Animation library for React interfaces and transitions.', usage: 'Production use case: Framer Motion for cinematic reels, hover reveals, and polished micro-interactions.', proof: 'Used across portfolio transitions, marquees, modals, and interactive UI.' },
    { label: 'Web Audio API', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API', icon: 'webaudio', description: 'Browser-native audio synthesis and control.', usage: 'Production use case: Web Audio to craft gesture-safe transition sound design (deep bass/chimes).', proof: 'Used in intro/theme reel audio engine behavior.' },
    { label: 'Docker', href: 'https://www.docker.com/', icon: 'docker', description: 'Container platform for consistent environments and deployment workflows.', usage: 'Production use case: Docker-minded workflows to keep builds reproducible and ready for real deployment.', proof: 'Applied as a modern delivery/deployment practice in engineering workflow.' },
    { label: 'Ponytail (Pythonic tooling)', href: 'https://docs.python.org/3/', icon: 'ponytail', description: 'Modern Pythonic data/dev tooling approach for clean Python systems and pragmatic workflows.', usage: 'Execution standard: Pythonic tooling patterns to structure data/models and keep Python code maintainable.', proof: 'Used as part of practical Python architecture and tooling decisions.' },
    { label: 'Postman / REST APIs', href: 'https://www.postman.com/', icon: 'postman', description: 'API platform for designing, testing, and documenting REST workflows.', usage: 'Production use case: Postman and REST API workflows to test endpoints, debug integrations, and validate backend behavior.', proof: 'Used in API testing/debugging across backend and product builds.' },
    { label: 'Linux / Bash', href: 'https://www.gnu.org/software/bash/', icon: 'bash', description: 'Command-line environment and shell scripting for developer productivity.', usage: 'Production use case: Linux/Bash commands for local dev workflows, automation, and system-level control.', proof: 'Applied in daily development, tooling, and environment workflows.' },
    { label: 'Git / GitHub Actions', href: 'https://github.com/features/actions', icon: 'githubactions', description: 'Version control plus CI automation workflows.', usage: 'Production use case: Git/GitHub for shipping and GitHub Actions concepts for automated checks and delivery pipelines.', proof: 'Public GitHub workflow and CI-minded delivery practice.' },
    { label: 'LeetCode (150+ DSA)', href: 'https://leetcode.com/u/Tamesh-1/', icon: 'leetcode', description: 'Data structures and algorithms practice for problem-solving depth.', usage: 'Tamesh trains DSA consistently to sharpen logic, speed, and interview-grade problem solving.', proof: '150+ DSA problems solved (LeetCode profile: u/Tamesh-1).' },
  ]},
  { group: 'Non-Technical & Execution', items: [
    { label: 'Sales & Cold Calling', href: '#contact', icon: 'sales', description: 'Direct outreach and conversion-focused communication.', usage: 'Production use case: sales and cold-calling discipline to pitch value clearly and open real client opportunities.', proof: 'Applied in outreach, client acquisition efforts, and project conversations.' },
    { label: 'Market Research', href: '#contact', icon: 'research', description: 'Understanding users, competitors, and positioning before building.', usage: 'Tamesh researches audience and market context to shape offers, messaging, and product decisions.', proof: 'Used before demos/client builds to align solution and positioning.' },
    { label: 'Communication & Public Speaking', href: '#contact', icon: 'speaking', description: 'Clear articulation of ideas to teams, clients, and audiences.', usage: 'Tamesh communicates technical work in simple, confident language for collaboration and pitching.', proof: 'Used in presentations, team execution, and client-facing delivery.' },
    { label: 'Leadership & Team Execution', href: '#contact', icon: 'leadership', description: 'Driving outcomes through ownership, coordination, and momentum.', usage: 'Tamesh leads by taking responsibility, unblocking progress, and pushing work to shipped outcomes.', proof: 'Demonstrated in team projects, event performance, and end-to-end delivery.' },
    { label: 'Problem Solving', href: '#contact', icon: 'problem', description: 'Breaking ambiguous challenges into solvable systems.', usage: 'Execution standard: structured problem-solving across engineering bugs, product UX, and execution constraints.', proof: 'Reflected in DSA practice, hackathon performance, and shipped builds.' },
    { label: 'Aptitude', href: '#contact', icon: 'aptitude', description: 'Core reasoning ability across logic, patterns, and quantitative thinking.', usage: 'Production use case: aptitude strength to learn fast, reason clearly, and perform under pressure.', proof: 'Supports competitive problem-solving and technical execution.' },
    { label: 'Time & Planning Systems', href: '#contact', icon: 'planning', description: 'Planning systems for consistent output and high-velocity execution.', usage: 'Production use case: structured planning/time-blocking to balance building, learning, fitness, and delivery.', proof: 'Visible in disciplined multi-project shipping and daily execution habits.' },
    { label: 'AEO / SEO / GEO & Prompt Engineering', href: '#contact', icon: 'seo', description: 'Search/answer optimization and prompt design for visibility and AI workflows.', usage: 'Execution standard: SEO/AEO/GEO thinking and prompt engineering to improve discoverability and AI output quality.', proof: 'Used in portfolio/content strategy and AI-assisted build workflows.' },
    { label: 'Mentorship', href: '#contact', icon: 'mentorship', description: 'Guiding juniors and peers through builds, debugging, and career direction with clear feedback loops.', usage: 'Production use case: mentorship to help others ship faster — breaking down problems, reviewing work, and turning mistakes into repeatable lessons.', proof: 'Applied in peer learning, collaboration builds, and guiding others through portfolio and project execution.' },
    { label: 'Guide', href: '#contact', icon: 'guide', description: 'Step-by-step guidance and playbooks that turn complex builds into clear, repeatable systems.', usage: 'Execution standard: creating practical guides that document workflows, decisions, and next steps so others can follow and execute independently.', proof: 'Used in documenting build workflows, onboarding peers, and making complex processes easy to follow.' },
  ]},
];

export const FUTURE_BADGES: { label: string; description: string; usage: string; proof: string; href: string }[] = [
  { label: 'Forward Deployed Engineering (FDE)', description: 'Engineering close to real users/problems to ship high-impact solutions fast.', usage: 'Tamesh is building toward FDE by combining product sense, client communication, and rapid technical delivery.', proof: 'Direction aligned with client builds, demos, and problem-first execution.', href: 'https://www.palantir.com/careers/students-scholarships/forward-deployed-software-engineer/' },
  { label: 'MLOps', description: 'Operational practices for deploying, monitoring, and maintaining ML systems reliably.', usage: 'Execution standard: to extend AI builds into production-grade pipelines with deployment and monitoring discipline.', proof: 'Next-step roadmap from applied AI/CV and backend API foundations.', href: 'https://ml-ops.org/' },
  { label: 'DevOps', description: 'Culture and tooling for reliable delivery, automation, and infrastructure operations.', usage: 'Tamesh is expanding toward DevOps to ship faster with better deployment, automation, and reliability.', proof: 'Roadmap built on current shipping/deployment workflow (GitHub + Vercel + CI mindset).', href: 'https://about.gitlab.com/topics/devops/' },
];

export const ACHIEVEMENTS: string[] = [
  'E-Summit IIT Bombay - Top 8 rank out of 100+ teams',
  '150+ LeetCode DSA problems solved',
  'Hackathons, Sales & Cold Calling outreach, Market Research, AEO / SEO / GEO optimization, Prompt Engineering',
];

export type BookCategory = 'self-development' | 'comic-story';

export interface Book {
  /** Ledger sequence such as "1.4" or "2.1", when known. */
  seq?: string;
  title: string;
  author: string;
  slug: string;
  cover: string;
  gradient: string;
  takeaway: string;
  status: 'Completed' | 'In Progress';
  accent: string;
  image?: string;
  category: BookCategory;
  taught?: string;
  significance?: string;
  readerUrl?: string;
}

export const BOOKS: Book[] = [
  { title: 'Deep Work', author: 'Cal Newport', slug: 'deep-work', cover: 'DW', accent: '#60a5fa', gradient: 'linear-gradient(160deg,#0b1220 0%,#1e3a5f 45%,#0b1020 100%)', takeaway: 'Focused blocks beat fragmented effort for deep engineering.', status: 'Completed', category: 'self-development' },
  { title: 'Atomic Habits', author: 'James Clear', slug: 'atomic-habits', cover: 'AH', accent: '#f59e0b', gradient: 'linear-gradient(160deg,#fffaf0 0%,#fde68a 40%,#f59e0b 100%)', takeaway: 'Small repeatable systems compound into identity-level change.', status: 'Completed', category: 'self-development' },
  { title: 'The Design of Everyday Things', author: 'Don Norman', slug: 'the-design-of-everyday-things', cover: 'DOET', accent: '#2563eb', gradient: 'linear-gradient(160deg,#1d4ed8 0%,#60a5fa 45%,#eff6ff 100%)', takeaway: 'Clarity of affordance is the core of good product design.', status: 'Completed', category: 'self-development' },
  { title: 'Meditations', author: 'Marcus Aurelius', slug: 'meditations', cover: 'M', accent: '#d97706', gradient: 'linear-gradient(160deg,#3f2a14 0%,#92400e 45%,#1c1917 100%)', takeaway: 'Practiced stoicism for resilience under delivery pressure.', status: 'In Progress', category: 'self-development' },
  { title: 'The Alchemist', author: 'Paulo Coelho', slug: 'the-alchemist', cover: 'A', accent: '#fb923c', gradient: 'linear-gradient(160deg,#7c2d12 0%,#ea580c 45%,#fef3c7 100%)', takeaway: 'Personal legend work - listening before building.', status: 'In Progress', category: 'self-development' },
];

export const NAME_MEANING = {
  primary: 'TAMESH',
  former: 'TAMEESH',
  formerDevanagari: 'तमिश',
  meaning: 'Lord of Darkness - God of Night - poetically, The Moon.',
  rootWord: 'Tama (तम)',
  rootMeaning: 'Darkness / Night',
  suffix: '-esh (ईश)',
  suffixMeaning: 'Lord / Ruler',
  totalMeaning: 'Lord of Darkness (and poetically, The Moon, which rules the night sky).',
  surname: 'BHAVE',
  surnameOrigin: 'Marathi surname derived from the Sanskrit word bhava / bhava (भाव)',
  surnameMeaning: 'Emotion, feeling, state of being, or existence.',
  petName: 'SAMADHNYA / SAMADHANAYA',
  petBase: 'Samadhana (समाधान)',
  petBaseMeaning: 'For peace of mind, for resolution / solution, or toward deep focus and contentment.',
  petSuffix: '-aya (आय)',
  petSuffixMeaning: 'Sanskrit dative case - "for" or "unto".',
  petLiteralMeaning: 'For contentment, for a solution, or for inner stillness.',
  petRelated: [
    'Samadhan (समाधान - satisfaction, contentment, or solution)',
    'Samadhaya (समाधाय - Sanskrit indeclinable form meaning "having focused the mind" or "being intent upon")',
  ],
} as const;

export const ADMIN_PIN = '200516';
/**
 * Deployed `Tamesh Portfolio` Apps Script Web App.
 * Overridable through VITE_SHEETS_API_URL (or at runtime in /admin).
 */
export const SHEETS_API_URL: string =
  (import.meta.env.VITE_SHEETS_API_URL as string) ||
  'https://script.google.com/macros/s/AKfycbyN4Ck-GbFL9TUxaz2_BmdWeXaB3bOOBILrCsT5nxZ8_s2HvWjWa-JAKQBGZaWtL8o9pg/exec';
/** Admin write token for the same Web App (overridable through VITE_SHEETS_WRITE_TOKEN). */
export const SHEETS_WRITE_TOKEN: string =
  (import.meta.env.VITE_SHEETS_WRITE_TOKEN as string) || 'DARK_APEX_200516_SYNC';
export const RESUME_PUBLIC_PATH = '/resumes/tamesh-bhave-resume.pdf';
export const RESUME_IMAGE_PUBLIC_PATH = '/resumes/tamesh-bhave-resume.jpg';
