import nodemailer from 'nodemailer';
import type { LeadPayload } from '../../src/app/lib/leads';
import { renderLeadEmail } from './renderLeadEmail';

export interface EmailDeliveryOptions {
  payload: LeadPayload;
  cfg: Record<string, string>;
}

export async function sendLeadNotificationEmail({ payload, cfg }: EmailDeliveryOptions) {
  const rawHost = (cfg.smtpHost || process.env.SMTP_HOST || '').trim();
  // Auto-correct common typos like letter 'o' instead of zero '0' in 'smtpo101' -> 'smtp0101'
  const host = rawHost.replace(/^smtpo([0-9]+)/i, 'smtp0$1');
  const port = parseInt(cfg.smtpPort || process.env.SMTP_PORT || '465', 10);
  const user = (cfg.smtpUser || process.env.SMTP_USER || process.env.RESEND_USER || '').trim();
  const pass = (cfg.smtpPassword || process.env.SMTP_PASSWORD || process.env.RESEND_API_KEY || '').trim();
  const rawFrom =
    (cfg.smtpFromEmail ||
    process.env.SMTP_FROM_EMAIL ||
    process.env.RESEND_FROM ||
    'Zaynco Leads <no-reply@zaynco.com>').trim();
  const fromName = (cfg.smtpFromName || process.env.SMTP_FROM_NAME || 'Zaynco Solution').trim();

  // Support both smtpTls and smtpSecure setting keys
  const useTls =
    cfg.smtpTls === '1' ||
    cfg.smtpTls === 'true' ||
    cfg.smtpTls === 'on' ||
    cfg.smtpSecure === '1' ||
    cfg.smtpSecure === 'true' ||
    cfg.smtpSecure === 'on';

  let lastSmtpError = '';

  // Determine recipient based on form type / source
  let recipient = cfg.contactEmail || process.env.RESEND_TO || 'hello@zaynco.com';
  if (payload.source === 'career' && cfg.careersNotifyEmail) {
    recipient = cfg.careersNotifyEmail;
  }

  // Format "From" header cleanly
  let formattedFrom = rawFrom;
  if (fromName && !rawFrom.includes('<')) {
    formattedFrom = `"${fromName}" <${rawFrom}>`;
  }

  const { subject, html, text } = renderLeadEmail(payload);

  // 1. Try standard SMTP Transport via Nodemailer if SMTP Host is configured
  if (host && pass) {
    try {
      const isPort465 = port === 465;
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: isPort465,
        requireTLS: !isPort465 && useTls,
        auth: user ? { user, pass } : undefined,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        tls: {
          rejectUnauthorized: false, // Prevents self-signed cert failures
          ciphers: 'SSLv3',
        },
      });

      const info = await transporter.sendMail({
        from: formattedFrom,
        to: recipient,
        replyTo: payload.email,
        subject,
        html,
        text,
      });

      console.log(`✓ Email sent successfully via SMTP (${host}:${port}):`, info.messageId);
      return { ok: true, provider: 'smtp', messageId: info.messageId };
    } catch (smtpErr: any) {
      lastSmtpError = smtpErr?.message || String(smtpErr);
      console.error(`⚠️ SMTP delivery failed (${host}:${port}):`, lastSmtpError);
    }
  }

  // 2. Fallback to Resend HTTP REST API if API Key is available
  const resendApiKey = pass || process.env.RESEND_API_KEY;
  if (resendApiKey && resendApiKey.startsWith('re_')) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: formattedFrom,
          to: recipient,
          reply_to: payload.email,
          subject,
          html,
          text,
        }),
      });

      if (emailRes.ok) {
        const resendData = (await emailRes.json()) as { id: string };
        console.log('✓ Email sent successfully via Resend HTTP API:', resendData.id);
        return { ok: true, provider: 'resend', id: resendData.id };
      } else {
        const errText = await emailRes.text();
        console.error('❌ Resend HTTP delivery failed:', emailRes.status, errText);
      }
    } catch (resendErr) {
      console.error('❌ Resend HTTP delivery error:', resendErr);
    }
  }

  return {
    ok: false,
    error: lastSmtpError
      ? `SMTP Connection Error (${host}:${port}): ${lastSmtpError}`
      : 'No valid SMTP credentials or Resend API key configured in Settings',
  };
}
