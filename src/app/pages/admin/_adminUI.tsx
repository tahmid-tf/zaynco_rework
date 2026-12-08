import { useState } from 'react';

/**
 * Shared admin UI tokens and reusable components.
 * All admin pages import from here to stay visually consistent.
 */

// ─── Design tokens ───────────────────────────────────────────────────────────
export const C = {
  bg: '#f5f8fc',
  surface: '#ffffff',
  border: '#dfe6ef',
  border2: '#dfe6ef',
  textMuted: '#6b7a90',
  textSoft: '#4b5a71',
  textMain: '#0b1a33',
  blue: '#1a56c0',
  green: '#047857',
  amber: '#b45309',
  red: '#be123c',
  purple: '#7e22ce',
};

// ─── Auth helper ─────────────────────────────────────────────────────────────
export const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem('bossman_token')}`,
});
export const jsonHeader = () => ({
  ...authHeader(),
  'Content-Type': 'application/json',
});

// ─── Shared Input styles ──────────────────────────────────────────────────────
export const inputCls =
  'w-full px-4 py-2.5 rounded-xl text-sm text-[#0b1a33] placeholder-[#9aa7ba] focus:outline-none transition-all duration-200';
export const inputStyle = {
  background: '#ffffff',
  border: '1px solid #dfe6ef',
};
export const inputFocus = (e: React.FocusEvent<any>) => (e.target.style.borderColor = '#1a56c0');
export const inputBlur = (e: React.FocusEvent<any>) => (e.target.style.borderColor = '#dfe6ef');

// ─── Media preview helper ───────────────────────────────────────────────────
export const preview = (v?: string | null): string => {
  if (!v) return '';
  const match = v.match(/\/uploads\/.+/);
  if (match) return `${window.location.origin}${match[0]}`;
  return v.startsWith('/') ? `${window.location.origin}${v}` : v;
};

/*
 * <img onError={onPreviewError}>: many uploads were converted to WebP and the originals
 * removed, so a stored "/uploads/x/name.png" now lives at "/uploads/x/name-png.webp" (the
 * public site falls back the same way). Try that once, then hide the broken image.
 */
export const onPreviewError = (event: React.SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  const optimized = img.src.replace(
    /(\/uploads\/[^?#]+)\.(png|jpe?g)(?=[?#]|$)/i,
    (_, base: string, ext: string) => `${base}-${ext.toLowerCase()}.webp`,
  );
  if (!img.dataset.fallback && optimized !== img.src) {
    img.dataset.fallback = '1';
    img.src = optimized;
  } else {
    img.style.visibility = 'hidden';
  }
};

// ─── Page wrapper ─────────────────────────────────────────────────────────────
export function AdminPage({ children }: { children: React.ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}

// ─── Page header ─────────────────────────────────────────────────────────────
interface AdminPageHeaderProps {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  accent?: string;
  actions?: React.ReactNode;
}
export function AdminPageHeader({
  icon: Icon,
  title,
  subtitle,
  accent = C.blue,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}
        >
          <Icon size={18} style={{ color: accent }} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#0b1a33] leading-none">{title}</h2>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: C.textMuted }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function AdminCard({
  children,
  className = '',
  noPad = false,
}: {
  children: React.ReactNode;
  className?: string;
  noPad?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${noPad ? '' : 'p-5'} ${className}`}
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      {children}
    </div>
  );
}

// ─── Card header ─────────────────────────────────────────────────────────────
export function AdminCardHeader({
  icon: Icon,
  title,
  accent = C.blue,
  actions,
}: {
  icon: React.ElementType;
  title: string;
  accent?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4"
      style={{ borderBottom: `1px solid ${C.border}` }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `${accent}18`, border: `1px solid ${accent}28` }}
        >
          <Icon size={13} style={{ color: accent }} />
        </div>
        <h3 className="font-semibold text-sm text-[#0b1a33]">{title}</h3>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

// ─── Primary button ───────────────────────────────────────────────────────────
export function PrimaryBtn({
  children,
  onClick,
  disabled = false,
  type = 'button',
  icon: Icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  icon?: React.ElementType;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0b1a33] transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
        boxShadow: disabled ? 'none' : '0 10px 22px -12px rgba(10,63,143,0.6)',
      }}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

// ─── Ghost button ─────────────────────────────────────────────────────────────
export function GhostBtn({
  children,
  onClick,
  disabled = false,
  icon: Icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: React.ElementType;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#0b1a33] transition-all duration-200 hover:bg-[#1a3c78]/[0.1] disabled:opacity-50"
      style={{ border: `1px solid ${C.border2}` }}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

// ─── Danger icon button ───────────────────────────────────────────────────────
export function DangerIconBtn({
  onClick,
  icon: Icon,
  title,
}: {
  onClick: (e: React.MouseEvent) => void;
  icon: React.ElementType;
  title?: string;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      title={title}
      className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 hover:bg-red-500/15 text-[#6b7a90] hover:text-[#be123c]"
    >
      <Icon size={14} />
    </button>
  );
}

// ─── Icon action button ───────────────────────────────────────────────────────
export function IconBtn({
  onClick,
  icon: Icon,
  title,
  accent = C.blue,
}: {
  onClick: (e: React.MouseEvent) => void;
  icon: React.ElementType;
  title?: string;
  accent?: string;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      title={title}
      className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 text-[#6b7a90] hover:text-[#0b1a33]"
      style={{ ['--accent' as any]: accent }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = `${accent}18`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'transparent';
      }}
    >
      <Icon size={14} />
    </button>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_PRESETS: Record<string, { bg: string; text: string; border: string }> = {
  new: { bg: 'rgba(26,86,192,0.15)', text: '#1a56c0', border: 'rgba(26,86,192,0.3)' },
  read: { bg: 'rgba(16,185,129,0.12)', text: '#047857', border: 'rgba(16,185,129,0.25)' },
  replied: { bg: 'rgba(168,85,247,0.12)', text: '#7e22ce', border: 'rgba(168,85,247,0.25)' },
  active: { bg: 'rgba(16,185,129,0.12)', text: '#047857', border: 'rgba(16,185,129,0.25)' },
  hidden: { bg: 'rgba(26,60,120,0.096)', text: '#4b5a71', border: 'rgba(26,60,120,0.16)' },
  published: { bg: 'rgba(16,185,129,0.12)', text: '#047857', border: 'rgba(16,185,129,0.25)' },
  draft: { bg: 'rgba(245,158,11,0.12)', text: '#b45309', border: 'rgba(245,158,11,0.25)' },
  paid: { bg: 'rgba(16,185,129,0.12)', text: '#047857', border: 'rgba(16,185,129,0.25)' },
  pending: { bg: 'rgba(245,158,11,0.12)', text: '#b45309', border: 'rgba(245,158,11,0.25)' },
  overdue: { bg: 'rgba(244,63,94,0.12)', text: '#be123c', border: 'rgba(244,63,94,0.25)' },
  contact: { bg: 'rgba(59,130,246,0.12)', text: '#1d4ed8', border: 'rgba(59,130,246,0.25)' },
  brief: { bg: 'rgba(236,72,153,0.12)', text: '#be185d', border: 'rgba(236,72,153,0.25)' },
  career: { bg: 'rgba(139,92,246,0.12)', text: '#6d28d9', border: 'rgba(139,92,246,0.25)' },
  home: { bg: 'rgba(20,184,166,0.12)', text: '#0f766e', border: 'rgba(20,184,166,0.25)' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_PRESETS[status.toLowerCase()] ?? STATUS_PRESETS.hidden;
  return (
    <span
      className="text-[0.68rem] px-2 py-0.5 rounded-md font-semibold uppercase tracking-[0.08em] inline-block"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      {status}
    </span>
  );
}

// ─── Table ────────────────────────────────────────────────────────────────────
export function AdminTable({
  headers,
  children,
  empty,
  colCount,
}: {
  headers: string[];
  children: React.ReactNode;
  empty?: React.ReactNode;
  colCount: number;
}) {
  return (
    <div
      className="overflow-hidden rounded-2xl"
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      <table className="w-full text-left border-collapse">
        <thead>
          <tr
            style={{ borderBottom: `1px solid ${C.border}`, background: 'rgba(26,60,120,0.032)' }}
          >
            {headers.map((h, i) => (
              <th
                key={i}
                className={`px-5 py-3.5 text-[0.7rem] font-semibold uppercase tracking-wider ${i === headers.length - 1 ? 'text-right' : ''}`}
                style={{ color: C.textMuted }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr>
              <td colSpan={colCount} className="py-16">
                {empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}

export function AdminTr({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <tr
      onClick={onClick}
      className={`transition-all ${onClick ? 'cursor-pointer' : ''} hover:bg-[#1a3c78]/[0.04]`}
      style={{ borderBottom: `1px solid ${C.border}` }}
    >
      {children}
    </tr>
  );
}

export function AdminTd({
  children,
  right = false,
  mono = false,
}: {
  children: React.ReactNode;
  right?: boolean;
  mono?: boolean;
}) {
  return (
    <td
      className={`px-5 py-4 text-sm ${right ? 'text-right' : ''} ${mono ? 'font-mono' : ''}`}
      style={{ color: C.textMain }}
    >
      {children}
    </td>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
export function EmptyState({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center">
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
        style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
      >
        <Icon size={22} style={{ color: C.textMuted }} />
      </div>
      <p className="font-medium text-sm text-[#0b1a33] mb-1">{title}</p>
      {subtitle && (
        <p className="text-xs" style={{ color: C.textMuted }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ─── Skeleton row ─────────────────────────────────────────────────────────────
export function SkeletonRows({ rows = 4, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="px-5 py-4">
              <div
                className="h-4 rounded-lg animate-pulse"
                style={{
                  background: 'rgba(26,60,120,0.08)',
                  width: j === cols - 1 ? '60px' : '80%',
                }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ─── Label + Field ────────────────────────────────────────────────────────────
export function Field({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <label className="block text-xs font-medium mb-2" style={{ color: C.textSoft }}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="text-[0.68rem] mt-1.5" style={{ color: C.textMuted }}>
          {hint}
        </p>
      )}
    </div>
  );
}

// ─── Toggle (checkbox replacement) ───────────────────────────────────────────
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <div
        role="switch"
        tabIndex={0}
        aria-checked={checked}
        aria-label={label}
        className="relative w-9 h-5 rounded-full transition-all duration-200 flex-shrink-0"
        style={{ background: checked ? C.blue : 'rgba(26,60,120,0.16)' }}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onChange(!checked);
          }
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
          style={{ transform: checked ? 'translateX(16px)' : 'translateX(0)' }}
        />
      </div>
      <span className="text-sm" style={{ color: C.textSoft }}>
        {label}
      </span>
    </label>
  );
}

// ─── Toast notification ───────────────────────────────────────────────────────
export function Toast({ msg }: { msg: { type: 'success' | 'error'; text: string } | null }) {
  if (!msg) return null;
  const ok = msg.type === 'success';
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
      style={{
        background: ok ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
        border: `1px solid ${ok ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}`,
        color: ok ? C.green : C.red,
      }}
    >
      <span
        className="w-4 h-4 rounded-full flex items-center justify-center text-[0.6rem] font-bold flex-shrink-0"
        style={{ background: ok ? 'rgba(16,185,129,0.25)' : 'rgba(244,63,94,0.25)' }}
      >
        {ok ? '✓' : '!'}
      </span>
      {msg.text}
    </div>
  );
}

// ─── Section divider ──────────────────────────────────────────────────────────
export function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <div className="flex-1 h-px" style={{ background: C.border }} />
      <span
        className="text-[0.65rem] font-mono uppercase tracking-widest flex-shrink-0"
        style={{ color: C.textMuted }}
      >
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: C.border }} />
    </div>
  );
}

// ─── Shared Premium Dialog System ───────────────────────────────────────────
export interface DialogState {
  type: 'alert' | 'confirm';
  title: string;
  message: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  accent?: string;
}

export function useAdminDialog() {
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const showAlert = (title: string, message: string, accent?: string) => {
    return new Promise<void>((resolve) => {
      setDialog({
        type: 'alert',
        title,
        message,
        accent: accent || C.blue,
        confirmLabel: 'OK',
        onConfirm: () => {
          setDialog(null);
          resolve();
        },
        onCancel: () => {
          setDialog(null);
          resolve();
        },
      });
    });
  };

  const showConfirm = (title: string, message: string, accent?: string, confirmLabel?: string) => {
    return new Promise<boolean>((resolve) => {
      setDialog({
        type: 'confirm',
        title,
        message,
        accent: accent || C.blue,
        confirmLabel: confirmLabel || 'Confirm',
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setDialog(null);
          resolve(false);
        },
      });
    });
  };

  return { dialog, showAlert, showConfirm, setDialog };
}

interface AdminDialogProps {
  state: DialogState;
}

export function AdminDialog({ state }: AdminDialogProps) {
  const accent = state.accent || C.blue;
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; the Cancel/Confirm buttons provide the keyboard path
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(4px)' }}
      onClick={state.onCancel}
    >
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- propagation guard only; real buttons inside handle all interaction */}
      <div
        className="w-full max-w-sm rounded-2xl p-6 space-y-4 shadow-2xl border"
        style={{ background: '#ffffff', borderColor: 'rgba(26, 60, 120, 0.128)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-bold text-[#0b1a33] leading-tight">{state.title}</h3>
        <p className="text-xs leading-relaxed" style={{ color: C.textSoft }}>
          {state.message}
        </p>
        <div className="flex gap-2.5 justify-end pt-2">
          {state.type === 'confirm' && (
            <button
              onClick={state.onCancel}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-[#1a3c78]/[0.08]"
              style={{ border: '1px solid rgba(26, 60, 120, 0.16)', color: C.textSoft }}
            >
              {state.cancelLabel || 'Cancel'}
            </button>
          )}
          <button
            onClick={state.onConfirm}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#0b1a33] transition-all"
            style={{
              background: accent,
              boxShadow: `0 4px 12px ${accent}33`,
            }}
          >
            {state.confirmLabel || 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}
