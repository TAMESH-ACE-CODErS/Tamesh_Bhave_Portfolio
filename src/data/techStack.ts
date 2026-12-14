export interface TechItem {
  id: string;
  label: string;
  href: string;
  color: string;
  blurb: string;
  builtWith: string;
}

export const TECH_STACK: TechItem[] = [
  { id: 'python', label: 'Python', href: 'https://www.python.org/', color: '#3776ab', blurb: 'General-purpose language powering CV pipelines, AI agents and backend services.', builtWith: 'OpenCV vision systems, FastAPI AI services, ML training, automation scripts' },
  { id: 'opencv', label: 'OpenCV', href: 'https://opencv.org/', color: '#ee3124', blurb: 'Computer vision library for image processing and feature detection.', builtWith: 'Real-time vision pipelines and pose capture experiments' },
  { id: 'numpy', label: 'NumPy', href: 'https://numpy.org/', color: '#4dabcf', blurb: 'Numerical array computing for fast linear algebra.', builtWith: 'ML data preparation and matrix math' },
  { id: 'pandas', label: 'Pandas', href: 'https://pandas.pydata.org/', color: '#6f7bd8', blurb: 'DataFrames for tabular analysis and cleaning.', builtWith: 'Dataset exploration and feature pipelines' },
  { id: 'sklearn', label: 'Scikit-Learn', href: 'https://scikit-learn.org/', color: '#f89939', blurb: 'Classical machine learning toolkit.', builtWith: 'Baseline classifiers, regression, and ML evaluation' },
  { id: 'fastapi', label: 'FastAPI', href: 'https://fastapi.tiangolo.com/', color: '#009688', blurb: 'Async high-performance Python API framework.', builtWith: 'AI inference and model-serving APIs' },
  { id: 'django', label: 'Django', href: 'https://www.djangoproject.com/', color: '#44b78b', blurb: 'Batteries-included full-stack Python framework.', builtWith: 'Admin panels and content-driven backends' },
  { id: 'flask', label: 'Flask', href: 'https://flask.palletsprojects.com/', color: '#7fd6a6', blurb: 'Lightweight WSGI micro-framework for rapid prototypes.', builtWith: 'MVPs and internal tools' },
  { id: 'react', label: 'React', href: 'https://react.dev/', color: '#61dafb', blurb: 'Component-driven UI engine for rich interfaces.', builtWith: 'Dashboards, 3D product UIs, design systems, portfolios' },
  { id: 'typescript', label: 'TypeScript', href: 'https://www.typescriptlang.org/', color: '#3178c6', blurb: 'Static typing for scalable JS codebases.', builtWith: 'Production-grade React apps and safer refactors' },
  { id: 'javascript', label: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', color: '#f7df1e', blurb: 'Dynamic scripting powering client and server.', builtWith: 'Full-stack web apps, interactions, and tooling' },
  { id: 'html5', label: 'HTML5', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML', color: '#e34f26', blurb: 'Semantic document structure.', builtWith: 'Accessible, SEO-aware product surfaces' },
  { id: 'css3', label: 'CSS3 / Tailwind', href: 'https://tailwindcss.com/', color: '#06b6d4', blurb: 'Layout, typography, responsive systems and visual craft.', builtWith: 'Design systems, premium dark/light themes, motion UI' },
  { id: 'threejs', label: 'Three.js / R3F', href: 'https://threejs.org/', color: '#d6d3cd', blurb: 'Web 3D rendering and React Three Fiber scene composition.', builtWith: 'Interactive 3D face/body hero stages and scroll-driven motion' },
  { id: 'framermotion', label: 'Framer Motion', href: 'https://www.framer.com/motion/', color: '#e879f9', blurb: 'Production-grade animation library for React.', builtWith: 'Cinematic reels, hover reveals, micro-interactions, transitions' },
  { id: 'webaudio', label: 'Web Audio API', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API', color: '#22d3ee', blurb: 'Native browser audio synthesis and control.', builtWith: 'Theme-reel sub-bass/chime sound design with gesture-safe playback' },
  { id: 'playwright', label: 'Playwright', href: 'https://playwright.dev/', color: '#45ba4b', blurb: 'End-to-end browser automation and testing.', builtWith: 'UI flow verification, regression checks, and interaction smoke tests' },
  { id: 'docker', label: 'Docker', href: 'https://www.docker.com/', color: '#2496ed', blurb: 'Containerization for consistent dev and deploy environments.', builtWith: 'Reproducible local setups and deployment-ready workflows' },
  { id: 'postman', label: 'Postman / REST APIs', href: 'https://www.postman.com/', color: '#ff6c37', blurb: 'API design, testing, and documentation for REST workflows.', builtWith: 'Endpoint testing, request debugging, and integration validation' },
  { id: 'linux', label: 'Linux / Bash', href: 'https://www.gnu.org/software/bash/', color: '#89e051', blurb: 'Command-line workflows and shell scripting fundamentals.', builtWith: 'Dev environment control, automation, and daily engineering workflows' },
  { id: 'githubactions', label: 'Git / GitHub Actions', href: 'https://github.com/features/actions', color: '#2088ff', blurb: 'Version control and CI automation for reliable delivery.', builtWith: 'Source control, CI-minded checks, and shipping workflows' },
  { id: 'vite', label: 'Vite', href: 'https://vite.dev/', color: '#646cff', blurb: 'Fast frontend build tool and dev server.', builtWith: 'This portfolio dev/build pipeline with instant HMR' },
  { id: 'mongodb', label: 'MongoDB', href: 'https://www.mongodb.com/', color: '#47a248', blurb: 'Document-oriented NoSQL database.', builtWith: 'Rapid iteration and flexible schemas' },
  { id: 'postgresql', label: 'PostgreSQL', href: 'https://www.postgresql.org/', color: '#336791', blurb: 'Advanced open-source relational database.', builtWith: 'Transactional backends and ledgers' },
  { id: 'git', label: 'Git / GitHub', href: 'https://github.com/TAMESH-ACE-CODErS', color: '#eceae6', blurb: 'Version control and collaborative workflow.', builtWith: 'Daily commits, branching, PR reviews, public proof of work' },
  { id: 'vscode', label: 'VS Code', href: 'https://code.visualstudio.com/', color: '#007acc', blurb: 'Primary IDE for engineering.', builtWith: 'Daily driver for all builds' },
  { id: 'vercel', label: 'Vercel', href: 'https://vercel.com/', color: '#eceae6', blurb: 'Edge deployment platform for frontend.', builtWith: 'Shipping live demos and client sites' },
  { id: 'claude', label: 'Claude CLI', href: 'https://claude.ai/', color: '#d97757', blurb: 'Anthropic agentic coding assistant.', builtWith: 'Agentic coding workflows, refactors, and scaffolding' },
  { id: 'opencode', label: 'OpenCode CLI', href: 'https://opencode.ai/', color: '#5eead4', blurb: 'Open-source AI coding agent.', builtWith: 'Autonomous task execution and high-velocity iteration' },
  { id: 'ponytail', label: 'Ponytail (Pythonic)', href: 'https://docs.python.org/3/', color: '#ffd43b', blurb: 'Modern Pythonic/object-relational & developer tooling mindset for clean Python systems.', builtWith: 'Cleaner Python architecture, data modeling, and pragmatic developer tooling choices' },
  { id: 'mcp', label: 'MCP', href: 'https://modelcontextprotocol.io/', color: '#8b5cf6', blurb: 'Model Context Protocol for tool integration.', builtWith: 'Agent toolchains and context servers' },
  { id: 'taste', label: 'Taste / Design Sense', href: '#work', color: '#c8a15a', blurb: 'High-craft UI/UX discernment: typography, spacing, motion, and aesthetic judgment.', builtWith: 'Premium visual direction, micro-interactions, and product feel across shipped builds' },
];

