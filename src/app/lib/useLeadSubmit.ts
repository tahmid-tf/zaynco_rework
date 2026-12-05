import { useCallback, useState } from 'react';
import type { LeadPayload } from './leads';
import { trackLead } from './analytics';

export type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function useLeadSubmit() {
  const [state, setState] = useState<SubmitState>('idle');
  const [errors, setErrors] = useState<Record<string, string> | null>(null);

  const submit = useCallback(async (payload: LeadPayload) => {
    setState('submitting');
    setErrors(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok: boolean;
        errors?: Record<string, string>;
        error?: string;
      };
      if (res.ok && data.ok) {
        setState('success');
        trackLead(payload.source);
        return;
      }
      setErrors(data.errors ?? { form: data.error || 'Submission failed. Please try again.' });
      setState('error');
    } catch (err: any) {
      setErrors({ form: err?.message || 'Network error. Please try again.' });
      setState('error');
    }
  }, []);

  const reset = useCallback(() => {
    setState('idle');
    setErrors(null);
  }, []);

  return { state, errors, submit, reset };
}
