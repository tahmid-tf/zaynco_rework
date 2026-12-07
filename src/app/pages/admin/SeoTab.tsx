/**
 * SeoTab — Reusable SEO panel for all admin editors.
 * Renders all 10 SEO fields + live Google/OG preview cards.
 */
import { Globe, Search } from 'lucide-react';
import {
  AdminCard,
  AdminCardHeader,
  Field,
  C,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
} from './_adminUI';
import { TextInput, TextArea } from './editorParts';
import { MediaLibraryPicker } from './AdminMedia';
import { useState } from 'react';

const ROBOTS_OPTIONS = ['index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow'];

interface SeoTabProps {
  data: Record<string, any>;
  onChange: (key: string, value: any) => void;
  slug?: string;
  baseUrl?: string;
}

export function SeoTab({ data, onChange, slug, baseUrl = 'https://zaynco.com' }: SeoTabProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const canonicalPreview = data.canonical_url || (slug ? `${baseUrl}/${slug}` : baseUrl);
  const titleLen = (data.seo_title || '').length;
  const descLen = (data.seo_desc || '').length;

  return (
    <div className="space-y-4">
      {/* ── Search Engine Basics ─────────────────────────────── */}
      <AdminCard noPad>
        <AdminCardHeader icon={Search} title="Search Engine Metadata" accent={C.green} />
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="SEO Meta Title"
              hint={`${titleLen}/60 chars${titleLen > 60 ? ' ⚠ too long' : titleLen < 30 ? ' · too short' : ' ✓'}`}
            >
              <TextInput
                value={data.seo_title || ''}
                onChange={(v) => onChange('seo_title', v)}
                placeholder="Page title for Google results…"
              />
            </Field>

            <Field label="Focus Keyword / Internal Note" hint="e.g. 'web development Bangladesh'">
              <TextInput
                value={data.focus_keyword || ''}
                onChange={(v) => onChange('focus_keyword', v)}
                placeholder="Target keyword or internal note…"
              />
            </Field>
          </div>

          <Field
            label="Meta Description"
            hint={`${descLen}/160 chars${descLen > 160 ? ' ⚠ too long' : descLen < 100 ? ' · aim for 100+' : ' ✓'}`}
          >
            <TextArea
              value={data.seo_desc || ''}
              onChange={(v) => onChange('seo_desc', v)}
              placeholder="Compelling description shown in Google search results…"
              rows={3}
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="URL Slug" hint="Clean, hyphenated path segment">
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono"
                  style={{ color: C.textMuted }}
                >
                  /
                </span>
                <input
                  type="text"
                  value={data.slug || ''}
                  onChange={(e) => onChange('slug', e.target.value)}
                  className={`${inputCls} pl-7 font-mono`}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="page-url-slug"
                />
              </div>
            </Field>

            <Field label="Canonical URL" hint="Overrides auto-generated canonical">
              <TextInput
                value={data.canonical_url || ''}
                onChange={(v) => onChange('canonical_url', v)}
                placeholder={`${baseUrl}/${data.slug || 'page'}`}
              />
            </Field>
          </div>

          <Field label="Robots Meta">
            <select
              value={data.robots || 'index, follow'}
              onChange={(e) => onChange('robots', e.target.value)}
              className={inputCls}
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
            >
              {ROBOTS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </Field>

          {/* Google Preview */}
          {(data.seo_title || data.seo_desc) && (
            <div
              className="p-4 rounded-xl"
              style={{ background: '#fff', border: `1px solid #e2e8f0` }}
            >
              <p
                className="text-[0.6rem] uppercase tracking-widest mb-2 font-semibold"
                style={{ color: '#94a3b8' }}
              >
                Google Search Preview
              </p>
              <div className="text-xs" style={{ color: '#80868b' }}>
                {canonicalPreview}
              </div>
              <div
                className="text-base mt-0.5 truncate"
                style={{ color: '#1a0dab', fontFamily: 'arial, sans-serif' }}
              >
                {data.seo_title || data.title || 'Page Title'}
              </div>
              <div
                className="text-sm mt-0.5 leading-relaxed line-clamp-2"
                style={{ color: '#4d5156', fontFamily: 'arial, sans-serif' }}
              >
                {data.seo_desc || '—'}
              </div>
            </div>
          )}
        </div>
      </AdminCard>

      {/* ── Open Graph / Social ───────────────────────────────── */}
      <AdminCard noPad>
        <AdminCardHeader
          icon={Globe}
          title="Open Graph (Facebook, LinkedIn, WhatsApp)"
          accent={C.blue}
        />
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="OG Title" hint="Defaults to SEO Meta Title if blank">
              <TextInput
                value={data.og_title || ''}
                onChange={(v) => onChange('og_title', v)}
                placeholder={data.seo_title || 'Social share title…'}
              />
            </Field>
            <Field label="OG Image ALT Text" hint="Accessible description of OG image">
              <TextInput
                value={data.og_image_alt || ''}
                onChange={(v) => onChange('og_image_alt', v)}
                placeholder="Brief image description for screen readers…"
              />
            </Field>
          </div>

          <Field label="OG Description" hint="Defaults to Meta Description if blank">
            <TextArea
              value={data.og_desc || ''}
              onChange={(v) => onChange('og_desc', v)}
              placeholder={data.seo_desc || 'Social share description…'}
              rows={2}
            />
          </Field>

          <Field label="Open Graph Image" hint="Recommended: 1200×630px PNG/JPG">
            <div className="space-y-2">
              {data.og_image && (
                <div
                  className="relative w-full max-w-xs rounded-lg overflow-hidden border"
                  style={{ borderColor: C.border }}
                >
                  <img
                    src={
                      data.og_image.startsWith('/')
                        ? `${window.location.origin}${data.og_image}`
                        : data.og_image
                    }
                    alt={data.og_image_alt || 'OG preview'}
                    className="w-full object-cover"
                    style={{ aspectRatio: '1200/630', objectFit: 'cover' }}
                  />
                  <button
                    onClick={() => onChange('og_image', '')}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[#0b1a33] text-xs"
                    style={{ background: 'rgba(0,0,0,0.6)' }}
                  >
                    ✕
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{
                    background: `${C.blue}22`,
                    color: C.blue,
                    border: `1px solid ${C.blue}44`,
                  }}
                >
                  Pick from Library
                </button>
                <TextInput
                  value={data.og_image || ''}
                  onChange={(v) => onChange('og_image', v)}
                  placeholder="Or paste URL…"
                />
              </div>
            </div>
          </Field>

          {/* OG Preview Card */}
          {(data.og_title || data.seo_title) && (
            <div
              className="rounded-xl overflow-hidden border"
              style={{ borderColor: C.border, maxWidth: 360 }}
            >
              {data.og_image && (
                <div className="w-full" style={{ aspectRatio: '1200/630', background: '#f5f8fc' }}>
                  <img
                    src={
                      data.og_image.startsWith('/')
                        ? `${window.location.origin}${data.og_image}`
                        : data.og_image
                    }
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-3" style={{ background: '#f5f5f5' }}>
                <p
                  className="text-[0.6rem] uppercase tracking-widest mb-1"
                  style={{ color: '#65676b' }}
                >
                  zaynco.com
                </p>
                <p className="text-sm font-bold leading-snug" style={{ color: '#050505' }}>
                  {data.og_title || data.seo_title || data.title}
                </p>
                <p className="text-xs mt-0.5 line-clamp-2" style={{ color: '#65676b' }}>
                  {data.og_desc || data.seo_desc || ''}
                </p>
              </div>
            </div>
          )}
        </div>
      </AdminCard>

      {/* Media Library Picker Modal */}
      {pickerOpen && (
        <MediaLibraryPicker
          onSelect={(url) => {
            onChange('og_image', url);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
