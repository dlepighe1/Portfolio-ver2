import { LucideIcon } from 'lucide-react';
import { IconType } from 'react-icons';

export type ProjectCategory = 'Software' | 'Data Science' | 'UI/UX Design' | 'AI Innovations';

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  gallery?: string[]; // Array of image URLs for detailed view
  tags: string[];
  category: ProjectCategory;
  status: 'completed' | 'in-progress';
  githubUrl?: string;
  demoUrl?: string;
  
  // Detailed View Fields
  caseStudyUrl?: string; // Used to trigger detail view logic
  longDescription?: string;
  challenges?: string[];
  solutions?: string[];
  research?: string[];
  impact?: string[];
  result?: string[];
  articleUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  date: string;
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
  icon?: LucideIcon;
  imageUrl?: string;
  url?: string;
}

export type SectionId = 'story' | 'hobbies' | 'services' | 'education' | 'experience' | 'tech-stack';

export interface FadeInSectionProps {
    children: React.ReactNode;
    className?: string;
    delay?: number;
}

export interface CodeToken {
    type: 'keyword' | 'string' | 'comment' | 'number' | 'default' | 'punctuation';
    value: string;
}
