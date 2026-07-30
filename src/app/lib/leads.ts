export type LeadSource = 'contact' | 'home' | 'career' | 'brief' | 'lead-drawer';

export interface LeadPayload {
  source: LeadSource;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service?: string;
  budget?: string;
  message: string;
  files?: Array<{ name: string; size: string; url: string; mimeType?: string }>;
  consent: boolean;
  /** honeypot — must be empty */
  website?: string;
  /** Cloudflare Turnstile token */
  token?: string;
}

export type LeadValidation =
  { ok: true; value: LeadPayload } | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 5000;

export function validateLead(input: LeadPayload): LeadValidation {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) errors.name = 'Required';
  if (!input.email || !EMAIL_RE.test(input.email)) errors.email = 'Invalid email';
  if (!input.message || input.message.trim().length < 5) errors.message = 'Required';
  if (input.message && input.message.length > MAX_MESSAGE)
    errors.message = `Max ${MAX_MESSAGE} characters`;
  if (input.consent !== true) errors.consent = 'Consent required';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: input };
}

export function isHoneypotTriggered(input: { website?: string }): boolean {
  return Boolean(input.website && input.website.trim().length > 0);
}
