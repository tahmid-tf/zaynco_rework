import nodemailer from 'nodemailer';
import type { LeadPayload } from '../../src/app/lib/leads';
import { renderLeadEmail } from './renderLeadEmail';

export interface EmailDeliveryOptions {
  payload: LeadPayload;
  cfg: Record<string, string>;
}

export async function sendLeadNotificationEmail({ payload, cfg }: EmailDeliveryOptions) {
  const host = cfg.smtpHost || process.env.SMTP_HOST;
  const port = parseInt(cfg.smtpPort || process.env.SMTP_PORT || '587', 10);
  const user = cfg.smtpUser || process.env.SMTP_USER || process.env.RESEND_USER;
  const pass = cfg.smtpPassword || process.env.SMTP_PASSWORD || process.env.RESEND_API_KEY;
  const rawFrom =
    cfg.smtpFromEmail ||
    process.env.SMTP_FROM_EMAIL ||
    process.env.RESEND_FROM ||
    'Zaynco Leads <leads@zaynco.com>';
  const fromName = cfg.smtpFromName || process.env.SMTP_FROM_NAME || 'Zaynco Solutions';
  const useTls = cfg.smtpTls === '1' || cfg.smtpTls === 'true' || cfg.smtpTls === 'on';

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
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465 || useTls,
        auth: user ? { user, pass } : undefined,
        tls: {
          rejectUnauthorized: false, // Prevents self-signed cert failures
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
    } catch (smtpErr) {
      console.error('⚠️ SMTP delivery failed, attempting Resend HTTP API fallback:', smtpErr);
    }
  }

  // 2. Fallback to Resend HTTP REST API if API Key is available
  const resendApiKey = pass || process.env.RESEND_API_KEY;
  if (resendApiKey && resendApiKey !== 're_xxxxxxxxxxxx') {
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

  console.log(`✉️ (Dev Mode) Lead recorded in CRM for source: ${payload.source}`);
  return { ok: false, error: 'No valid SMTP credentials or Resend API key' };
}
