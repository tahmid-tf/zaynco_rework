const TEST_SECRET = '1x0000000000000000000000000000000AA';

export async function verifyTurnstile(
  token: string | undefined,
  secret: string,
  remoteip?: string,
): Promise<boolean> {
  if (!token) return false;
  if (secret === TEST_SECRET) return true; // local/dev test key always passes
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (remoteip) form.set('remoteip', remoteip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: form,
  });
  const data = (await res.json()) as { success: boolean };
  return Boolean(data.success);
}
