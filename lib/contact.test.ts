import { describe, it, expect, vi } from 'vitest';
import { submitContactForm } from './contact';

const payload = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'Hi there', botcheck: '' };

describe('submitContactForm', () => {
  it('returns not-configured without an access key', async () => {
    const fetchFn = vi.fn();
    const res = await submitContactForm(payload, '', fetchFn);
    expect(res).toEqual({ ok: false, error: 'not-configured' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('silently "succeeds" on honeypot hits without calling fetch', async () => {
    const fetchFn = vi.fn();
    const res = await submitContactForm({ ...payload, botcheck: 'gotcha' }, 'key', fetchFn);
    expect(res.ok).toBe(true);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('posts to web3forms and reports success', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ json: async () => ({ success: true }) });
    const res = await submitContactForm(payload, 'my-key', fetchFn as unknown as typeof fetch);
    expect(res.ok).toBe(true);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe('https://api.web3forms.com/submit');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.access_key).toBe('my-key');
    expect(body.name).toBe('Ada');
    expect(body.botcheck).toBeUndefined();
  });

  it('reports failure when the API rejects', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ json: async () => ({ success: false }) });
    const res = await submitContactForm(payload, 'key', fetchFn as unknown as typeof fetch);
    expect(res).toEqual({ ok: false, error: 'failed' });
  });

  it('reports failure on network errors', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('offline'));
    const res = await submitContactForm(payload, 'key', fetchFn as unknown as typeof fetch);
    expect(res).toEqual({ ok: false, error: 'failed' });
  });
});
