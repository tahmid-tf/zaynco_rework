import { describe, it, expect } from 'vitest';
import { validateLead, type LeadPayload } from '../leads';

describe('validateLead', () => {
  const valid: LeadPayload = {
    source: 'contact',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'I need a web app built.',
    consent: true,
    company: 'Acme',
  };

  it('accepts a valid payload', () => {
    expect(validateLead(valid).ok).toBe(true);
  });

  it('rejects missing required fields', () => {
    expect(validateLead({ ...valid, name: '' } as LeadPayload).ok).toBe(false);
    expect(validateLead({ ...valid, email: '' } as LeadPayload).ok).toBe(false);
    expect(validateLead({ ...valid, message: '' } as LeadPayload).ok).toBe(false);
  });

  it('rejects invalid email', () => {
    expect(validateLead({ ...valid, email: 'not-an-email' }).ok).toBe(false);
  });

  it('rejects messages over the max length', () => {
    expect(validateLead({ ...valid, message: 'x'.repeat(5001) }).ok).toBe(false);
  });

  it('returns normalized errors', () => {
    const r = validateLead({ ...valid, email: 'bad' });
    expect(r.ok).toBe(false);
    expect((r as any).errors?.email).toBe('Invalid email');
  });
});
