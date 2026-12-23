import {createClient} from '@sanity/client';
import {Project, ProjectCategory} from '../types';

const PROJECTS_QUERY = `*[_type == "project"] | order(coalesce(sortOrder, 0) asc, _createdAt desc) {
  "id": coalesce(legacyId, slug.current, _id),
  title,
  description,
  longDescription,
  category,
  status,
  featured,
  "image": image.asset->url,
  "gallery": gallery[].asset->url,
  "tags": coalesce(tags, []),
  githubUrl,
  demoUrl,
  articleUrl,
  "caseStudyUrl": select(
    featured == true || defined(longDescription) || defined(gallery[0]) || defined(challenges[0]) || defined(solutions[0]) || defined(whatILearned[0]) || defined(whatsNext[0]) => "true"
  ),
  "challenges": coalesce(challenges, []),
  "solutions": coalesce(solutions, []),
  "research": coalesce(research, []),
  "impact": coalesce(impact, []),
  "result": coalesce(result, []),
  "whatILearned": coalesce(whatILearned, []),
  "whatsNext": coalesce(whatsNext, []),
  "frontendStack": coalesce(frontendStack, []),
  "backendStack": coalesce(backendStack, []),
  "databaseStack": coalesce(databaseStack, []),
  "cloudOrHosting": coalesce(cloudOrHosting, []),
  "keyFeatures": coalesce(keyFeatures, []),
  "datasetSources": coalesce(datasetSources, []),
  "methods": coalesce(methods, []),
  "models": coalesce(models, []),
  "metrics": coalesce(metrics, []),
  "findings": coalesce(findings, []),
  "tools": coalesce(tools, []),
  "researchMethods": coalesce(researchMethods, []),
  "userFlows": coalesce(userFlows, []),
  prototypeUrl,
  aiModelOrProvider,
  "agentCapabilities": coalesce(agentCapabilities, []),
  "integrations": coalesce(integrations, []),
  "evaluationNotes": coalesce(evaluationNotes, [])
}`;

const fallbackImage =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1920&auto=format&fit=crop';

const validCategories: ProjectCategory[] = [
  'Software',
  'Data Science',
  'UI/UX Design',
  'AI Innovations',
];

const client = createClient({
  projectId: '1g52rupw',
  dataset: 'myprojects',
  apiVersion: '2025-01-01',
  useCdn: true,
});

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

const normalizeProject = (project: Partial<Project> | null): Project | null => {
  if (!project?.id || !project.title || !project.description) {
    return null;
  }

  const category = validCategories.includes(project.category as ProjectCategory)
    ? (project.category as ProjectCategory)
    : 'Software';

  return {
    id: project.id,
    title: project.title,
    description: project.description,
    longDescription: project.longDescription,
    image: project.image || fallbackImage,
    gallery: asStringArray(project.gallery),
    tags: asStringArray(project.tags),
    category,
    status: project.status === 'in-progress' ? 'in-progress' : 'completed',
    featured: Boolean(project.featured),
    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,
    articleUrl: project.articleUrl,
    caseStudyUrl: project.caseStudyUrl,
    challenges: asStringArray(project.challenges),
    solutions: asStringArray(project.solutions),
    research: asStringArray(project.research),
    impact: asStringArray(project.impact),
    result: asStringArray(project.result),
    whatILearned: asStringArray(project.whatILearned),
    whatsNext: asStringArray(project.whatsNext),
    frontendStack: asStringArray(project.frontendStack),
    backendStack: asStringArray(project.backendStack),
    databaseStack: asStringArray(project.databaseStack),
    cloudOrHosting: asStringArray(project.cloudOrHosting),
    keyFeatures: asStringArray(project.keyFeatures),
    datasetSources: asStringArray(project.datasetSources),
    methods: asStringArray(project.methods),
    models: asStringArray(project.models),
    metrics: asStringArray(project.metrics),
    findings: asStringArray(project.findings),
    tools: asStringArray(project.tools),
    researchMethods: asStringArray(project.researchMethods),
    userFlows: asStringArray(project.userFlows),
    prototypeUrl: project.prototypeUrl,
    aiModelOrProvider: project.aiModelOrProvider,
    agentCapabilities: asStringArray(project.agentCapabilities),
    integrations: asStringArray(project.integrations),
    evaluationNotes: asStringArray(project.evaluationNotes),
  };
};

export const fetchProjects = async (): Promise<Project[]> => {
  const projects = await client.fetch<Partial<Project>[]>(PROJECTS_QUERY);
  return projects.map(normalizeProject).filter((project): project is Project => Boolean(project));
};
