import { 
  Database, Palette, Bot, Terminal, 
  Gamepad2, Music2, Dumbbell, Languages,
  Award,
  GraduationCap
} from 'lucide-react';

import { 
  FaPython, FaJsSquare, FaReact, FaJava, FaAws, 
  FaHtml5, FaNode, FaDocker, FaGitAlt, FaLinux, 
  FaBrain
} from 'react-icons/fa';

import { 
  SiFigma, SiCplusplus, SiFlask, 
  SiN8N, SiNextdotjs, SiCss3, SiMysql
} from 'react-icons/si';

import { BiLogoPostgresql, BiLogoTailwindCss, BiLogoTypescript } from "react-icons/bi";
import { DiGoogleCloudPlatform, DiRedis } from "react-icons/di";
import { Project, ExperienceItem, Skill, Credential } from './types';

export const HERO_ROLES = [
  "Software Engineer",
  "Data Scientist",
  "UI/UX Designer",
  "AI Specialist"
];

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'NeuroFinance Dashboard',
    description: 'Real-time financial analytics platform powered by predictive ML models. Visualizes market trends using D3.js with a glassy UI.',
    longDescription: 'NeuroFinance represents a paradigm shift in how individual traders interact with complex market data. By integrating real-time sentiment analysis with traditional technical indicators, the dashboard provides a holistic view of market health. The interface was designed to minimize cognitive load while maximizing information density, utilizing a "dark glass" aesthetic to reduce eye strain during long trading sessions.',
    image: 'https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1642790106117-e829e14a795f?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['React', 'Python', 'TensorFlow', 'D3.js'],
    category: 'Data Science',
    categories: ['Data Science', 'AI Innovations', 'Software'],
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true',
    views: 320,
    timeline: '3 Months (Spring 2025)',
    role: 'Lead AI & Frontend Developer',

    // AI/ML Case Study fields
    projectType: 'ai_ml_case_study',
    problem: 'Traditional financial analysis tools fail to capture real-time social sentiment, leading to delayed market responses. Manual parsing of massive financial news feeds is slow and inconsistent.',
    goal: 'Build an automated model to classify news sentiments into positive, negative, or neutral categories with high accuracy and low latency.',
    outcome: 'Achieved 91.5% classification accuracy with stable real-time synchronization between the prediction pipeline and frontend React client.',
    datasetSize: '50,000 news articles & tweets',
    datasetClasses: 'Positive, Negative, Neutral',
    datasetSource: 'Kaggle & Twitter API stream',
    datasetPreprocessing: 'Tokenization, lemmatization, stop-words removal, and custom TF-IDF pruning.',
    modelUsed: 'BERT-Base-Uncased fine-tuned',
    modelApproach: 'Fine-tuned using Hugging Face Transformers and optimized via PyTorch with customized dropout layers.',
    modelTraining: '3 epochs, AdamW optimizer, batch size 32, linear learning rate scheduler.',
    modelEvaluation: 'Evaluation performed on a 20% holdout validation dataset using accuracy, precision, and recall.',
    pipelineSteps: ['Raw Data Ingestion', 'Cleaning & Filtering', 'Tokenization (BERT)', 'Model Inference', 'Post-processing', 'D3 Dashboard Update'],
    resultsMetrics: [
      { label: 'Accuracy', value: '92%' },
      { label: 'Precision', value: '91%' },
      { label: 'Recall', value: '91%' },
      { label: 'F1-Score', value: '93%' }
    ],
    confusionMatrix: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
    trainingCurve: 'https://images.unsplash.com/photo-1543286386-7a39e2d90806?q=80&w=800&auto=format&fit=crop',
    challengesSolutions: [
      { challenge: 'Processing high-frequency WebSocket data streams without causing UI jank.', solution: 'Implemented a Web Worker to handle data ingestion and parsing off the main thread.' },
      { challenge: 'Visualizing 50,000+ data points in real-time using D3.js on canvas.', solution: 'Utilized D3.js with HTML5 Canvas instead of SVG for high-performance rendering of large datasets.' },
      { challenge: 'Synchronizing backend Python ML model predictions with frontend React state.', solution: 'Designed a custom WebSocket protocol with binary message formats to reduce payload size by 40%.' }
    ],
    keyInsights: [
      { title: 'Context Matters', description: 'Context markers are more predictive than individual keywords in financial vocabulary.' },
      { title: 'Data Cleaning Payoff', description: 'Rigorous data preprocessing and cleaning improved classification accuracy by over 12%.' },
      { title: 'LLM Robustness', description: 'BERT-based structures generalize across market news domains far better than LSTM baselines.' }
    ] as any,
    whatILearned: 'I learned the critical importance of data quality in NLP projects. Fine-tuning and evaluation strategies have a massive impact on real-world generalization.',
    nextSteps: [
      'Experiment with larger models like RoBERTa or DeBERTa.',
      'Deploy the model as a lightweight serverless microservice using FastAPI.',
      'Incorporate multi-lingual support for international financial feeds.'
    ]
  },
  {
    id: '2',
    title: 'Aether Design System',
    description: 'A comprehensive React component library focusing on accessibility and glassmorphism aesthetics.',
    longDescription: 'Aether is a design system built for the next generation of web applications that prioritize depth and texture. It provides a set of highly customizable, accessible-by-default components that implement the glassmorphism trend without sacrificing performance or usability.',
    image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['TypeScript', 'Storybook', 'Tailwind', 'Figma'],
    category: 'UI/UX Design',
    categories: ['UI/UX Design', 'Software'],
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true',
    views: 450,
    timeline: '2 Months (Winter 2024)',
    role: 'Lead UI/UX Designer & Frontend Engineer',

    // UI/UX / Figma Design fields
    projectType: 'ui_ux_design',
    designBrief: 'Create a modern, clean, and intuitive dashboard UI kit that enables finance professionals to monitor complex financial portfolios with a glassy, minimal look.',
    targetUsers: 'Finance managers, portfolio analysts, and retail investors looking for modern analytics.',
    researchInspiration: [
      'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=800&auto=format&fit=crop'
    ],
    designProcessSteps: ['User Research', 'Information Architecture', 'Wireframing', 'Design System creation', 'Hi-Fi Prototyping'],
    designSystem: {
      colors: [
        { name: 'Obsidian Black', hex: '#020617' },
        { name: 'Liquid Blue', hex: '#3b82f6' },
        { name: 'Frosted White', hex: 'rgba(255,255,255,0.1)' }
      ],
      typography: ['Inter (Bold/SemiBold/Regular)', 'Space Grotesk (Headers)'],
      componentsList: ['Glass Cards', 'Frosted Badges', 'Input fields', 'Navigation sidebar', 'Custom charts']
    },
    selectedScreens: [
      { screenName: 'Portfolio Dashboard', screenImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop' },
      { screenName: 'Transactions Analysis', screenImage: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?q=80&w=800&auto=format&fit=crop' },
      { screenName: 'Mobile Trading View', screenImage: 'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=800&auto=format&fit=crop' }
    ],
    uxDecisions: [
      'Simplified Navigation: Grouped related views together to minimize screen hopping.',
      'Contrast Ratios: Optimized background blurs to guarantee readability in both light and dark conditions.',
      'Reduced Cognitive Load: Replaced text heavy alerts with color-coded status badges.'
    ],
    iterations: [
      {
        title: 'Dashboard Grid Layout',
        beforeImage: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?q=80&w=800&auto=format&fit=crop',
        afterImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop',
        explanation: 'Moved from a cramped 3-column static structure to a modular responsive dashboard layout that adapts cleanly to tablet size.'
      }
    ],
    whatILearned: 'I learned that design systems require constant documentation and tight developer handoff guidelines. Balancing aesthetics with accessibility contrast ratios is key.',
    nextSteps: [
      'Expand components to support React Native apps.',
      'Establish automated visual regression pipelines with Storybook.',
      'Optimize CSS backdrop filters to work reliably on older web browsers.'
    ]
  },
  {
    id: '3',
    title: 'OmniAgent Chat',
    description: 'Autonomous AI agent capable of scheduling, email summarization, and task management via natural language.',
    longDescription: 'OmniAgent is an intelligent automation platform designed to link calendar feeds, email archives, and task managers into a single NLP-driven interface. By combining a natural language wrapper with localized API executors, the system acts as a digital assistant that schedules events, sends emails, and automates notifications seamlessly.',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['LangChain', 'OpenAI API', 'Next.js', 'n8n'],
    category: 'AI Innovations',
    categories: ['AI Innovations', 'Software'],
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true',
    views: 180,
    timeline: '4 Months (Fall 2025)',
    role: 'AI Automation Engineer',

    // Automation System fields
    projectType: 'automation_system',
    overviewText: 'OmniAgent automates routine developer workflows—such as email triaging, meeting bookings, and task syncing—using natural language commands processed by LLMs and dispatched to system integrations.',
    keyBenefits: [
      '80% reduction in manual email categorization.',
      'Instant calendar booking without third-party links.',
      'Automatic Jira ticket creation based on Slack logs.'
    ],
    architectureDiagram: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop',
    workflowSteps: [
      'User inputs natural language command (e.g., "Schedule a sync with team").',
      'OmniAgent processes text with OpenAI GPT API to extract intent.',
      'LangChain router dispatches execution task to n8n webhook.',
      'n8n syncs with Google Calendar API to check availability.',
      'Meeting is scheduled and a confirmation notification is posted to Slack.'
    ],
    challengesSolutions: [
      { challenge: 'Ensuring model accuracy in parameter extraction (e.g. times and emails).', solution: 'Designed strict JSON-schema parser constraints with Zod and provided few-shot prompt examples.' },
      { challenge: 'Handling rate limits and delays on external calendar webhooks.', solution: 'Configured asynchronous queues using Redis and Celery to manage rate-limited APIs.' }
    ],
    whatILearned: 'I discovered that prompt engineering alone is not sufficient; building resilient parsing safeguards and retry queues is what makes an AI system production-ready.',
    nextImprovements: [
      'Integrate voice-to-text control using OpenAI Whisper.',
      'Build a local SQLite agent-memory store for personalized context.',
      'Add support for MS Outlook and Microsoft Teams.'
    ]
  },
  {
    id: '4',
    title: 'Visionary AR App',
    description: 'Mobile AR application for interior design visualization using depth sensing.',
    longDescription: 'Visionary AR is an immersive iOS app that allows home owners to preview furniture placement and room layouts in real-time. By harnessing high-precision spatial coordinates, the app places realistic 3D models into real-world spaces with proper lighting and shadow simulation.',
    image: 'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['Swift', 'ARKit', 'Unity', 'Tailwind'],
    category: 'Software',
    categories: ['Software', 'AI Innovations'],
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true',
    views: 290,
    timeline: '5 Months (Summer 2024)',
    role: 'Lead AR Developer & Architect',

    // Software / App fields
    projectType: 'software_app',
    overviewText: 'A modern mobile application designed to simplify interior design. Users capture spatial scans of their rooms and drag-and-drop highly accurate 3D catalog items directly into their environment.',
    keyFeatures: [
      { title: 'Spatial Scanning', description: 'LiDAR depth scanning yields accurate coordinates down to the millimeter.' },
      { title: 'Real-Time Lighting', description: 'Matches virtual furniture shading with ambient room lighting dynamically.' },
      { title: 'Catalog Syncing', description: 'Connects with cloud database products instantly using GraphQL APIs.' }
    ],
    userFlowSteps: [
      'Scan the target room to establish floor plane.',
      'Browse and select furniture item from Catalog.',
      'Drag and place the 3D model in the camera view.',
      'Adjust scaling, rotation, and custom material settings.',
      'Save configuration and export design specs to PDF.'
    ],
    architectureDiagram: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    architectureDiagrams: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
    ],
    architectureText: 'The iOS client runs on ARKit to process camera frames and depth buffers. SceneKit manages the local nodes and shaders, while a backend server aggregates furniture assets and syncing data.',
    engineeringChallenges: [
      { issue: 'AR drift where placed 3D items would slide out of alignment.', impact: 'Ruined user immersion and made measurements untrustworthy.', solution: 'Combined LiDAR anchor meshes with feature-point tracking for stable anchoring.' },
      { issue: 'High battery usage and device heating during prolonged scans.', impact: 'Reduced app usage session length on older iOS devices.', solution: 'Optimized rendering loop to drop to 30 FPS during idle scanning and capped texture resolutions.' }
    ],
    performanceOptimizations: [
      'Asset lazy-loading to optimize initial launch footprint.',
      'Texture compression utilizing ASTC formats reducing GPU overhead.',
      'Local caching of furniture models using SQLite.'
    ],
    visualShowcase: [
      'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=800&auto=format&fit=crop'
    ],
    whatILearned: 'I gained deep knowledge in mobile graphic rendering and real-time computer vision frameworks. Math skills in matrix transformations and 3D geometry are crucial for AR.',
    nextVersion: [
      'Collaborative design sessions where multiple users join the same AR space.',
      'Generative AI suggestions for furniture styles based on room context.',
      'Android version using ARCore.'
    ]
  }
];


export const EXPERIENCE: ExperienceItem[] = [
  {
    id: '1',
    role: 'AI Trainer',
    company: 'Handshake MOVE Fellowship',
    date: 'Aug 2025 - Present',
    description: [
      'Benchmark LLM performance in bioinformatics, increasing accuracy through scientific validation of domain-specific prompts and responses.',
      'Evaluate model truthfulness and reliability against primary sources, establishing rigorous groundings to audit the integrity of automated technical reasoning.',
      'Perform comparative analysis of model variants by ranking responses and authoring gold-standard answers to optimize linguistic nuance and instruction following.'
    ]
  },
  {
    id: '2',
    role: 'Fullstack Software Engineer',
    company: 'DS Soft Technology',
    date: 'Feb - Jul 2025',
    description: [
      'Configured secure AWS Amplify authentication and authorization flows to manage user sessions and protect sensitive cloud database resources.',
      'Architected scalable PostgreSQL databases on AWS RDS, focusing on relational schema design to ensure long-term data integrity and performance.',
      'Developed modular TypeScript data access layers to decouple backend logic from frontend components, enhancing overall system maintainability and code reusability.',
    ]
  },
];

export const CREDENTIALS: Credential[] = [
  { 
    id: '1', 
    title: 'Bachelor of Science in Computer Science', 
    issuer: 'University of Illinois Urbana-Champaign', 
    date: '2024', 
    type: 'Education',
    icon: GraduationCap,
    imageUrl: 'https://brand.illinois.edu/wp-content/uploads/2024/02/Block-I-orange-blue-background.png'
  },
  { 
    id: '2', 
    title: 'Associate of Science in Computer Science', 
    issuer: 'Parkland College', 
    date: '2022', 
    type: 'Education',
    icon: GraduationCap,
    imageUrl: 'https://cdn.brandfetch.io/idTzH1Bnp4/w/400/h/400/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1763774515384'
  },
  { 
    id: '3', 
    title: 'Google Advanced Data Analytics', 
    issuer: 'Google', 
    date: 'Apr 2025', 
    type: 'Certificate',
    icon: Award,
    imageUrl: 'https://cdn.brandfetch.io/id6O2oGzv-/w/400/h/400/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1731911483528',
    url: 'https://coursera.org/share/8d0decdf0de7db95ebd82a572e4a418d'
  },
  { 
    id: '4', 
    title: 'Google UX Design Professional Certificate', 
    issuer: 'Google', 
    date: 'Jan 2022', 
    type: 'Certificate',
    icon: Award,
    imageUrl: 'https://cdn.brandfetch.io/id6O2oGzv-/w/400/h/400/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1731911483528', 
    url: 'https://coursera.org/share/a334a301b1d044de796169fe5f9167ef'
  },
  { 
    id: '5', 
    title: 'Advanced Technical Interview Prep', 
    issuer: 'CodePath', 
    date: 'Jul 2023', 
    type: 'Certificate',
    icon: Award,
    imageUrl: 'https://cdn.brandfetch.io/id6uL1pLbT/w/400/h/400/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1761858291217', 
    url: 'https://codepath.org/courses/advanced-interview-prep'
  }
];

export const SKILLS: Skill[] = [
  { name: 'Python', icon: FaPython, category: 'Languages' },
  { name: 'JavaScript', icon: FaJsSquare, category: 'Languages' },
  { name: 'TypeScript', icon: BiLogoTypescript, category: 'Languages' },
  { name: 'Java', icon: FaJava, category: 'Languages' },
  { name: 'C++', icon: SiCplusplus, category: 'Languages' },

  { name: 'React', icon: FaReact, category: 'Frontend' },
  { name: 'Next.js', icon: SiNextdotjs, category: 'Frontend' },
  { name: 'Tailwind', icon: BiLogoTailwindCss, category: 'Frontend' },
  { name: 'HTML5', icon: FaHtml5, category: 'Frontend' },
  { name: 'CSS', icon: SiCss3, category: 'Frontend' },

  { name: 'Flask', icon: SiFlask, category: 'Backend' },
  { name: 'Node.js', icon: FaNode, category: 'Backend' },

  { name: 'MySQL', icon: SiMysql, category: 'Database' },
  { name: 'PostgreSQL', icon: BiLogoPostgresql, category: 'Database' },
  { name: 'Redis', icon: DiRedis, category: 'Database' },

  { name: 'AWS', icon: FaAws, category: 'Cloud' },
  { name: 'Google Cloud Platform', icon: DiGoogleCloudPlatform, category: 'Cloud'}, 

  { name: 'Docker', icon: FaDocker, category: 'Tools' },
  { name: 'Git', icon: FaGitAlt, category: 'Tools' },
  { name: 'n8n', icon: SiN8N, category: 'Tools' },
  { name: 'Figma', icon: SiFigma, category: 'Tools' },
  { name: 'Linux', icon: FaLinux, category: 'Tools' },
];

export const HOBBIES = [
  { name: 'Gaming', icon: Gamepad2, desc: 'Strategy and RPG enthusiast' },
  { name: 'Music', icon: Music2, desc: 'Play instruments and appreciate great beats' },
  { name: 'Mind & Body Wellness', icon: FaBrain, desc: 'Fitness, meditation, and creative art to stay grounded' },
  { name: 'Languages', icon: Languages, desc: 'Fluent in French and English, conversational Spanish' },
];

export const SERVICE_AREAS = [
  { title: "Software Engineering", desc: "Scalable full-stack architectures built with modern frameworks and robust testing.", icon: Terminal },
  { title: "Data Science", desc: "Extracting actionable insights from complex datasets using ML and statistical analysis.", icon: Database },
  { title: "UI/UX Design", desc: "Crafting intuitive, accessible, and visually stunning digital experiences.", icon: Palette },
  { title: "AI Automation", desc: "Building autonomous agents and workflows to supercharge productivity.", icon: Bot },
];
// ── Public profile links ──────────────────────────────────────────────────────
// Env-overridable so URLs can change without a code edit. Social icons always
// render (linking to '#' until the env var is set); the CV button stays hidden
// until VITE_RESUME_URL exists since a dead download reads worse than none.
export const PROFILE_LINKS = {
  github: (import.meta.env.VITE_GITHUB_URL as string | undefined) || 'https://github.com/dlepighe1',
  linkedin: (import.meta.env.VITE_LINKEDIN_URL as string | undefined) || '#',
  twitter: (import.meta.env.VITE_TWITTER_URL as string | undefined) || '#',
  resume: (import.meta.env.VITE_RESUME_URL as string | undefined) || '',
};
