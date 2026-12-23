/*
 * Read-only access to the public Sanity dataset over its CDN. The project id and dataset name are
 * public identifiers, not credentials; no token is used, so only published documents are visible.
 */
const ENDPOINT = 'https://1g52rupw.apicdn.sanity.io/v2025-01-01/data/query/myprojects';
const TIMEOUT_MS = 15000;

export const sanityFetch = async <T>(query: string, params: Record<string, unknown> = {}): Promise<T> => {
  const search = new URLSearchParams({ query });
  // Parameters travel as JSON, separate from the query, so a URL segment can never change the query itself.
  for (const [key, value] of Object.entries(params)) search.set(`$${key}`, JSON.stringify(value));
  const res = await fetch(`${ENDPOINT}?${search}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Sanity responded with ${res.status}`);
  return (await res.json()).result as T;
};

/** Sanity image URL at a given width, served in the best format the browser takes. */
export const sanityImg = (url: string | undefined, w: number) => (url ? `${url}?w=${w}&auto=format` : '');
