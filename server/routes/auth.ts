import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db';
import { adminUsers, globalSettings } from '../../src/db/schema';
import { eq, sql } from 'drizzle-orm';
import * as crypto from 'crypto';
import { verifyTOTP } from '../lib/totp';
import { requireAdmin, AuthenticatedRequest, getJwtSecret } from '../middleware/auth';

const router = Router();

// The Google Authenticator (TOTP) login step is switched on and off from Bossman → Security,
// stored as `totpLoginEnabled`. Until it is switched on, admins whose method is TOTP sign in with
// the password alone; the email-code method is unaffected.
const isTotpLoginEnabled = (cfg: Record<string, string>) => cfg.totpLoginEnabled === '1';

async function readSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(globalSettings);
  const cfg: Record<string, string> = {};
  rows.forEach((r) => {
    cfg[r.key] = r.value;
  });
  return cfg;
}

async function saveSetting(key: string, value: string) {
  await db.insert(globalSettings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
}

// Endpoint: POST /api/bossman/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  try {
    // 1. Auto-bootstrap: only when admin_users is empty AND the deployer configured
    // explicit bootstrap credentials via env vars. No hardcoded default — a fixed
    // email/password baked into source would let anyone claim the first admin account.
    const usersCount = await db.select({ count: sql<number>`count(*)` }).from(adminUsers);

    if (usersCount[0].count === 0) {
      const bootstrapEmail = process.env.BOOTSTRAP_ADMIN_EMAIL;
      const bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;

      if (
        bootstrapEmail &&
        bootstrapPassword &&
        email === bootstrapEmail &&
        password === bootstrapPassword
      ) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await db.insert(adminUsers).values({
          id: crypto.randomUUID(),
          email,
          passwordHash: hashedPassword,
          role: 'admin',
        });
        console.log(`✨ Auto-bootstrapped admin user: ${email}`);
      }
    }

    // 2. Fetch user
    const users = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
    const user = users[0];

    if (!user) {
      console.warn(`[SECURITY] Auth Failure: User not found for email ${email} from IP ${req.ip}`);
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      console.warn(
        `[SECURITY] Auth Failure: Incorrect password for email ${email} from IP ${req.ip}`,
      );
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // 4. Check if 2FA is active in Settings
    const sRows = await db.select().from(globalSettings);
    const cfg: Record<string, string> = {};
    sRows.forEach((r) => {
      cfg[r.key] = r.value;
    });

    const tfaEnabled = cfg.tfaEnabled === '1' || cfg.tfaEnabled === 'true';
    // The Google Authenticator step only runs once it is switched on in Bossman → Security.
    const totpPaused = !isTotpLoginEnabled(cfg) && (cfg.tfaMethod || 'email') === 'totp';
    if (tfaEnabled && totpPaused) {
      console.warn(
        `[SECURITY] Google Authenticator is switched off; ${user.email} signed in with password only.`,
      );
    }
    if (tfaEnabled && !totpPaused) {
      const tfaMethod = cfg.tfaMethod || 'email';
      const tempSecret = getJwtSecret();
      const tfaTempToken = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          isTemp: true,
        },
        tempSecret,
        { expiresIn: '10m' },
      );

      if (tfaMethod === 'email') {
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        await db.delete(globalSettings).where(eq(globalSettings.key, `tfa_code_${user.id}`));
        await db.insert(globalSettings).values({
          key: `tfa_code_${user.id}`,
          value: JSON.stringify({ code: otpCode, expires: Date.now() + 5 * 60 * 1000 }),
        });

        const resendApiKey = cfg.smtpPassword || process.env.RESEND_API_KEY;
        const resendFrom =
          cfg.smtpFromEmail || process.env.RESEND_FROM || 'Zaynco Admin <admin@zaynco.com>';
        if (resendApiKey && resendApiKey !== 're_xxxxxxxxxxxx') {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: resendFrom,
              to: user.email,
              subject: 'Zaynco Admin Login Verification Code',
              html: `<div style="font-family:sans-serif;padding:24px;background:#0d0e12;color:#fff;border-radius:16px;">
                <h2 style="color:#2776ea;margin-bottom:8px;">Zaynco Admin Verification</h2>
                <p style="color:#a9adc1;font-size:14px;margin-bottom:24px;">Your 6-digit login verification code is below. It will expire in 5 minutes.</p>
                <div style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#fff;background:rgba(255,255,255,0.05);padding:16px;border-radius:12px;display:inline-block;margin-bottom:24px;">${otpCode}</div>
                <p style="color:#5e6278;font-size:11px;margin-top:24px;">If you did not request this login attempt, please change your administrator password immediately.</p>
              </div>`,
              text: `Your Zaynco Admin verification code is: ${otpCode}`,
            }),
          }).catch(console.error);
        } else {
          console.log(
            `✉️ (2FA Dev Mode) Generated Verification Code for ${user.email}: ${otpCode}`,
          );
        }
      }

      res.json({
        requires2FA: true,
        tfaMethod,
        tfaTempToken,
        email: user.email,
      });
      return;
    }

    // 5. Generate JWT
    const secret = getJwtSecret();
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn: '24h' },
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Endpoint: POST /api/bossman/auth/verify-2fa
router.post('/verify-2fa', async (req: Request, res: Response): Promise<void> => {
  const { code, tfaTempToken } = req.body;

  if (!code || !tfaTempToken) {
    res.status(400).json({ error: 'Verification code and token are required' });
    return;
  }

  try {
    const secret = getJwtSecret();
    let decoded: any;
    try {
      decoded = jwt.verify(tfaTempToken, secret);
    } catch {
      res.status(401).json({ error: 'Session expired, please log in again.' });
      return;
    }

    if (!decoded.isTemp) {
      res.status(401).json({ error: 'Invalid verification session.' });
      return;
    }

    const sRows = await db.select().from(globalSettings);
    const cfg: Record<string, string> = {};
    sRows.forEach((r) => {
      cfg[r.key] = r.value;
    });

    const tfaMethod = cfg.tfaMethod || 'email';
    let isValid = false;

    if (tfaMethod === 'totp') {
      const totpSecret = cfg.totpSecret;
      if (!totpSecret) {
        res.status(500).json({ error: 'TOTP 2FA secret is not configured in settings.' });
        return;
      }
      const cleanCode = String(code).replace(/\s+|-/g, '').trim();
      isValid = verifyTOTP(cleanCode, totpSecret, 2);
    } else {
      const cleanCode = String(code).trim();
      const record = cfg[`tfa_code_${decoded.id}`];
      if (record) {
        const parsed = JSON.parse(record);
        if (parsed.code === cleanCode && parsed.expires > Date.now()) {
          isValid = true;
          await db.delete(globalSettings).where(eq(globalSettings.key, `tfa_code_${decoded.id}`));
        }
      }
    }

    if (!isValid) {
      res.status(401).json({ error: 'Invalid or expired 2FA code.' });
      return;
    }

    const token = jwt.sign(
      {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      },
      secret,
      { expiresIn: '24h' },
    );

    res.json({
      token,
      user: {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      },
    });
  } catch (error) {
    console.error('Error verifying 2FA:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Endpoint: GET /api/bossman/auth/verify
// Lightweight token validation. Returns 401 if token is missing, expired,
// or signed with a stale secret. Used by AdminRoot to detect dead sessions
// (so the dashboard doesn't silently render empty data on a 401'd token).
router.get('/verify', (req: Request, res: Response): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return;
  }
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(authHeader.split(' ')[1], secret) as {
      id: string;
      email: string;
      role: string;
    };
    res.json({ ok: true, user: decoded });
  } catch {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
});

// Endpoint: GET /api/bossman/auth/google-authenticator
// Whether the Google Authenticator login step is on. While it is off, the stored key is returned
// so the admin can add it to the app before switching it on; it is never returned once it is on.
router.get(
  '/google-authenticator',
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const cfg = await readSettings();
      const tfaOn = cfg.tfaEnabled === '1' || cfg.tfaEnabled === 'true';
      const enabled = tfaOn && cfg.tfaMethod === 'totp' && isTotpLoginEnabled(cfg);
      res.json({
        enabled,
        hasSecret: Boolean(cfg.totpSecret),
        secret: enabled ? null : cfg.totpSecret || null,
      });
    } catch (error) {
      console.error('Error reading Google Authenticator status:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// Endpoint: PUT /api/bossman/auth/google-authenticator
// Switching on needs a current 6-digit code from the app, so an admin can't lock themselves out
// with a key they never added. Switching off goes back to password-only sign-in for TOTP.
router.put(
  '/google-authenticator',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { enabled, code, secret } = req.body ?? {};
    if (typeof enabled !== 'boolean') {
      res.status(400).json({ error: 'enabled must be true or false' });
      return;
    }

    try {
      if (!enabled) {
        await saveSetting('totpLoginEnabled', '0');
        console.warn(
          `[SECURITY] Google Authenticator login step switched off by ${req.user?.email}.`,
        );
        res.json({ enabled: false });
        return;
      }

      const cfg = await readSettings();
      const key =
        typeof secret === 'string' && secret
          ? secret.toUpperCase().replace(/[^A-Z2-7]/g, '')
          : cfg.totpSecret;
      if (!key || key.length < 16) {
        res.status(400).json({ error: 'Set up an authenticator key first.' });
        return;
      }
      const cleanCode = String(code ?? '').replace(/\D/g, '');
      if (cleanCode.length !== 6 || !verifyTOTP(cleanCode, key, 1)) {
        res
          .status(400)
          .json({ error: 'That code is not valid. Enter the current code from the app.' });
        return;
      }

      await saveSetting('totpSecret', key);
      await saveSetting('tfaMethod', 'totp');
      await saveSetting('tfaEnabled', '1');
      await saveSetting('totpLoginEnabled', '1');
      console.warn(`[SECURITY] Google Authenticator login step switched on by ${req.user?.email}.`);
      res.json({ enabled: true });
    } catch (error) {
      console.error('Error updating Google Authenticator:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// Endpoint: PUT /api/bossman/auth/profile
// Allows authenticated admin to update their email and/or password.
router.put(
  '/profile',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { email, currentPassword, newPassword } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!currentPassword) {
      res.status(400).json({ error: 'Current password is required to verify changes' });
      return;
    }

    try {
      // 1. Fetch user to verify current password
      const users = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
      const user = users[0];

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // 2. Validate current password
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        res.status(400).json({ error: 'Incorrect current password' });
        return;
      }

      // 3. Prepare updates
      const updateData: Partial<typeof adminUsers.$inferInsert> = {};

      if (email && email !== user.email) {
        // Validate new email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          res.status(400).json({ error: 'Invalid email format' });
          return;
        }

        // Check if email already taken
        const existingUsers = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, email))
          .limit(1);
        if (existingUsers.length > 0 && existingUsers[0].id !== userId) {
          res.status(400).json({ error: 'Email is already taken by another administrator' });
          return;
        }
        updateData.email = email;
      }

      if (newPassword) {
        if (newPassword.length < 8) {
          res.status(400).json({ error: 'New password must be at least 8 characters long' });
          return;
        }
        const salt = await bcrypt.genSalt(10);
        updateData.passwordHash = await bcrypt.hash(newPassword, salt);
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No changes provided' });
        return;
      }

      // 4. Perform update
      await db.update(adminUsers).set(updateData).where(eq(adminUsers.id, userId));

      // 5. Generate a new token if email changed
      const secret = getJwtSecret();
      const token = jwt.sign(
        {
          id: user.id,
          email: updateData.email || user.email,
          role: user.role,
        },
        secret,
        { expiresIn: '24h' },
      );

      res.json({
        success: true,
        message: 'Profile updated successfully',
        token,
        user: {
          id: user.id,
          email: updateData.email || user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error('Error updating admin profile:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

export default router;
