import { useCallback, useEffect, useState } from 'react';
import { KeyRound, RefreshCw, ShieldCheck, ShieldOff, Smartphone } from 'lucide-react';
import {
  AdminCard,
  AdminCardHeader,
  AdminPage,
  AdminPageHeader,
  C,
  Toast,
  Toggle,
  authHeader,
  inputBlur,
  inputCls,
  inputFocus,
  inputStyle,
  jsonHeader,
} from './_adminUI';

type Status = { enabled: boolean; hasSecret: boolean; secret: string | null };
type Msg = { type: 'success' | 'error'; text: string } | null;

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function newSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => B32[b % 32]).join('');
}

/** Groups the key in fours so it is easier to type into the app by hand. */
const grouped = (key: string) => key.replace(/(.{4})/g, '$1 ').trim();

const btnBase =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
const primaryStyle = {
  color: '#fff',
  background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
};
const outlineStyle = { color: C.textMain, background: '#fff', border: `1px solid ${C.border}` };

export function AdminSecurity() {
  const [status, setStatus] = useState<Status | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [mode, setMode] = useState<'idle' | 'setup' | 'confirm-off'>('idle');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [accountEmail, setAccountEmail] = useState('');

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch('/api/bossman/auth/google-authenticator', { headers: authHeader() });
      if (!res.ok) throw new Error();
      setStatus(await res.json());
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    void load();
    fetch('/api/bossman/auth/verify', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.user?.email && setAccountEmail(d.user.email))
      .catch(() => {});
  }, [load]);

  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [msg]);

  const startSetup = () => {
    setSecret(status?.secret || newSecret());
    setCode('');
    setMode('setup');
  };

  const onToggle = (next: boolean) => {
    if (!status || busy) return;
    if (next && !status.enabled) startSetup();
    else if (!next && status.enabled) setMode('confirm-off');
    else setMode('idle');
  };

  const save = async (enabled: boolean) => {
    setBusy(true);
    try {
      const res = await fetch('/api/bossman/auth/google-authenticator', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify(enabled ? { enabled, code, secret } : { enabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save the change.');
      setMode('idle');
      setCode('');
      setMsg({
        type: 'success',
        text: enabled
          ? 'Google Authenticator is on. Sign-in now asks for a code from the app.'
          : 'Google Authenticator is off. Sign-in uses the password only.',
      });
      await load();
    } catch (e) {
      setMsg({ type: 'error', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const enabled = Boolean(status?.enabled);
  const label = accountEmail || 'admin@zaynco.com';
  const otpauth = `otpauth://totp/Zaynco:${label}?secret=${secret}&issuer=Zaynco`;

  return (
    <AdminPage>
      <AdminPageHeader
        icon={ShieldCheck}
        title="Security"
        subtitle="Control the extra sign-in step for the Bossman dashboard."
      />

      <Toast msg={msg} />

      <AdminCard noPad>
        <AdminCardHeader icon={Smartphone} title="Google Authenticator" />
        <div className="p-5 space-y-5">
          {loadError ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm" style={{ color: C.red }}>
                Couldn't load the current setting.
              </p>
              <button type="button" className={btnBase} style={outlineStyle} onClick={load}>
                <RefreshCw size={14} /> Try again
              </button>
            </div>
          ) : !status ? (
            <div className="h-12 rounded-lg animate-pulse" style={{ background: C.bg }} />
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: enabled ? 'rgba(4,120,87,0.1)' : '#eef3fb',
                      color: enabled ? C.green : C.textSoft,
                    }}
                  >
                    {enabled ? <ShieldCheck size={18} /> : <ShieldOff size={18} />}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold" style={{ color: C.textMain }}>
                        Two-step sign-in
                      </p>
                      <span
                        className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 rounded-full"
                        style={
                          enabled
                            ? { color: C.green, background: 'rgba(4,120,87,0.1)' }
                            : { color: C.textSoft, background: '#eef3fb' }
                        }
                      >
                        {enabled ? 'On' : 'Off'}
                      </span>
                    </div>
                    <p
                      className="text-xs mt-1 leading-relaxed max-w-[52ch]"
                      style={{ color: C.textMuted }}
                    >
                      {enabled
                        ? 'Admins enter a 6-digit code from Google Authenticator after their password.'
                        : 'Admins sign in with their password only. Turn this on to also ask for a code from Google Authenticator.'}
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={enabled || mode === 'setup'}
                  onChange={onToggle}
                  label={enabled ? 'On' : 'Off'}
                />
              </div>

              {mode === 'setup' && (
                <div
                  className="rounded-lg p-4 sm:p-5 space-y-4"
                  style={{ background: C.bg, border: `1px solid ${C.border}` }}
                >
                  <p className="text-sm font-semibold" style={{ color: C.textMain }}>
                    Set up the app
                  </p>
                  <div className="flex flex-col md:flex-row gap-5">
                    <div
                      className="self-start p-2 bg-white rounded-lg"
                      style={{ border: `1px solid ${C.border}` }}
                    >
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(otpauth)}`}
                        alt="QR code for Google Authenticator"
                        width={136}
                        height={136}
                      />
                    </div>
                    <ol
                      className="text-xs space-y-2 list-decimal pl-4 leading-relaxed"
                      style={{ color: C.textSoft }}
                    >
                      <li>Open Google Authenticator and tap “+”.</li>
                      <li>Scan the QR code, or enter this key by hand:</li>
                      <li className="list-none -ml-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <code
                            className="px-2.5 py-1.5 rounded-lg bg-white text-[0.8rem] tracking-wider"
                            style={{ border: `1px solid ${C.border}`, color: C.textMain }}
                          >
                            {grouped(secret)}
                          </code>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold"
                            style={{ color: C.blue }}
                            onClick={() => {
                              setSecret(newSecret());
                              setCode('');
                            }}
                          >
                            <KeyRound size={13} /> New key
                          </button>
                        </div>
                      </li>
                      <li>Type the 6-digit code the app shows to confirm.</li>
                    </ol>
                  </div>
                  <form
                    className="flex flex-col sm:flex-row gap-3 sm:items-center"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (code.length === 6) void save(true);
                    }}
                  >
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-label="6-digit code"
                      placeholder="123456"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className={`${inputCls} sm:max-w-[160px] tracking-[0.3em] text-center`}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className={btnBase}
                        style={primaryStyle}
                        disabled={busy || code.length !== 6}
                      >
                        {busy ? 'Checking…' : 'Turn on'}
                      </button>
                      <button
                        type="button"
                        className={btnBase}
                        style={outlineStyle}
                        onClick={() => setMode('idle')}
                        disabled={busy}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {mode === 'confirm-off' && (
                <div
                  className="rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{
                    background: 'rgba(180,83,9,0.06)',
                    border: '1px solid rgba(180,83,9,0.25)',
                  }}
                >
                  <p className="text-xs leading-relaxed" style={{ color: C.amber }}>
                    Turn off Google Authenticator? Admins will sign in with their password only.
                  </p>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      type="button"
                      className={btnBase}
                      style={outlineStyle}
                      onClick={() => setMode('idle')}
                      disabled={busy}
                    >
                      Keep on
                    </button>
                    <button
                      type="button"
                      className={btnBase}
                      style={{ color: '#fff', background: C.amber }}
                      onClick={() => void save(false)}
                      disabled={busy}
                    >
                      {busy ? 'Saving…' : 'Turn off'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </AdminCard>
    </AdminPage>
  );
}
