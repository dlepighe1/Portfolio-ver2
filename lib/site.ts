/*
 * Everything personal the site links to, in one place. Values come from env vars (.env.local locally,
 * Project Settings → Environment Variables on Vercel) so they never need a code change.
 * An unset social link falls back to '#' and stays visible; an unset email hides its row.
 */
const env = import.meta.env;

const clean = (v: string | undefined) => (v ?? '').trim();

export const SITE = {
  name: 'David Lepighe',
  title: 'David Lepighe | Software Engineer',
  description:
    'Portfolio of David Lepighe, a software engineer who builds full-stack web applications and also works on data, interface design and automation.',
  url: (clean(env.VITE_SITE_URL) || 'https://davidlepighe.com').replace(/\/$/, ''),
  email: clean(env.VITE_CONTACT_EMAIL),
  resumeUrl: clean(env.VITE_RESUME_URL) || '/resume.pdf',
  web3formsKey: clean(env.VITE_WEB3FORMS_KEY),
  socials: {
    github: clean(env.VITE_GITHUB_URL) || 'https://github.com/dlepighe1',
    linkedin: clean(env.VITE_LINKEDIN_URL) || '#',
    twitter: clean(env.VITE_TWITTER_URL) || '#',
  },
} as const;

/** Props for an external link; a '#' placeholder stays in the tab instead of opening a blank one. */
export const externalLink = (href: string) =>
  href === '#'
    ? { href }
    : { href, target: '_blank', rel: 'noopener noreferrer' };
