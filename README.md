# David Lepighe: portfolio

Personal portfolio site. React 19 + TypeScript + Vite, Tailwind, Framer Motion and a three.js hero orb. Project content comes from Sanity.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your values
npm run dev                  # http://localhost:3000
```

## Environment variables

All `VITE_*` values end up in the public bundle, so none of them may be secret. See `.env.example`.

| Variable | Used for |
|---|---|
| `VITE_SITE_URL` | Canonical and link-preview URLs, `robots.txt` and the sitemap. Unset on Vercel, the project's production domain is used |
| `VITE_CONTACT_EMAIL` | Email shown on Contact, and the fallback if the form fails |
| `VITE_WEB3FORMS_KEY` | Contact form delivery ([web3forms.com](https://web3forms.com)) |
| `VITE_RESUME_URL` | Download CV/Resume buttons (default `/resume.pdf` in `public/`) |
| `VITE_GITHUB_URL`, `VITE_LINKEDIN_URL`, `VITE_TWITTER_URL` | Social links |

## Build and deploy

`npm run build` first writes `public/sitemap.xml` and `public/robots.txt`, then builds to `dist/`. `npm run typecheck` checks the types. The site deploys to Vercel. `vercel.json` holds the SPA rewrites, security headers and caching rules. A new outside service (images, fonts, APIs) must also be added to its Content-Security-Policy.

The browser reads projects straight from Sanity, so each deployed origin must be listed in Sanity under API → CORS origins, without credentials. Otherwise no projects load.
