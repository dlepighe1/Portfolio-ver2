import {createClient} from '@sanity/client';

/*
 * Full project page data, as the Sanity Studio schema defines it today: links, headline metrics,
 * role/timeline and the `sections` page builder. Used by /projects/:id; the
 * project list reads lib/sanityProjects.ts.
 */

export type Metric = {
  label: string;
  value?: number;
  unit?: string;
  textValue?: string;
  description?: string;
  trend?: 'up' | 'down' | 'average';
};

export type ProjectLink = {kind: string; label?: string; url: string};

export type SectionImage = {title?: string; caption?: string; url: string; w?: number; h?: number; lqip?: string};

export type Section =
  | {_type: 'secFraming'; heading?: string; problem?: string; goal?: string; outcome?: string}
  | {_type: 'secSpecs'; heading?: string; panels?: {title: string; rows?: {key: string; value?: string}[]}[]}
  | {_type: 'secSteps'; heading?: string; steps?: {label: string; detail?: string}[]}
  | {_type: 'secMetrics'; heading?: string; metrics?: Metric[]}
  | {_type: 'secResultVisuals'; heading?: string; images?: SectionImage[]}
  | {_type: 'secGallery'; heading?: string; images?: SectionImage[]}
  | {_type: 'secInsights'; heading?: string; items?: {title: string; description?: string}[]}
  | {_type: 'secCallout'; heading?: string; text?: string}
  | {_type: 'secChallenges'; heading?: string; items?: {challenge: string; solution?: string; impact?: string}[]}
  | {_type: 'secLearnings'; heading?: string; learned?: string; nextHeading?: string; next?: string[]}
  | {_type: 'secCitation'; heading?: string; bibtex?: string; apa?: string}
  | {_type: string; heading?: string; [key: string]: unknown};

export type RelatedCard = {id: string; title: string; category: string; image?: string; tags?: string[]};

export type ProjectPage = {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  category: string;
  categories?: string[];
  status?: 'completed' | 'in-progress';
  role?: string;
  timeline?: string;
  tags: string[];
  image?: string;
  lqip?: string;
  highlightMetrics: Metric[];
  links: ProjectLink[];
  sections: Section[];
  related: RelatedCard[];
  others: RelatedCard[];
};

const CARD = `{"id": coalesce(legacyId, slug.current, _id), title, category, "image": image.asset->url, "tags": coalesce(tags, [])}`;

const PAGE_QUERY = `*[_type == "project" && (legacyId == $id || slug.current == $id || _id == $id)][0] {
  "id": coalesce(legacyId, slug.current, _id),
  title, description, longDescription, category, categories, status, role, timeline,
  "tags": coalesce(tags, []),
  "image": image.asset->url,
  "lqip": image.asset->metadata.lqip,
  "highlightMetrics": coalesce(highlightMetrics, []),
  "links": coalesce(links[defined(url)]{kind, label, url}, []),
  "sections": coalesce(sections[]{
    ...,
    "images": images[defined(image.asset)]{
      title, caption,
      "url": image.asset->url,
      "w": image.asset->metadata.dimensions.width,
      "h": image.asset->metadata.dimensions.height,
      "lqip": image.asset->metadata.lqip
    }
  }, []),
  "related": coalesce(relatedProjects[]->${CARD}, []),
  "others": *[_type == "project" && !(_id in path("drafts.**")) && _id != ^._id] | order(sortOrder asc) ${CARD}
}`;

const client = createClient({
  projectId: '1g52rupw',
  dataset: 'myprojects',
  apiVersion: '2025-01-01',
  useCdn: true,
});

export const fetchProjectPage = async (id: string): Promise<ProjectPage | null> => {
  const page = await client.fetch<ProjectPage | null>(PAGE_QUERY, {id});
  if (!page?.id || !page.title) return null;
  return {...page, tags: page.tags ?? [], sections: page.sections ?? []};
};

/** Up to three "More like this" cards: chosen related projects first, then the closest by category and shared tags. */
export const pickRelated = (page: ProjectPage, max = 3): RelatedCard[] => {
  const chosen = page.related.filter(Boolean).slice(0, max);
  const taken = new Set(chosen.map((c) => c.id));
  const score = (c: RelatedCard) =>
    (c.category === page.category ? 2 : 0) + (c.tags ?? []).filter((t) => page.tags.includes(t)).length;
  const fill = page.others
    .filter((c) => !taken.has(c.id))
    .map((c, i) => ({c, s: score(c), i}))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.c);
  return [...chosen, ...fill].slice(0, max);
};

/** Sanity image URL at a given width, served in the best format the browser takes. */
export const sanityImg = (url: string | undefined, w: number) => (url ? `${url}?w=${w}&auto=format` : '');
