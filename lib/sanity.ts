import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import { Project } from '../types';
import { PROJECTS } from '../constants';
import { resolveProjects } from './sanityFallback';

export const sanityClient = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || '1g52rupw',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'myprojects',
  apiVersion: '2023-05-03',
  useCdn: true,
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source: any, width?: number): string {
  if (typeof source === 'string') return source;
  if (!source) return '';
  try {
    let img = builder.image(source).auto('format').fit('max');
    if (width) img = img.width(width);
    return img.url();
  } catch (e) {
    console.warn('Sanity image building failed', e);
    return '';
  }
}

export async function getSanityProjects(): Promise<Project[]> {
  try {
    const query = `*[_type == "project"] | order(coalesce(sortOrder, 9999) asc, _createdAt desc) {
      "id": coalesce(legacyId, slug.current, _id),
      _id,
      legacyId,
      title,
      "slug": slug.current,
      description,
      longDescription,
      projectType,
      category,
      categories,
      status,
      featured,
      sortOrder,
      views,
      image,
      "imageHotspot": image.hotspot{x, y},
      gallery,
      tags,
      githubUrl,
      demoUrl,
      articleUrl,
      figmaUrl,
      videoUrl,
      reportUrl,
      timeline,
      role,
      impact,
      result,

      // AI/ML fields
      problem,
      goal,
      outcome,
      datasetSize,
      datasetClasses,
      datasetSource,
      datasetPreprocessing,
      modelUsed,
      modelApproach,
      modelTraining,
      modelEvaluation,
      pipelineSteps,
      resultsMetrics,
      confusionMatrix,
      trainingCurve,
      resultImages,
      challengesSolutions,
      keyInsights,
      whatILearned,
      nextSteps,

      // Software / App fields
      overviewText,
      keyFeatures,
      userFlowSteps,
      architectureDiagram,
      architectureText,
      engineeringChallenges,
      performanceOptimizations,
      visualShowcase,
      nextVersion,

      // UI/UX / Figma fields
      designBrief,
      targetUsers,
      researchInspiration,
      designProcessSteps,
      designSystem,
      selectedScreens,
      uxDecisions,
      iterations,

      // Automation system fields
      keyBenefits,
      workflowSteps,
      nextImprovements,

      // Extras (optional, any layout)
      highlightMetrics,
      keyInsightsShared
    }`;
    const data = await sanityClient.fetch(query);
    const mapped = data ? data.map((item: any) => ({
      ...item,
      title: item.title || 'Untitled Project',
      description: item.description || '',
      category: item.category || 'Software',
      status: item.status || 'completed',
      projectType: item.projectType || 'software_app',
      tags: Array.isArray(item.tags) ? item.tags : [],
      categories: Array.isArray(item.categories) ? item.categories : [],
      image: item.image ? urlFor(item.image, 1200) : '',
      gallery: item.gallery ? item.gallery.map((img: any) => urlFor(img, 1600)) : [],
      confusionMatrix: item.confusionMatrix ? urlFor(item.confusionMatrix, 1200) : undefined,
      trainingCurve: item.trainingCurve ? urlFor(item.trainingCurve, 1200) : undefined,
      resultImages: item.resultImages ? item.resultImages.map((result: any) => ({
        ...result,
        image: result.image ? urlFor(result.image, 1200) : '',
      })).filter((result: any) => result.image) : undefined,
      architectureDiagram: item.architectureDiagram ? urlFor(item.architectureDiagram, 1200) : undefined,
      researchInspiration: item.researchInspiration ? item.researchInspiration.map((img: any) => urlFor(img, 1200)) : undefined,
      selectedScreens: item.selectedScreens ? item.selectedScreens.map((screen: any) => ({
        ...screen,
        screenImage: screen.screenImage ? urlFor(screen.screenImage, 1200) : ''
      })) : undefined,
      iterations: item.iterations ? item.iterations.map((iter: any) => ({
        ...iter,
        beforeImage: iter.beforeImage ? urlFor(iter.beforeImage, 1200) : '',
        afterImage: iter.afterImage ? urlFor(iter.afterImage, 1200) : ''
      })) : undefined,
      visualShowcase: item.visualShowcase ? item.visualShowcase.map((img: any) => urlFor(img, 1600)) : undefined,
    })) : [];
    return resolveProjects(mapped, PROJECTS);
  } catch (error) {
    console.error('Error fetching projects from Sanity:', error);
    return resolveProjects(null, PROJECTS);
  }
}
