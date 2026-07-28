export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Honeypot — humans never see or fill this field. */
  botcheck?: string;
}

export interface ContactResult {
  ok: boolean;
  error?: 'not-configured' | 'failed';
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

// Sends the contact form through Web3Forms (static-site friendly: only the
// access key ships to the client, never the destination email address).
// `accessKey`/`fetchFn` are injectable for tests.
export const submitContactForm = async (
  payload: ContactPayload,
  accessKey: string = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) ?? '',
  fetchFn: typeof fetch = fetch,
): Promise<ContactResult> => {
  // Bots that filled the honeypot get a fake success — no request, no signal.
  if (payload.botcheck) return { ok: true };
  if (!accessKey) return { ok: false, error: 'not-configured' };

  const { botcheck: _botcheck, ...fields } = payload;
  try {
    const res = await fetchFn(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, from_name: 'Portfolio Contact Form', ...fields }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false, error: 'failed' };
  } catch {
    return { ok: false, error: 'failed' };
  }
};
