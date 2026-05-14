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
    description: 'Real-time financial analytics platform powered by predictive ML models. visualizes market trends using D3.js with a glassy UI.',
    longDescription: 'NeuroFinance represents a paradigm shift in how individual traders interact with complex market data. By integrating real-time sentiment analysis with traditional technical indicators, the dashboard provides a holistic view of market health. The interface was designed to minimize cognitive load while maximizing information density, utilizing a "dark glass" aesthetic to reduce eye strain during long trading sessions.',
    challenges: [
      'Processing high-frequency WebSocket data streams without causing UI jank.',
      'Visualizing 50,000+ data points in real-time using D3.js on canvas.',
      'Synchronizing backend Python ML model predictions with frontend React state.'
    ],
    solutions: [
      'Implemented a Web Worker to handle data ingestion and parsing off the main thread.',
      'Utilized D3.js with HTML5 Canvas instead of SVG for high-performance rendering of large datasets.',
      'Designed a custom WebSocket protocol with binary message formats to reduce payload size by 40%.'
    ],
    image: 'https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1642790106117-e829e14a795f?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['React', 'Python', 'TensorFlow', 'D3.js'],
    category: 'Data Science',
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true'
  },
  {
    id: '2',
    title: 'Aether Design System',
    description: 'A comprehensive React component library focusing on accessibility and glassmorphism aesthetics.',
    longDescription: 'Aether is a design system built for the next generation of web applications that prioritize depth and texture. It provides a set of highly customizable, accessible-by-default components that implement the glassmorphism trend without sacrificing performance or usability.',
    challenges: [
      'Creating a performant backdrop-blur effect that works consistently across Firefox, Chrome, and Safari.',
      'Ensuring WCAG 2.1 AA contrast ratios on variable semi-transparent backgrounds.',
      'Managing complex theme overrides with CSS variables.'
    ],
    solutions: [
      'Developed a utility-first CSS architecture utilizing CSS modules and Tailwind plugins.',
      'Implemented a dynamic contrast checker hook that calculates text color based on the computed background luminance.',
      'Built an automated visual regression testing pipeline using Storybook and Chromatic.'
    ],
    image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=1920&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=1920&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1920&auto=format&fit=crop'
    ],
    tags: ['TypeScript', 'Storybook', 'Tailwind'],
    category: 'UI/UX Design',
    status: 'completed',
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.com',
    caseStudyUrl: 'true'
  },
  {
    id: '3',
    title: 'OmniAgent Chat',
    description: 'Autonomous AI agent capable of scheduling, email summarization, and task management via natural language.',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1920&auto=format&fit=crop',
    tags: ['LangChain', 'OpenAI API', 'Next.js'],
    category: 'AI Innovations',
    status: 'in-progress'
  },
  {
    id: '4',
    title: 'Visionary AR App',
    description: 'Mobile AR application for interior design visualization using depth sensing.',
    image: 'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=1920&auto=format&fit=crop',
    tags: ['Swift', 'ARKit', 'Unity'],
    category: 'Software',
    status: 'completed',
    githubUrl: 'https://github.com'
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