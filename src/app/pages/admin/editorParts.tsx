/**
 * Shared building blocks for the per-page content editors.
 * Imported by every file under src/app/pages/admin/editors/.
 */
import { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react';
import * as Icons from 'lucide-react';
import {
  AdminCard,
  Field,
  Toggle,
  DangerIconBtn,
  IconBtn,
  C,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
} from './_adminUI';
import { RichText } from './RichText';
import { MediaLibraryPicker } from './AdminMedia';

// Re-export shared pieces so editors can import everything from one place.
export { Field, C } from './_adminUI';
export { RichText } from './RichText';

// ─── Primitive inputs (moved here from AdminPageEditor) ──────────────────────
export function TextInput({
  value,
  onChange,
  placeholder,
  mono = false,
}: {
  value?: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <input
      type="text"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${inputCls} ${mono ? 'font-mono text-xs' : ''}`}
      style={inputStyle}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  mono = false,
}: {
  value?: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  mono?: boolean;
}) {
  return (
    <textarea
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`${inputCls} resize-y ${mono ? 'font-mono text-xs' : ''}`}
      style={{ ...inputStyle, minHeight: `${rows * 28}px` }}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  placeholder,
}: {
  value?: number | string;
  onChange: (v: number) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="number"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      placeholder={placeholder}
      className={inputCls}
      style={inputStyle}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

// ─── Collapsible section ─────────────────────────────────────────────────────
export function Section({
  title,
  subtitle,
  children,
  defaultOpen = true,
  icon,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: React.ElementType;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = icon;
  return (
    <AdminCard noPad>
      <button
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left transition-all hover:bg-[#1a3c78]/[0.04]"
        style={{ borderBottom: open ? `1px solid ${C.border}` : 'none' }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex items-center gap-2.5">
          {Icon && (
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: 'rgba(26,86,192,0.12)',
                border: '1px solid rgba(26,86,192,0.25)',
              }}
            >
              <Icon size={13} style={{ color: C.blue }} />
            </span>
          )}
          <span>
            <span className="block font-semibold text-sm text-[#0b1a33] leading-none">{title}</span>
            {subtitle && (
              <span className="block text-[0.68rem] mt-1" style={{ color: C.textMuted }}>
                {subtitle}
              </span>
            )}
          </span>
        </span>
        {open ? (
          <ChevronDown size={15} style={{ color: C.textMuted }} />
        ) : (
          <ChevronRight size={15} style={{ color: C.textMuted }} />
        )}
      </button>
      {open && <div className="p-5">{children}</div>}
    </AdminCard>
  );
}

// ─── Color input (hex + swatch) ──────────────────────────────────────────────
export function ColorInput({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value || '#2776ea'}
        onChange={(e) => onChange(e.target.value)}
        className="w-9 h-9 rounded-lg flex-shrink-0 cursor-pointer"
        style={{ background: 'transparent', border: `1px solid ${C.border2}`, padding: 2 }}
      />
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="#2776ea"
        className={`${inputCls} font-mono text-xs`}
        style={inputStyle}
        onFocus={inputFocus}
        onBlur={inputBlur}
      />
    </div>
  );
}

// ─── Lucide icon picker (name string + live preview) ─────────────────────────
export function IconPicker({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const name = (value || '').trim();
  const Comp =
    (Icons as unknown as Record<string, React.ElementType>)[toPascal(name)] || Icons.Sparkles;
  const Ic = Comp;
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border2}` }}
      >
        <Ic size={16} style={{ color: C.textSoft }} />
      </span>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Compass, Rocket, Award"
        className={`${inputCls} font-mono text-xs`}
        style={inputStyle}
        onFocus={inputFocus}
        onBlur={inputBlur}
      />
    </div>
  );
}
function toPascal(s: string): string {
  return s
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

// ─── Repeater (object mode + string-list mode) ───────────────────────────────
export type FieldType =
  | 'text'
  | 'richtext'
  | 'textarea'
  | 'number'
  | 'color'
  | 'icon'
  | 'image'
  | 'stringlist'
  | 'toggle';
export interface RepeaterField {
  key: string;
  label: string;
  type?: FieldType;
  placeholder?: string;
  hint?: string;
  fullWidth?: boolean;
}
export interface RepeaterProps {
  items: any[];
  onChange: (items: any[]) => void;
  /** Object mode: define fields per item. Omit for string-list mode. */
  fields?: RepeaterField[];
  /** Heading shown for each item row (object mode). */
  itemNoun?: string;
  /** Factory returning a new item. Object mode: object; string mode: ''. */
  newItem?: () => any;
  stringPlaceholder?: string;
  addLabel?: string;
  max?: number;
}

export function Repeater({
  items,
  onChange,
  fields,
  itemNoun = 'Item',
  newItem,
  stringPlaceholder,
  addLabel,
  max,
}: RepeaterProps) {
  const arr = Array.isArray(items) ? items : [];
  const isStringMode = !fields;

  const update = (i: number, val: any) => onChange(arr.map((it, idx) => (idx === i ? val : it)));
  const remove = (i: number) => onChange(arr.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    const next = arr.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = () => {
    if (max && arr.length >= max) return;
    const make = newItem || (isStringMode ? () => '' : () => ({}));
    onChange([...arr, make()]);
  };

  const addText = addLabel || (isStringMode ? `Add item` : `Add ${itemNoun}`);
  const atMax = max != null && arr.length >= max;

  return (
    <div className="space-y-3">
      {arr.map((item, i) => (
        <div
          key={i}
          className="rounded-xl p-3 space-y-2.5"
          style={{ background: 'rgba(26,60,120,0.048)', border: `1px solid ${C.border}` }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[0.7rem] font-mono" style={{ color: C.textMuted }}>
              {isStringMode ? `Item ${i + 1}` : `${itemNoun} ${i + 1}`}
            </span>
            <div className="flex items-center gap-0.5">
              <IconBtn
                icon={ChevronUp}
                title="Move up"
                onClick={() => move(i, -1)}
                accent={C.textMuted}
              />
              <IconBtn
                icon={ChevronDown}
                title="Move down"
                onClick={() => move(i, 1)}
                accent={C.textMuted}
              />
              <DangerIconBtn icon={Trash2} onClick={() => remove(i)} />
            </div>
          </div>

          {isStringMode ? (
            <TextInput
              value={item}
              onChange={(v) => update(i, v)}
              placeholder={stringPlaceholder}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {fields!.map((f) => {
                const fieldVal = item?.[f.key];
                const wrap = f.fullWidth ? 'md:col-span-2' : '';
                return (
                  <div key={f.key} className={wrap}>
                    <Field label={f.label} hint={f.hint}>
                      {renderField(f, fieldVal, (v) => update(i, { ...item, [f.key]: v }))}
                    </Field>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}

      <button
        onClick={add}
        disabled={atMax}
        className="flex items-center gap-2 text-xs font-medium transition-all hover:text-[#0b1a33] px-3 py-2 rounded-lg disabled:opacity-40"
        style={{
          background: 'rgba(26,60,120,0.064)',
          border: `1px solid ${C.border}`,
          color: C.textMuted,
        }}
      >
        <Plus size={12} /> {addText}
      </button>
    </div>
  );
}

function renderField(f: RepeaterField, value: any, onChange: (v: any) => void) {
  switch (f.type) {
    case 'richtext':
      return <RichText value={value || ''} onChange={onChange} placeholder={f.placeholder} />;
    case 'textarea':
      return <TextArea value={value} onChange={onChange} placeholder={f.placeholder} rows={3} />;
    case 'number':
      return <NumberInput value={value} onChange={onChange} placeholder={f.placeholder} />;
    case 'color':
      return <ColorInput value={value} onChange={onChange} />;
    case 'icon':
      return <IconPicker value={value} onChange={onChange} />;
    case 'image':
      return <RepeaterImageInput value={value} onChange={onChange} />;
    case 'toggle':
      return (
        <Toggle
          checked={value !== false}
          onChange={onChange}
          label={value !== false ? 'Shown' : 'Hidden'}
        />
      );
    case 'stringlist':
      return (
        <Repeater
          items={Array.isArray(value) ? value : []}
          onChange={onChange}
          stringPlaceholder={f.placeholder}
          addLabel="Add item"
        />
      );
    case 'text':
    default:
      return <TextInput value={value} onChange={onChange} placeholder={f.placeholder} />;
  }
}

// ─── Image input with media-library picker (for repeater rows) ────────────────
const IMG_ORIGIN = window.location.origin;
const imgPreview = (v?: string) => (v ? (v.startsWith('/') ? `${IMG_ORIGIN}${v}` : v) : '');

export function RepeaterImageInput({
  value,
  onChange,
}: {
  value?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const url = imgPreview(value);
  return (
    <>
      <div className="flex items-center gap-2">
        <div
          className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden"
          style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border2}` }}
        >
          {url ? (
            <img
              src={url}
              alt=""
              className="w-full h-full object-contain"
              onError={(e) => ((e.target as HTMLImageElement).style.opacity = '0')}
            />
          ) : (
            <ImageIcon size={14} style={{ color: C.textMuted }} />
          )}
        </div>
        <input
          type="text"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/… or https://…"
          className={`${inputCls} font-mono text-xs`}
          style={inputStyle}
          onFocus={inputFocus}
          onBlur={inputBlur}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={{
            background: 'rgba(26,86,192,0.15)',
            border: '1px solid rgba(26,86,192,0.3)',
            color: C.blue,
          }}
        >
          <Upload size={11} /> Pick
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14]"
            style={{ color: C.textMuted }}
            title="Clear"
          >
            <X size={12} />
          </button>
        )}
      </div>
      {open && (
        <MediaLibraryPicker
          onClose={() => setOpen(false)}
          onSelect={(_url: string, item: any) => {
            onChange(item?.url || _url);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

// ─── String-list repeater (convenience) ──────────────────────────────────────
export function StringListRepeater({
  items,
  onChange,
  placeholder,
  addLabel,
}: {
  items: any[];
  onChange: (v: any[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  return (
    <Repeater
      items={items}
      onChange={onChange}
      stringPlaceholder={placeholder}
      addLabel={addLabel}
    />
  );
}

// ─── Link button editor (label + url) ────────────────────────────────────────
export function LinkButtonEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  return (
    <Repeater
      items={items}
      onChange={onChange}
      itemNoun="Button"
      newItem={() => ({ label: '', url: '' })}
      fields={[
        { key: 'label', label: 'Label', placeholder: 'Get Started' },
        { key: 'url', label: 'URL', placeholder: '/contact' },
      ]}
    />
  );
}

// ─── Hero fields (reusable: label + title lines + subtitle + accent) ─────────
export function HeroFields({
  hero,
  onChange,
  withAccent = false,
  linesLabel = 'Title Lines',
}: {
  hero: any;
  onChange: (v: any) => void;
  withAccent?: boolean;
  linesLabel?: string;
}) {
  const set = (k: string, v: any) => onChange({ ...hero, [k]: v });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Label (eyebrow)">
          <TextInput
            value={hero?.label}
            onChange={(v) => set('label', v)}
            placeholder="e.g. About Zaynco"
          />
        </Field>
        {withAccent && (
          <Field label="Accent Color">
            <ColorInput value={hero?.accent} onChange={(v) => set('accent', v)} />
          </Field>
        )}
      </div>
      <Field
        label={linesLabel}
        hint="One line per input. Add a 2nd/3rd line for the gradient highlight."
      >
        <StringListRepeater
          items={hero?.title_lines || hero?.lines || []}
          onChange={(v) => set('title_lines', v)}
          placeholder="Headline line"
          addLabel="Add line"
        />
      </Field>
      <Field label="Subtitle / Description">
        <TextArea value={hero?.subtitle} onChange={(v) => set('subtitle', v)} rows={3} />
      </Field>
    </div>
  );
}

// ─── CTA block fields (label + h2 lines + desc + buttons) ────────────────────
export function CTABlockFields({ cta, onChange }: { cta: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...cta, [k]: v });
  return (
    <div className="space-y-4">
      <Field label="Label (eyebrow)">
        <TextInput
          value={cta?.label}
          onChange={(v) => set('label', v)}
          placeholder="e.g. Ready to Start?"
        />
      </Field>
      <Field label="Headline Lines" hint="One per input. Later lines render gradient.">
        <StringListRepeater
          items={cta?.h2_lines || cta?.h2 ? (cta?.h2_lines || [cta?.h2]).filter(Boolean) : []}
          onChange={(v) => set('h2_lines', v)}
          placeholder="Headline line"
          addLabel="Add line"
        />
      </Field>
      <Field label="Description">
        <TextArea value={cta?.desc || cta?.subheadline} onChange={(v) => set('desc', v)} rows={3} />
      </Field>
      <Field label="Buttons">
        <LinkButtonEditor items={cta?.buttons || []} onChange={(v) => set('buttons', v)} />
      </Field>
    </div>
  );
}

// ─── Stat list editor (end number + suffix + label) ──────────────────────────
export function StatListEditor({
  stats,
  onChange,
}: {
  stats: any[];
  onChange: (v: any[]) => void;
}) {
  return (
    <Repeater
      items={stats}
      onChange={onChange}
      itemNoun="Stat"
      newItem={() => ({ end: 0, suffix: '', label: '' })}
      fields={[
        { key: 'end', label: 'Value (number)', type: 'number', placeholder: '120' },
        { key: 'suffix', label: 'Suffix', placeholder: '+ / %+ / /7' },
        { key: 'label', label: 'Label', placeholder: 'Projects Delivered', fullWidth: true },
      ]}
    />
  );
}
