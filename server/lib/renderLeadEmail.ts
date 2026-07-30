import type { LeadPayload } from '../../src/app/lib/leads';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Transforms markdown text (e.g. ### Headers, **Bold**, - Bullet points)
 * into clean, formatted HTML elements.
 */
function markdownToCleanHtml(text: string): string {
  if (!text) return '';

  const lines = text.split('\n');
  const htmlLines: string[] = [];
  let inList = false;

  for (let line of lines) {
    line = line.trim();

    // Skip divider lines like === or ---
    if (/^[=\-]{3,}$/.test(line)) {
      if (inList) {
        htmlLines.push('</ul>');
        inList = false;
      }
      htmlLines.push('<hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />');
      continue;
    }

    // Header 3 (###) or Bracketed Header [ Section ]
    if (line.startsWith('### ') || (line.startsWith('[') && line.endsWith(']'))) {
      if (inList) {
        htmlLines.push('</ul>');
        inList = false;
      }
      const title = line.replace(/^###\s*/, '').replace(/^\[\s*/, '').replace(/\s*\]$/, '');
      htmlLines.push(
        `<h4 style="color:#2776ea;font-size:14px;font-weight:700;margin:18px 0 8px 0;text-transform:uppercase;letter-spacing:0.5px;">${escapeHtml(
          title,
        )}</h4>`,
      );
      continue;
    }

    // Bullet points
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        htmlLines.push('<ul style="margin:6px 0 12px 0;padding-left:20px;color:#334155;">');
        inList = true;
      }
      const content = line.substring(2);
      const formattedContent = escapeHtml(content).replace(
        /\*\*(.*?)\*\*/g,
        '<strong style="color:#0f172a;font-weight:600;">$1</strong>',
      );
      htmlLines.push(`<li style="margin-bottom:4px;line-height:1.5;">${formattedContent}</li>`);
      continue;
    }

    if (inList && !line.startsWith('- ') && !line.startsWith('* ')) {
      htmlLines.push('</ul>');
      inList = false;
    }

    if (!line) {
      htmlLines.push('<div style="height:8px;"></div>');
      continue;
    }

    // Key-Value or Bold inline formatting
    const formattedLine = escapeHtml(line).replace(
      /\*\*(.*?)\*\*/g,
      '<strong style="color:#0f172a;font-weight:600;">$1</strong>',
    );
    htmlLines.push(`<p style="margin:4px 0;line-height:1.6;color:#334155;">${formattedLine}</p>`);
  }

  if (inList) {
    htmlLines.push('</ul>');
  }

  return htmlLines.join('\n');
}

export function renderLeadEmail(p: LeadPayload): RenderedEmail {
  const isBrief = p.source === 'brief' || p.source === 'onboarding';
  const isCareer = p.source === 'career';
  const isContact = p.source === 'contact';

  const badgeText = isBrief
    ? 'PROJECT BRIEF & ONBOARDING'
    : isCareer
    ? 'JOB APPLICATION'
    : 'NEW CLIENT INQUIRY';

  const subject = `[Zaynco ${badgeText}] ${p.name}${p.company ? ` (${p.company})` : ''}`;

  const rows: [string, string | undefined][] = [
    ['Full Name', p.name],
    ['Email Address', p.email],
    ['Phone', p.phone],
    ['Company', p.company],
    ['Service Required', p.service],
    ['Estimated Budget', p.budget],
    ['Form Source', p.source],
  ];

  const tableRows = rows
    .filter(([, v]) => v !== undefined && v !== '')
    .map(
      ([k, v]) => `
      <tr>
        <td style="padding:10px 14px;color:#64748b;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #f1f5f9;width:35%;">${escapeHtml(
          k,
        )}</td>
        <td style="padding:10px 14px;color:#0f172a;font-size:14px;font-weight:500;border-bottom:1px solid #f1f5f9;">${escapeHtml(
          String(v),
        )}</td>
      </tr>`,
    )
    .join('');

  const formattedMessage = markdownToCleanHtml(p.message || '');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;margin:0;padding:24px 12px;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01);border:1px solid #e2e8f0;" border="0" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td style="background:linear-gradient(135deg, #0b172a 0%, #1e293b 100%);padding:28px 32px;text-align:left;">
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 10px;background:rgba(39,118,234,0.2);border:1px solid rgba(39,118,234,0.4);border-radius:20px;color:#60a5fa;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">
                      ${badgeText}
                    </span>
                    <h1 style="color:#ffffff;font-size:22px;font-weight:700;margin:4px 0 0 0;letter-spacing:-0.5px;">
                      Inquiry from ${escapeHtml(p.name)}
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding:28px 32px;">
              
              <!-- Lead Overview Table -->
              <h3 style="color:#0f172a;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 12px 0;padding-bottom:6px;border-bottom:2px solid #2776ea;">
                Lead Summary
              </h3>
              <table role="presentation" width="100%" style="border-collapse:collapse;margin-bottom:24px;background:#f8fafc;border-radius:8px;border:1px solid #f1f5f9;" border="0" cellspacing="0" cellpadding="0">
                ${tableRows}
              </table>

              <!-- Detailed Message / Brief -->
              <h3 style="color:#0f172a;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin:24px 0 12px 0;padding-bottom:6px;border-bottom:2px solid #2776ea;">
                ${isBrief ? 'Project Brief Specification' : 'Message Details'}
              </h3>
              <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;font-size:14px;color:#334155;">
                ${formattedMessage}
              </div>

              ${
                p.files && p.files.length > 0
                  ? `
              <!-- Attached Reference Files -->
              <h3 style="color:#0f172a;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin:24px 0 12px 0;padding-bottom:6px;border-bottom:2px solid #2776ea;">
                Attached Reference Documents (${p.files.length})
              </h3>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
                ${p.files
                  .map(
                    (f) => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;margin-bottom:8px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;">
                    <div>
                      <strong style="color:#0f172a;font-size:13px;display:block;">${escapeHtml(
                        f.name,
                      )}</strong>
                      <span style="color:#64748b;font-size:11px;">${escapeHtml(
                        f.size || '',
                      )}</span>
                    </div>
                    ${
                      f.url
                        ? `<a href="https://zaynco.com${escapeHtml(
                            f.url,
                          )}" target="_blank" style="padding:6px 12px;background:#2776ea;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;border-radius:6px;">Download / View</a>`
                        : ''
                    }
                  </div>`,
                  )
                  .join('')}
              </div>`
                  : ''
              }

              <!-- Reply Action Button -->
              <div style="margin-top:28px;text-align:center;">
                <a href="mailto:${escapeHtml(
                  p.email,
                )}?subject=Re:%20Zaynco%20Inquiry%20-${encodeURIComponent(p.name)}" style="display:inline-block;padding:12px 28px;background:#2776ea;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;border-radius:8px;box-shadow:0 4px 12px rgba(39,118,234,0.3);">
                  Reply to ${escapeHtml(p.name)} (${escapeHtml(p.email)})
                </a>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#94a3b8;">
              <p style="margin:0;">Zaynco LLC · Transactional Lead Notification Engine</p>
              <p style="margin:4px 0 0 0;">This email was sent from the public website contact form at <a href="https://zaynco.com" style="color:#2776ea;text-decoration:none;">zaynco.com</a>.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  const text = `ZAYNCO LEAD NOTIFICATION [${badgeText}]\n` +
    `==================================================\n` +
    rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') +
    `\n\nDETAILS:\n` +
    (p.message || '').replace(/[#*`=]/g, '');

  return { subject, html, text };
}
