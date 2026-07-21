import type { LeadPayload } from '../../src/app/lib/leads';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function renderLeadEmail(p: LeadPayload): RenderedEmail {
  const subject = `[${p.source}] New inquiry from ${p.name}`;
  const rows: [string, string | undefined][] = [
    ['Name', p.name],
    ['Email', p.email],
    ['Phone', p.phone],
    ['Company', p.company],
    ['Service', p.service],
    ['Budget', p.budget],
    ['Source', p.source],
  ];
  const detailRows = rows
    .filter(([, v]) => v !== undefined && v !== '')
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px;color:#475569;font-family:sans-serif">${escapeHtml(
          k,
        )}</td><td style="padding:6px 12px;font-family:sans-serif">${escapeHtml(String(v))}</td></tr>`,
    )
    .join('');

  const html = `
    <div style="max-width:560px;margin:0 auto;font-size:14px;color:#0f172a">
      <h2 style="font-family:sans-serif">New lead from zaynco.com</h2>
      <table style="border-collapse:collapse">${detailRows}</table>
      <h3 style="font-family:sans-serif;margin-top:20px">Message</h3>
      <p style="white-space:pre-wrap;font-family:sans-serif">${escapeHtml(p.message)}</p>
    </div>`;
  const text = `New lead (${p.source})\n${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')}\n\nMessage:\n${p.message}`;
  return { subject, html, text };
}
