import { LucideIcon } from 'lucide-react';
import { IconType } from 'react-icons';

export type ProjectCategory = 'Software' | 'Data Science' | 'UI/UX Design' | 'AI Innovations';

export interface Metric {
  label: string;
  value?: number;
  unit?: string;
  textValue?: string;
  description?: string; // Descriptive fallback shown (with the label) when there is no value/unit/textValue
}

export interface Project {
  id: string;
  slug?: string;
  title: string;
  description: string;
  image: string;
  imageHotspot?: { x: number; y: number };
  gallery?: string[]; // Array of image URLs for detailed view
  tags: string[];
  category: ProjectCategory; // Primary category
  categories?: ProjectCategory[]; // Optional categories for flexible filtering
  status: 'completed' | 'in-progress';
  githubUrl?: string;
  demoUrl?: string;
  figmaUrl?: string;
  videoUrl?: string;
  reportUrl?: string;
  timeline?: string;
  role?: string;
  views?: number;

  // Detailed View Fields
  caseStudyUrl?: string; // Used to trigger detail view logic
  longDescription?: string;
  challenges?: string[];
  solutions?: string[];
  research?: string[];
  impact?: Metric[];
  result?: Metric[];
  articleUrl?: string;

  // AI/ML Case Study Fields
  projectType: 'ai_ml_case_study' | 'software_app' | 'ui_ux_design' | 'automation_system';
  problem?: string;
  goal?: string;
  outcome?: string;
  datasetSize?: string;
  datasetClasses?: string;
  datasetSource?: string;
  datasetPreprocessing?: string;
  modelUsed?: string;
  modelApproach?: string;
  modelTraining?: string;
  modelEvaluation?: string;
  pipelineSteps?: string[];
  resultsMetrics?: Metric[];
  confusionMatrix?: string;
  trainingCurve?: string;
  resultImages?: { title?: string; image: string; caption?: string }[];
  challengesSolutions?: { challenge: string; solution: string }[];
  // Accepts plain strings (Sanity schema) or {title, description} objects (legacy fallback data).
  keyInsights?: (string | { title: string; description: string })[];
  whatILearned?: string;
  nextSteps?: string[];

  // Software / App Fields
  overviewText?: string;
  keyFeatures?: { title: string; description: string; icon?: string }[];
  userFlowSteps?: string[];
  architectureDiagram?: string;
  architectureDiagrams?: string[];
  architectureText?: string;
  engineeringChallenges?: { issue: string; impact: string; solution: string }[];
  performanceOptimizations?: string[];
  visualShowcase?: string[];
  nextVersion?: string[];

  // UI/UX Figma Design Fields
  designBrief?: string;
  targetUsers?: string;
  researchInspiration?: string[];
  designProcessSteps?: string[];
  designSystem?: {
    colors?: { name: string; hex: string }[];
    typography?: string[];
    componentsList?: string[];
    icons?: string[];
  };
  selectedScreens?: { screenName: string; screenImage: string }[];
  uxDecisions?: string[];
  iterations?: {
    title: string;
    beforeImage: string;
    afterImage: string;
    explanation: string;
  }[];

  // Automation System Fields
  keyBenefits?: string[];
  workflowSteps?: string[];
  nextImprovements?: string[];

  // Extras (optional, any layout)
  highlightMetrics?: Metric[];
  keyInsightsShared?: string[];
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

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'spline-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { url?: string; 'loading-anim-type'?: string }, HTMLElement>;
    }
  }
}
