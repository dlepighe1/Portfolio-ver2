import { LucideIcon } from 'lucide-react';
import { IconType } from 'react-icons';

export type ProjectCategory = 'Software' | 'Data Science' | 'UI/UX Design' | 'AI Innovations';

export interface Project {
  id: string;
  title: string;
  description: string;
  image?: string;
  tags: string[];
  category: ProjectCategory;
  status: 'completed' | 'in-progress';
  featured: boolean;
  githubUrl?: string;
  demoUrl?: string;
  /** Has enough content for its own page at /projects/:id. */
  hasDetails: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  imageUrl?: string;
  date: string;
  stack?: string[];
  description: string[];
}

export interface Skill {
  name: string;
  icon: string | LucideIcon | IconType;
  category: 'Languages' | 'Frontend' | 'Backend' | 'Database' | 'Tools' | 'Data/AI' | 'Design' | 'DevOps' | 'Cloud';
}

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  date: string;
  type: 'Education' | 'Certificate';
  /** The degree in progress: its card is lit. */
  current?: boolean;
  icon?: LucideIcon;
  imageUrl?: string;
  url?: string;
}

export type SectionId = 'story' | 'hobbies' | 'services' | 'approach' | 'education' | 'experience' | 'tech-stack';
