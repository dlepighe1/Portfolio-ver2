import { Project, ProjectCategory } from '../types';
import { sanityFetch } from './sanity';

/* The project cards on Home and Projects. The full page reads lib/sanityProjectPage.ts. */
const PROJECTS_QUERY = `*[_type == "project"] | order(coalesce(sortOrder, 0) asc, _createdAt desc) {
  "id": coalesce(legacyId, slug.current, _id),
  title,
  description,
  category,
  status,
  featured,
  "image": image.asset->url,
  "tags": coalesce(tags, []),
  "githubUrl": links[kind == "github" && defined(url)][0].url,
  "demoUrl": links[kind == "demo" && defined(url)][0].url,
  "hasDetails": defined(longDescription) || count(sections) > 0
}`;

const CATEGORIES: ProjectCategory[] = ['Software', 'Data Science', 'UI/UX Design', 'AI Innovations'];

const normalizeProject = (project: Partial<Project> | null): Project | null => {
  if (!project?.id || !project.title || !project.description) return null;
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    image: project.image || undefined,
    tags: (project.tags ?? []).filter((tag) => typeof tag === 'string'),
    category: CATEGORIES.find((c) => c === project.category) ?? 'Software',
    status: project.status === 'in-progress' ? 'in-progress' : 'completed',
    featured: Boolean(project.featured),
    githubUrl: project.githubUrl || undefined,
    demoUrl: project.demoUrl || undefined,
    hasDetails: Boolean(project.hasDetails),
  };
};

let cached: Project[] | null = null;

/** Projects already loaded in this visit, so going back to a list shows it at once. */
export const cachedProjects = () => cached;

export const fetchProjects = async (): Promise<Project[]> => {
  const projects = await sanityFetch<Partial<Project>[]>(PROJECTS_QUERY);
  cached = projects.map(normalizeProject).filter((project): project is Project => Boolean(project));
  return cached;
};
