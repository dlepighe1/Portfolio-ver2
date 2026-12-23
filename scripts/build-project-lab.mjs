/*
 * Builds docs/project-detail-lab.html: one self-contained file (content and pictures inside, no
 * server needed) from the same component and CSS the site uses.
 *   node --use-system-ca scripts/build-project-lab.mjs
 */
import { build } from 'esbuild';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const tmp = path.join(root, 'node_modules/.project-lab.mjs');
await build({
  stdin: {
    contents: `export {default as Body} from './components/project/ProjectBody';export {fetchProjectPage} from './lib/sanityProjectPage';
      export {PROJECT_COPY, SPEC_COPY, STEP_COPY} from './lib/projectCopy';export {createElement} from 'react';export {renderToStaticMarkup} from 'react-dom/server';`,
    resolveDir: root, loader: 'ts',
  },
  bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', outfile: tmp,
});
const { Body, fetchProjectPage, PROJECT_COPY, SPEC_COPY, STEP_COPY, createElement, renderToStaticMarkup } = await import(pathToFileURL(tmp).href);
await rm(tmp);
const js = (await build({ entryPoints: [path.join(root, 'lib/projectMotion.ts')], bundle: true, write: false, format: 'iife', globalName: 'Motion', minify: true })).outputFiles[0].text;

const first = await fetchProjectPage('datagen');
const ids = ['datagen', ...first.others.map((o) => o.id).filter((id) => id !== 'datagen')];

const poster = async (t) => `data:image/jpeg;base64,${(await readFile(path.join(root, `public/wave/poster-${t}.jpg`))).toString('base64')}`;
const img = [await poster('dark'), await poster('light')];
const seen = new Map();
const embed = async (src) => {
  const base = src.split('?')[0];
  if (seen.has(base)) return seen.get(base);
  const r = await fetch(`${base}?w=1400&fm=webp&q=72`);
  if (!r.ok) throw new Error(`${r.status} for ${base}`);
  img.push(`data:${r.headers.get('content-type')};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`);
  seen.set(base, img.length - 1);
  return img.length - 1;
};

const pages = [];
for (const id of ids) {
  const page = await fetchProjectPage(id);
  let html = renderToStaticMarkup(createElement(Body, { page }));
  html = html.replace(/<link rel="preload"[^>]*>/g, '').replace(/ data-zoom="[^"]*"/g, ' data-zoom="1"');
  for (const src of new Set([...html.matchAll(/ src="([^"]+)"/g)].map((m) => m[1]))) {
    html = html.replaceAll(` src="${src}"`, ` src="@@${await embed(src)}@@"`);
  }
  const metrics = [...page.highlightMetrics, ...page.sections.flatMap((s) => (s._type === 'secMetrics' ? s.metrics ?? [] : []))];
  const words = metrics.map((m) => ({ value: `${m.value ?? m.textValue}${m.unit ?? ''}`, label: m.label, ...PROJECT_COPY[id]?.[m.label] }));
  const specs = page.sections.flatMap((s) => (s._type === 'secSpecs' ? s.panels ?? [] : [])).flatMap((p) => (p.rows ?? []).map((r) => ({ label: r.key, value: r.value, ...SPEC_COPY[id]?.[r.key] })));
  const steps = page.sections.flatMap((s) => (s._type === 'secSteps' ? s.steps ?? [] : [])).map((t) => ({ label: t.label, value: t.detail, text: STEP_COPY[id]?.[t.label] }));
  pages.push({ id, name: page.title.split(':')[0], html, words, specs, steps });
}

const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
const fill = { '/*CSS*/': await readFile(path.join(root, 'components/project/project.css'), 'utf8'), '/*JS*/': js, '/*PAGES*/': json(pages), '/*IMG*/': json(img) };
let out = await readFile(path.join(root, 'scripts/project-lab.template.html'), 'utf8');
for (const [k, v] of Object.entries(fill)) out = out.replace(k, () => v);
await writeFile(path.join(root, 'docs/project-detail-lab.html'), out);
console.log(`${pages.length} projects, ${img.length} pictures, ${(out.length / 1e6).toFixed(1)} MB`);
