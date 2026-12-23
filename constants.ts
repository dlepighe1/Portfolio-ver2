import { 
  Database, Palette, Bot, Terminal, 
  Gamepad2, Music2, Languages,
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
import { ExperienceItem, Skill, Credential } from './types';

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: '1',
    role: 'AI Trainer',
    company: 'Handshake MOVE Fellowship',
    date: 'Aug 2025 to Present',
    stack: ['LLM evaluation', 'Bioinformatics', 'Prompt design'],
    description: [
      'Test how accurately language models answer bioinformatics questions, and correct the prompts and answers.',
      'Check model answers against primary sources to find factual errors and unsupported reasoning.',
      'Compare model versions by ranking their responses and writing reference answers.'
    ]
  },
  {
    id: '2',
    role: 'Data Labeling Specialist (contract)',
    company: 'Workada',
    date: 'Sep to Nov 2026',
    stack: ['Data labeling', 'Generative video and images', 'LLM evaluation'],
    description: [
      'Compared AI-generated videos and images with a reference in video-to-video, image-to-video and image-to-image tasks.',
      'Rated outputs across more than 60 tasks on instruction following, visual quality and audio quality.',
      'Tested websites and games built by language models against their prompts, and read the generated code behind each result.'
    ]
  },
];

export const CREDENTIALS: Credential[] = [
  { 
    id: '6', 
    title: 'Master of Computer Science', 
    issuer: 'University of Illinois Urbana-Champaign', 
    date: 'Starts Spring 2027', 
    current: true,
    type: 'Education',
    icon: GraduationCap,
    imageUrl: 'https://brand.illinois.edu/wp-content/uploads/2024/02/Block-I-orange-blue-background.png'
  },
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
    url: 'https://www.codepath.org/courses/technical-interview-prep'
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
  { name: 'Music', icon: Music2, desc: 'I play instruments and listen widely' },
  { name: 'Mind & Body Wellness', icon: FaBrain, desc: 'Fitness, meditation and creative art' },
  { name: 'Languages', icon: Languages, desc: 'Fluent in French and English, conversational Spanish' },
];

export const AT_A_GLANCE = [
  { label: 'Based in', value: 'United States' },
  { label: 'Focus', value: 'Software engineering' },
  { label: 'Also', value: 'Data, AI, UI/UX' },
  { label: 'Education', value: 'M.C.S., UIUC 2027' },
  { label: 'Languages', value: 'French, English, Spanish' },
  { label: 'Status', value: 'Open to new opportunities' },
];

export const PRINCIPLES = [
  { title: 'Start with the data', desc: 'I design the data model and its rules before the interface.' },
  { title: 'Write code others can read', desc: 'Clear types and small modules make the code easier for the next person to change.' },
  { title: 'Check before shipping', desc: 'I verify results against a source, whether it is a model answer or a chart.' },
  { title: 'Design while building', desc: 'Accessibility and layout are decisions I make during development, not after.' },
];

export const SERVICE_AREAS = [
  { title: "Software Engineering", desc: "Full-stack web applications: database design, authentication, APIs and front ends.", icon: Terminal },
  { title: "Data Science", desc: "Cleaning, analyzing and visualizing data with Python and SQL.", icon: Database },
  { title: "UI/UX Design", desc: "Designing accessible interfaces in Figma before building them.", icon: Palette },
  { title: "AI Automation", desc: "Evaluating language models and building automated workflows.", icon: Bot },
];
