import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Copy,
  Check,
  FileImage,
  File,
  X,
  Info,
  ExternalLink,
  RefreshCw,
  Search,
  AlertCircle,
  Crop,
  RotateCw,
  RotateCcw,
  Lock,
  Unlock,
  Maximize2,
  Sliders,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  PrimaryBtn,
  DangerIconBtn,
  C,
  authHeader,
  jsonHeader,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
} from './_adminUI';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatSize(bytes: number) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ts: string | null | undefined) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getPublicUrl(item: any): string {
  // If url is a relative path (/uploads/…), prepend the API origin
  if (item.url?.startsWith('/')) return `${window.location.origin}${item.url}`;
  return item.url || '';
}

// ── Detail Panel ──────────────────────────────────────────────────────────────

interface DetailPanelProps {
  item: any;
  onClose: () => void;
  onSaved: (updated: any) => void;
  onDelete: (id: string) => void;
  onOpenCrop: (item: any) => void;
  showAlert: (title: string, message: string, accent?: string) => Promise<void>;
  showConfirm: (
    title: string,
    message: string,
    accent?: string,
    confirmLabel?: string,
  ) => Promise<boolean>;
}

function DetailPanel({
  item,
  onClose,
  onSaved,
  onDelete,
  onOpenCrop,
  showAlert,
  showConfirm,
}: DetailPanelProps) {
  const [form, setForm] = useState({
    title: item.title || '',
    alt_text: item.alt_text || '',
    caption: item.caption || '',
    seo_slug: item.seo_slug || '',
  });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveOk, setSaveOk] = useState(false);

  const publicUrl = getPublicUrl(item);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/bossman/media/${item.id}`, {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify(form),
      });
      if (res.ok) {
        onSaved({ ...item, ...form });
        setSaveOk(true);
        setTimeout(() => setSaveOk(false), 2500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isImage = item.file_type?.startsWith('image/');

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      {/* Backdrop */}
      <div className="flex-1 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path */}
      <div
        className="w-full max-w-[420px] h-full overflow-y-auto flex flex-col"
        style={{ background: '#ffffff', borderLeft: `1px solid ${C.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${C.border}` }}
        >
          <div className="flex items-center gap-2">
            <Info size={15} style={{ color: C.blue }} />
            <span className="font-semibold text-[#0b1a33] text-sm">Media Details</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14] transition-all"
            style={{ color: C.textMuted }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Image preview */}
        <div className="px-6 py-4">
          <div
            className="rounded-2xl overflow-hidden aspect-video flex items-center justify-center"
            style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
          >
            {isImage ? (
              <img
                src={publicUrl}
                alt={form.alt_text || item.file_name}
                className="w-full h-full object-cover"
              />
            ) : item.file_type?.startsWith('video/') ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption -- admin-only raw file preview, no caption source exists for arbitrary uploads
              <video src={publicUrl} controls className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-center px-4">
                <File size={32} style={{ color: C.textMuted }} />
                <span className="text-xs" style={{ color: C.textMuted }}>
                  {item.file_name}
                </span>
              </div>
            )}
          </div>

          {/* Crop & Resize Trigger Button */}
          {isImage && item.file_type !== 'image/svg+xml' && (
            <button
              onClick={() => onOpenCrop(item)}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all mt-3 hover:brightness-125 cursor-pointer"
              style={{
                background: 'rgba(26,86,192,0.15)',
                border: '1px solid rgba(26,86,192,0.35)',
                color: '#1a56c0',
              }}
            >
              <Crop size={14} />
              Crop & Resize Image
            </button>
          )}
        </div>

        {/* SEO fields */}
        <div className="px-6 space-y-4 flex-1">
          {/* NAME (read-only slug info) */}
          <div>
            <div
              className="block text-[0.68rem] font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: C.textMuted }}
            >
              Name (filename on disk)
            </div>
            <div
              className="px-3.5 py-2.5 rounded-xl text-xs font-mono truncate"
              style={{
                background: 'rgba(26,60,120,0.064)',
                border: `1px solid ${C.border}`,
                color: C.textSoft,
              }}
            >
              {item.seo_slug || item.file_name}
            </div>
          </div>

          {/* SEO Slug editable */}
          <div>
            <label
              htmlFor="media-seo-slug"
              className="block text-[0.68rem] font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: C.textMuted }}
            >
              SEO Slug (used in URL)
            </label>
            <input
              id="media-seo-slug"
              type="text"
              value={form.seo_slug}
              onChange={(e) =>
                set('seo_slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
              }
              className={`${inputCls} text-sm font-mono`}
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
              placeholder="my-image-seo-slug"
            />
          </div>

          {/* TITLE (SEO) */}
          <div>
            <label
              htmlFor="media-title"
              className="block text-[0.68rem] font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: C.textMuted }}
            >
              Title (SEO)
            </label>
            <input
              id="media-title"
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              className={`${inputCls} text-sm`}
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
              placeholder="Descriptive image title for search engines"
            />
          </div>

          {/* ALT TEXT (SEO) */}
          <div>
            <label
              htmlFor="media-alt-text"
              className="block text-[0.68rem] font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: C.textMuted }}
            >
              Alt Text (SEO)
            </label>
            <input
              id="media-alt-text"
              type="text"
              value={form.alt_text}
              onChange={(e) => set('alt_text', e.target.value)}
              className={`${inputCls} text-sm`}
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
              placeholder="Describe this image for screen readers and Google"
            />
          </div>

          {/* CAPTION */}
          <div>
            <label
              htmlFor="media-caption"
              className="block text-[0.68rem] font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: C.textMuted }}
            >
              Caption
            </label>
            <textarea
              id="media-caption"
              value={form.caption}
              onChange={(e) => set('caption', e.target.value)}
              rows={3}
              className={`${inputCls} text-sm resize-y`}
              style={{ ...inputStyle, minHeight: 80 }}
              onFocus={inputFocus}
              onBlur={inputBlur}
              placeholder="Image caption or description"
            />
          </div>

          {/* Meta info */}
          <div className="py-3 space-y-2.5" style={{ borderTop: `1px solid ${C.border}` }}>
            {[
              { label: 'Type', value: item.file_type },
              { label: 'Size', value: formatSize(item.size_bytes) },
              ...(item.width && item.height
                ? [{ label: 'Dimensions', value: `${item.width} × ${item.height}` }]
                : []),
              { label: 'Uploaded', value: formatDate(item.uploaded_at) },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs" style={{ color: C.textMuted }}>
                  {label}
                </span>
                <span className="text-xs font-semibold" style={{ color: C.textSoft }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* URL copy row */}
          <div className="flex items-center gap-2" style={{ paddingBottom: 8 }}>
            <div
              className="flex-1 px-3 py-2 rounded-xl text-xs font-mono truncate"
              style={{
                background: 'rgba(26,60,120,0.064)',
                border: `1px solid ${C.border}`,
                color: C.textMuted,
              }}
              title={publicUrl}
            >
              {publicUrl}
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl text-xs font-semibold transition-all"
              style={
                copied
                  ? {
                      background: 'rgba(16,185,129,0.2)',
                      border: `1px solid ${C.green}`,
                      color: C.green,
                    }
                  : {
                      background: 'rgba(26,86,192,0.15)',
                      border: `1px solid rgba(26,86,192,0.3)`,
                      color: C.blue,
                    }
              }
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 flex items-center justify-center rounded-xl transition-all hover:bg-[#1a3c78]/[0.14]"
              style={{ border: `1px solid ${C.border}`, color: C.textMuted }}
            >
              <ExternalLink size={13} />
            </a>
          </div>

          {/* Format Conversion */}
          {isImage && item.file_type !== 'image/svg+xml' && item.file_type !== 'image/gif' && (
            <div
              className="space-y-2 p-4 rounded-xl border mt-2"
              style={{ borderColor: C.border, background: 'rgba(26,60,120,0.032)' }}
            >
              <div
                id="convert-format-label"
                className="block text-[0.68rem] font-semibold uppercase tracking-widest"
                style={{ color: C.textSoft }}
              >
                Convert File Format
              </div>
              <p className="text-[0.65rem] leading-relaxed" style={{ color: C.textMuted }}>
                Convert this image to WebP, JPEG, or PNG. This replaces the file on disk.
              </p>
              <div role="group" aria-labelledby="convert-format-label" className="flex gap-2 mt-2">
                {['webp', 'jpeg', 'png'].map((fmt) => {
                  const isCurrent = item.file_type === `image/${fmt}`;
                  return (
                    <button
                      key={fmt}
                      disabled={isCurrent}
                      onClick={async () => {
                        const confirmed = await showConfirm(
                          'Convert Format',
                          `Are you sure you want to convert this image to ${fmt.toUpperCase()}? This will replace the file on disk and update all URL references in the database.`,
                          C.blue,
                          'Convert',
                        );
                        if (!confirmed) return;
                        try {
                          const res = await fetch(`/api/bossman/media/convert/${item.id}`, {
                            method: 'POST',
                            headers: jsonHeader(),
                            body: JSON.stringify({ targetFormat: fmt }),
                          });
                          if (res.ok) {
                            const data = (await res.json()) as any;
                            await showAlert(
                              'Conversion Successful',
                              `The image has been converted to ${fmt.toUpperCase()} successfully.`,
                              C.green,
                            );
                            onSaved(data.record);
                            onClose();
                          } else {
                            await showAlert(
                              'Conversion Failed',
                              'Failed to convert the image. Please try again.',
                              '#be123c',
                            );
                          }
                        } catch (err) {
                          console.error(err);
                          await showAlert(
                            'Conversion Error',
                            'An error occurred during conversion.',
                            '#be123c',
                          );
                        }
                      }}
                      className="flex-1 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all disabled:opacity-40"
                      style={
                        isCurrent
                          ? {
                              background: 'rgba(26,60,120,0.096)',
                              color: C.textMuted,
                              border: '1px solid transparent',
                            }
                          : {
                              background: 'rgba(26,86,192,0.12)',
                              border: `1px solid rgba(26,86,192,0.25)`,
                              color: C.blue,
                            }
                      }
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div
          className="px-6 py-4 flex flex-col gap-2.5"
          style={{ borderTop: `1px solid ${C.border}` }}
        >
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 rounded-xl font-semibold text-sm text-[#0b1a33] transition-all"
            style={{
              background: saveOk
                ? 'rgba(16,185,129,0.8)'
                : 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
              boxShadow: '0 8px 24px rgba(26,86,192,0.3)',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Saving…' : saveOk ? '✓ Saved!' : 'Save Media Details'}
          </button>
          <button
            onClick={async () => {
              const confirmed = await showConfirm(
                'Delete Media',
                `Are you sure you want to permanently delete "${item.file_name}"? This action cannot be undone.`,
                '#be123c',
                'Delete',
              );
              if (confirmed) {
                onDelete(item.id);
                onClose();
              }
            }}
            className="w-full py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-red-500/10"
            style={{ border: `1px solid rgba(244,63,94,0.3)`, color: '#be123c' }}
          >
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Crop & Resize Modal ────────────────────────────────────────────────────────

interface CropResizeModalProps {
  item: any;
  onClose: () => void;
  onSaved: (updatedRecord: any) => void;
  showAlert: (title: string, message: string, accent?: string) => Promise<void>;
}

function CropResizeModal({ item, onClose, onSaved, showAlert }: CropResizeModalProps) {
  const publicUrl = getPublicUrl(item);
  const [imgNaturalWidth, setImgNaturalWidth] = useState(item.width || 0);
  const [imgNaturalHeight, setImgNaturalHeight] = useState(item.height || 0);

  // Crop coords in actual image pixels
  const [cropLeft, setCropLeft] = useState(0);
  const [cropTop, setCropTop] = useState(0);
  const [cropWidth, setCropWidth] = useState(item.width || 800);
  const [cropHeight, setCropHeight] = useState(item.height || 600);

  // Target output dimensions
  const [targetWidth, setTargetWidth] = useState(item.width || 800);
  const [targetHeight, setTargetHeight] = useState(item.height || 600);
  const [lockAspect, setLockAspect] = useState(true);

  // Rotation in degrees
  const [rotate, setRotate] = useState(0);

  // Preset aspect ratio
  const [aspectPreset, setAspectPreset] = useState<
    'free' | '1:1' | '16:9' | '4:3' | '3:4' | '9:16'
  >('free');

  const [savingMode, setSavingMode] = useState<'copy' | 'overwrite' | null>(null);

  // Calculate image natural dimensions when image loads
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const nw = img.naturalWidth || 800;
    const nh = img.naturalHeight || 600;
    setImgNaturalWidth(nw);
    setImgNaturalHeight(nh);
    if (!cropWidth || cropWidth > nw) {
      setCropLeft(0);
      setCropTop(0);
      setCropWidth(nw);
      setCropHeight(nh);
      setTargetWidth(nw);
      setTargetHeight(nh);
    }
  };

  // Apply Aspect Ratio Preset
  const applyAspectPreset = (preset: 'free' | '1:1' | '16:9' | '4:3' | '3:4' | '9:16') => {
    setAspectPreset(preset);
    if (preset === 'free') return;

    let ratio = 1;
    if (preset === '1:1') ratio = 1;
    if (preset === '16:9') ratio = 16 / 9;
    if (preset === '4:3') ratio = 4 / 3;
    if (preset === '3:4') ratio = 3 / 4;
    if (preset === '9:16') ratio = 9 / 16;

    const maxW = imgNaturalWidth || 800;
    const maxH = imgNaturalHeight || 600;

    let newW = maxW;
    let newH = Math.round(newW / ratio);

    if (newH > maxH) {
      newH = maxH;
      newW = Math.round(newH * ratio);
    }

    const newLeft = Math.max(0, Math.round((maxW - newW) / 2));
    const newTop = Math.max(0, Math.round((maxH - newH) / 2));

    setCropLeft(newLeft);
    setCropTop(newTop);
    setCropWidth(newW);
    setCropHeight(newH);
    setTargetWidth(newW);
    setTargetHeight(newH);
  };

  // Apply Dimension Preset
  const applyDimensionPreset = (w: number, h: number) => {
    setTargetWidth(w);
    setTargetHeight(h);
    if (!cropWidth) {
      setCropWidth(w);
      setCropHeight(h);
    }
  };

  const handleTargetWidthChange = (val: number) => {
    setTargetWidth(val);
    if (lockAspect && cropWidth && cropHeight) {
      const ratio = cropHeight / cropWidth;
      setTargetHeight(Math.round(val * ratio));
    }
  };

  const handleTargetHeightChange = (val: number) => {
    setTargetHeight(val);
    if (lockAspect && cropWidth && cropHeight) {
      const ratio = cropWidth / cropHeight;
      setTargetWidth(Math.round(val * ratio));
    }
  };

  const handleSave = async (mode: 'copy' | 'overwrite') => {
    setSavingMode(mode);
    try {
      const payload = {
        crop: {
          left: cropLeft,
          top: cropTop,
          width: cropWidth,
          height: cropHeight,
        },
        resize: {
          width: targetWidth,
          height: targetHeight,
        },
        rotate: rotate,
        mode: mode,
      };

      const res = await fetch(`/api/bossman/media/${item.id}/crop-resize`, {
        method: 'POST',
        headers: jsonHeader(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onSaved(data.record);
        await showAlert(
          'Image Updated',
          mode === 'overwrite'
            ? 'The image has been successfully cropped, resized, and saved.'
            : 'A new cropped copy has been added to your media library.',
          C.green,
        );
        onClose();
      } else {
        await showAlert('Processing Error', data.error || 'Failed to crop/resize image', '#be123c');
      }
    } catch (err: any) {
      console.error(err);
      await showAlert('Error', 'An unexpected error occurred while saving image.', '#be123c');
    } finally {
      setSavingMode(null);
    }
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path */}
      <div
        className="w-full max-w-4xl max-h-[92vh] rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        style={{ background: '#ffffff', border: `1px solid ${C.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${C.border}` }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1a56c0]/15 text-[#1a56c0]">
              <Crop size={16} />
            </div>
            <div>
              <h3 className="font-bold text-[#0b1a33] text-base">Image Resizer & Cropper</h3>
              <p className="text-xs" style={{ color: C.textMuted }}>
                Adjust crop boundaries, output dimensions, and rotation.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#1a3c78]/[0.14] transition-all text-[#0b1a33]/70 hover:text-[#0b1a33]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left / Center Preview */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center gap-4">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden flex items-center justify-center bg-black/40 border border-[#1a3c78]/[0.14] p-2">
              <img
                src={publicUrl}
                alt="Source preview"
                onLoad={handleImageLoad}
                className="max-w-full max-h-[340px] object-contain transition-transform duration-300"
                style={{ transform: `rotate(${rotate}deg)` }}
              />
            </div>

            {/* Quick Rotate & Reset Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2 bg-[#1a3c78]/[0.08] px-4 py-2 rounded-xl border border-[#1a3c78]/[0.14] text-xs">
              <button
                onClick={() => setRotate((r) => (r - 90 + 360) % 360)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14] text-[#0b1a33] transition-all cursor-pointer"
              >
                <RotateCcw size={13} /> Rotate -90°
              </button>
              <button
                onClick={() => setRotate((r) => (r + 90) % 360)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14] text-[#0b1a33] transition-all cursor-pointer"
              >
                <RotateCw size={13} /> Rotate +90°
              </button>
              <div className="h-4 w-[1px] bg-[#1a3c78]/[0.14] mx-1" />
              <button
                onClick={() => {
                  setRotate(0);
                  setCropLeft(0);
                  setCropTop(0);
                  setCropWidth(imgNaturalWidth);
                  setCropHeight(imgNaturalHeight);
                  setTargetWidth(imgNaturalWidth);
                  setTargetHeight(imgNaturalHeight);
                  setAspectPreset('free');
                }}
                className="text-[#0b1a33]/60 hover:text-[#0b1a33] px-2 py-1 transition-all cursor-pointer"
              >
                Reset All
              </button>
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Aspect Ratio Presets */}
              <div>
                <div
                  id="aspect-ratio-presets-label"
                  className="block text-[0.68rem] font-bold uppercase tracking-widest text-[#0b1a33]/60 mb-2"
                >
                  Aspect Ratio Presets
                </div>
                <div
                  role="group"
                  aria-labelledby="aspect-ratio-presets-label"
                  className="grid grid-cols-3 gap-1.5"
                >
                  {[
                    { id: 'free', label: 'Free' },
                    { id: '1:1', label: '1:1 Square' },
                    { id: '16:9', label: '16:9 Landscape' },
                    { id: '4:3', label: '4:3 Standard' },
                    { id: '3:4', label: '3:4 Portrait' },
                    { id: '9:16', label: '9:16 Story' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => applyAspectPreset(p.id as any)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        aspectPreset === p.id
                          ? 'bg-[#1a56c0] text-[#0b1a33] border border-[#1a3c78]/[0.26] shadow-md'
                          : 'bg-[#1a3c78]/[0.08] text-[#0b1a33]/70 border border-[#1a3c78]/[0.14] hover:bg-[#1a3c78]/[0.14]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Crop Boundary Controls (Px) */}
              <div className="p-3 rounded-xl bg-[#1a3c78]/[0.08] border border-[#1a3c78]/[0.14] space-y-2">
                <div
                  id="crop-region-label"
                  className="block text-[0.68rem] font-bold uppercase tracking-widest text-[#1a56c0]"
                >
                  Crop Region (Pixels)
                </div>
                <div
                  role="group"
                  aria-labelledby="crop-region-label"
                  className="grid grid-cols-2 gap-2 text-xs"
                >
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">X (Left)</span>
                    <input
                      type="number"
                      value={cropLeft}
                      onChange={(e) => setCropLeft(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#1a56c0] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">Y (Top)</span>
                    <input
                      type="number"
                      value={cropTop}
                      onChange={(e) => setCropTop(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#1a56c0] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">Width (W)</span>
                    <input
                      type="number"
                      value={cropWidth}
                      onChange={(e) => setCropWidth(Math.max(10, parseInt(e.target.value) || 10))}
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#1a56c0] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">Height (H)</span>
                    <input
                      type="number"
                      value={cropHeight}
                      onChange={(e) => setCropHeight(Math.max(10, parseInt(e.target.value) || 10))}
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#1a56c0] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Target Resize Dimensions */}
              <div className="p-3 rounded-xl bg-[#1a3c78]/[0.08] border border-[#1a3c78]/[0.14] space-y-2">
                <div className="flex items-center justify-between">
                  <div
                    id="output-dimensions-label"
                    className="block text-[0.68rem] font-bold uppercase tracking-widest text-[#2376ed]"
                  >
                    Output Dimensions (Resize)
                  </div>
                  <button
                    onClick={() => setLockAspect(!lockAspect)}
                    className="flex items-center gap-1 text-[0.65rem] px-2 py-0.5 rounded bg-[#1a3c78]/[0.14] text-[#0b1a33]/80 hover:text-[#0b1a33] cursor-pointer"
                  >
                    {lockAspect ? <Lock size={10} /> : <Unlock size={10} />}
                    {lockAspect ? 'Locked' : 'Unlocked'}
                  </button>
                </div>
                <div
                  role="group"
                  aria-labelledby="output-dimensions-label"
                  className="grid grid-cols-2 gap-2 text-xs"
                >
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">Target Width</span>
                    <input
                      type="number"
                      value={targetWidth}
                      onChange={(e) =>
                        handleTargetWidthChange(Math.max(10, parseInt(e.target.value) || 10))
                      }
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#2376ed] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[#0b1a33]/50 block text-[0.65rem]">Target Height</span>
                    <input
                      type="number"
                      value={targetHeight}
                      onChange={(e) =>
                        handleTargetHeightChange(Math.max(10, parseInt(e.target.value) || 10))
                      }
                      className="w-full bg-black/40 border border-[#1a3c78]/[0.2] rounded-lg px-2.5 py-1.5 text-[#0b1a33] font-mono text-xs focus:border-[#2376ed] outline-none"
                    />
                  </div>
                </div>

                {/* Popular Presets */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {[
                    { label: '1920×1080', w: 1920, h: 1080 },
                    { label: '1200×630', w: 1200, h: 630 },
                    { label: '800×800', w: 800, h: 800 },
                    { label: '800×1000', w: 800, h: 1000 },
                    { label: '400×400', w: 400, h: 400 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => applyDimensionPreset(preset.w, preset.h)}
                      className="text-[0.62rem] px-2 py-0.5 rounded bg-[#1a3c78]/[0.14] hover:bg-[#1a56c0]/30 text-[#0b1a33]/80 hover:text-[#0b1a33] transition-all font-mono cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-[#1a3c78]/[0.14] flex flex-col gap-2">
              <button
                onClick={() => handleSave('copy')}
                disabled={savingMode !== null}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-[#0b1a33] transition-all flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #1a56c0, #2376ed)',
                  opacity: savingMode !== null ? 0.6 : 1,
                }}
              >
                {savingMode === 'copy' ? 'Saving Copy...' : 'Save as New Image Copy'}
              </button>
              <button
                onClick={() => handleSave('overwrite')}
                disabled={savingMode !== null}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-[#0b1a33]/80 hover:text-[#0b1a33] transition-all bg-[#1a3c78]/[0.08] border border-[#1a3c78]/[0.2] hover:bg-[#1a3c78]/[0.14] cursor-pointer"
              >
                {savingMode === 'overwrite' ? 'Overwriting...' : 'Overwrite Original Image'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DialogState {
  type: 'alert' | 'confirm';
  title: string;
  message: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  accent?: string;
}

interface CustomDialogProps {
  type: 'alert' | 'confirm';
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  accent?: string;
}

function CustomDialog({
  type,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  accent = '#1a56c0',
}: CustomDialogProps) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(4px)' }}
      onClick={onCancel}
    >
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path */}
      <div
        className="w-full max-w-sm rounded-2xl p-6 space-y-4 shadow-2xl border"
        style={{ background: '#ffffff', borderColor: 'rgba(26, 60, 120, 0.128)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-bold text-[#0b1a33] leading-tight">{title}</h3>
        <p className="text-xs leading-relaxed" style={{ color: C.textMuted }}>
          {message}
        </p>
        <div className="flex gap-2.5 justify-end pt-2">
          {type === 'confirm' && (
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-[#1a3c78]/[0.08]"
              style={{ border: '1px solid rgba(26, 60, 120, 0.16)', color: C.textSoft }}
            >
              {cancelLabel}
            </button>
          )}
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#0b1a33] transition-all"
            style={{
              background: accent,
              boxShadow: `0 4px 12px ${accent}33`,
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Media Manager ────────────────────────────────────────────────────────

export function AdminMedia() {
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [cropItem, setCropItem] = useState<any>(null);
  const [searchQ, setSearchQ] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'doc'>('all');
  const [bulkOptimizing, setBulkOptimizing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSyncDisk = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/bossman/media/sync', {
        method: 'POST',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as any;
      if (res.ok) {
        await showAlert(
          'Media Disk Sync Complete',
          `Successfully synced ${data.synced ?? 0} new file(s) from disk.\n(${data.skipped ?? 0} existing or skipped file(s), ${data.totalOnDisk ?? 0} total file(s) scanned on disk).`,
          data.synced > 0 ? C.green : C.blue,
        );
        fetchMedia();
      } else {
        await showAlert(
          'Sync Failed',
          data.error || data.message || `Server returned error code ${res.status}`,
          '#be123c',
        );
      }
    } catch (err: any) {
      console.error(err);
      await showAlert('Sync Error', err.message || 'An error occurred while syncing.', '#be123c');
    } finally {
      setSyncing(false);
    }
  };

  const showAlert = (title: string, message: string, accent?: string) => {
    return new Promise<void>((resolve) => {
      setDialog({
        type: 'alert',
        title,
        message,
        accent: accent || '#2776ea',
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
        accent: accent || '#2776ea',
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

  const nonWebpCount = mediaList.filter(
    (m) =>
      m.file_type?.startsWith('image/') &&
      m.file_type !== 'image/webp' &&
      m.file_type !== 'image/svg+xml' &&
      m.file_type !== 'image/gif',
  ).length;

  const handleBulkOptimize = async () => {
    if (nonWebpCount === 0) {
      await showAlert(
        'Images Already Optimized',
        'All images in your media library are already in WebP format.',
        C.green,
      );
      return;
    }
    const confirmed = await showConfirm(
      'Bulk Optimize Images',
      `Are you sure you want to optimize all ${nonWebpCount} non-WebP images to WebP? This will convert the files on disk and update all URL references in the database.`,
      '#b45309',
      'Optimize All',
    );
    if (!confirmed) return;
    setBulkOptimizing(true);
    try {
      const res = await fetch('/api/bossman/media/bulk-optimize', {
        method: 'POST',
        headers: authHeader(),
      });
      if (res.ok) {
        const data = (await res.json()) as any;
        const msg = data.failedCount
          ? `Successfully optimized ${data.optimizedCount} images to WebP (${data.failedCount} skipped/failed).`
          : `Successfully optimized ${data.optimizedCount} images to WebP!`;
        await showAlert('Bulk Optimization Complete', msg, C.green);
        fetchMedia();
      } else {
        await showAlert('Optimization Notice', 'Bulk optimization encountered errors on disk files.', '#be123c');
      }
    } catch (err) {
      console.error(err);
      await showAlert(
        'Optimization Error',
        'An error occurred during bulk optimization.',
        '#be123c',
      );
    } finally {
      setBulkOptimizing(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/media', { headers: authHeader() });
      if (res.ok) setMediaList(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const uploadFiles = useCallback(async (files: FileList | File[]) => {
    setUploading(true);
    setUploadProgress(0);
    const arr = Array.from(files);
    const newItems: any[] = [];

    const uploadFile = (file: File): Promise<any> => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            setUploadProgress(percent);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              resolve(JSON.parse(xhr.responseText));
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error(`Upload failed status ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => reject(new Error('Network error')));
        xhr.open('POST', '/api/bossman/media');
        xhr.setRequestHeader('Authorization', `Bearer ${localStorage.getItem('bossman_token')}`);
        xhr.send(formData);
      });
    };

    try {
      for (const file of arr) {
        const data = await uploadFile(file);
        newItems.push(data);
      }
      setMediaList((prev) => [...newItems, ...prev]);
      if (newItems.length === 1) setSelected(newItems[0]); // auto-open detail panel
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) uploadFiles(e.dataTransfer.files);
  };

  const handleDelete = (id: string) => {
    fetch(`/api/bossman/media/${id}`, { method: 'DELETE', headers: authHeader() }).catch(
      console.error,
    );
    setMediaList((prev) => prev.filter((m) => m.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const handleSaved = (updated: any) => {
    setMediaList((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    setSelected(updated);
  };

  const filtered = mediaList.filter((m) => {
    const matchesSearch =
      !searchQ ||
      m.file_name?.toLowerCase().includes(searchQ.toLowerCase()) ||
      m.title?.toLowerCase().includes(searchQ.toLowerCase()) ||
      m.alt_text?.toLowerCase().includes(searchQ.toLowerCase()) ||
      m.seo_slug?.toLowerCase().includes(searchQ.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === 'image') return m.file_type?.startsWith('image/');
    if (filterType === 'video') return m.file_type?.startsWith('video/');
    if (filterType === 'doc')
      return !m.file_type?.startsWith('image/') && !m.file_type?.startsWith('video/');
    return true;
  });

  const totalSize = mediaList.reduce((sum, m) => sum + (m.size_bytes || 0), 0);
  const webpCount = mediaList.filter((m) => m.file_type === 'image/webp').length;

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={ImageIcon}
          title="Media Library"
          subtitle={`${mediaList.length} files · ${formatSize(totalSize)} · ${webpCount} WebP`}
          accent="#c2410c"
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={handleSyncDisk}
                disabled={syncing}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-[#1a3c78]/[0.14]"
                style={{ border: `1px solid ${C.border2}`, color: C.textSoft }}
                title="Scan server uploads directory and register any new un-synced files into database"
              >
                <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} style={{ color: C.blue }} />
                <span>{syncing ? 'Syncing…' : 'Sync Disk Files'}</span>
              </button>
              <button
                onClick={fetchMedia}
                className="w-9 h-9 flex items-center justify-center rounded-xl transition-all hover:bg-[#1a3c78]/[0.14]"
                style={{ border: `1px solid ${C.border2}`, color: C.textMuted }}
                title="Refresh media list"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,application/pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) uploadFiles(e.target.files);
                }}
              />
              <PrimaryBtn
                icon={Upload}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? `Uploading ${uploadProgress}%…` : 'Upload Files'}
              </PrimaryBtn>
            </div>
          }
        />

        {/* Info bar */}
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
          style={{
            background: 'rgba(26,86,192,0.07)',
            border: '1px solid rgba(26,86,192,0.15)',
            color: C.textSoft,
          }}
        >
          <AlertCircle size={13} style={{ color: C.blue, flexShrink: 0 }} />
          All uploaded images are automatically converted to{' '}
          <strong className="text-[#0b1a33] mx-1">WebP</strong> with optimized compression and
          SEO-friendly filenames. Click any image to edit its SEO details.
        </div>

        {nonWebpCount > 0 && (
          <div
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs mt-3"
            style={{
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              color: C.textSoft,
            }}
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={13} style={{ color: C.amber, flexShrink: 0 }} />
              <span>
                Found <strong className="text-[#0b1a33]">{nonWebpCount}</strong> unoptimized non-WebP
                image{nonWebpCount > 1 ? 's' : ''} in the library. Optimize them for faster website
                loading speeds.
              </span>
            </div>
            <button
              onClick={handleBulkOptimize}
              disabled={bulkOptimizing}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-[#0b1a33] transition-all whitespace-nowrap"
              style={{
                background: 'linear-gradient(135deg, #b45309, #B45309)',
                boxShadow: '0 4px 12px rgba(245,158,11,0.3)',
                opacity: bulkOptimizing ? 0.7 : 1,
              }}
            >
              {bulkOptimizing ? 'Optimizing…' : 'Bulk Optimize to WebP'}
            </button>
          </div>
        )}

        {/* Drag & drop zone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload media files"
          className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 cursor-pointer ${dragOver ? 'scale-[1.01]' : 'hover:border-orange-400/40'}`}
          style={{
            borderColor: dragOver ? '#c2410c' : 'rgba(26,60,120,0.128)',
            background: dragOver ? 'rgba(249,115,22,0.07)' : 'rgba(26,60,120,0.032)',
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-xs bg-[#1a3c78]/[0.14] rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${uploadProgress}%`,
                    background: 'linear-gradient(90deg, #F97316, #FBBF24)',
                  }}
                />
              </div>
              <p className="text-sm font-medium" style={{ color: '#c2410c' }}>
                Converting & uploading… {uploadProgress}%
              </p>
            </div>
          ) : (
            <>
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{
                  background: 'rgba(249,115,22,0.12)',
                  border: '1px solid rgba(249,115,22,0.25)',
                }}
              >
                <Upload size={19} style={{ color: '#c2410c' }} />
              </div>
              <p className="font-semibold text-[#0b1a33] mb-1 text-sm">Drag & drop files here</p>
              <p className="text-xs" style={{ color: C.textMuted }}>
                or click to browse · JPG, PNG, WebP, AVIF, MP4, MOV, PDF
              </p>
            </>
          )}
        </div>

        {/* Search & Filter */}
        {mediaList.length > 0 && (
          <div className="space-y-3">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: C.textMuted }}
              />
              <input
                type="text"
                placeholder="Search by name, alt text, title…"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className={`w-full ${inputCls} pl-9`}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </div>

            {/* Filter Buttons */}
            <div
              className="flex gap-1.5 p-1 rounded-xl w-fit"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              {[
                { id: 'all', label: 'All Files' },
                { id: 'image', label: 'Images' },
                { id: 'video', label: 'Videos' },
                { id: 'doc', label: 'Docs & PDFs' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFilterType(opt.id as any)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                  style={
                    filterType === opt.id
                      ? {
                          background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                          color: 'white',
                          boxShadow: '0 0 12px rgba(26,86,192,0.2)',
                        }
                      : { color: C.textMuted }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}
              >
                <div
                  className="aspect-square animate-pulse"
                  style={{ background: 'rgba(26,60,120,0.08)' }}
                />
                <div className="p-2.5 space-y-1.5">
                  <div
                    className="h-2.5 w-4/5 rounded animate-pulse"
                    style={{ background: 'rgba(26,60,120,0.096)' }}
                  />
                  <div
                    className="h-2 w-2/5 rounded animate-pulse"
                    style={{ background: 'rgba(26,60,120,0.064)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            {searchQ ? (
              <>
                <Search size={32} className="mx-auto mb-3" style={{ color: C.textMuted }} />
                <p className="text-[#0b1a33] font-medium">No results for "{searchQ}"</p>
                <p className="text-xs mt-1" style={{ color: C.textMuted }}>
                  Try a different search term
                </p>
              </>
            ) : (
              <>
                <FileImage size={36} className="mx-auto mb-3" style={{ color: C.textMuted }} />
                <p className="text-[#0b1a33] font-medium">No files uploaded yet</p>
                <p className="text-xs mt-1" style={{ color: C.textMuted }}>
                  Drag & drop or click "Upload Files" to get started
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {filtered.map((item) => {
              const isImage = item.file_type?.startsWith('image/');
              const publicUrl = getPublicUrl(item);
              const isSelected = selected?.id === item.id;
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={item.title || item.file_name}
                  className="group rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                  style={{
                    background: C.surface,
                    border: `1px solid ${isSelected ? C.blue : C.border}`,
                    boxShadow: isSelected ? `0 0 0 2px rgba(26,86,192,0.3)` : 'none',
                  }}
                  onClick={() => setSelected(isSelected ? null : item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(isSelected ? null : item);
                    }
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    className="aspect-square relative overflow-hidden"
                    style={{ background: 'rgba(26,60,120,0.048)' }}
                  >
                    {/* Format Alert Box / Badge */}
                    <div
                      className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[0.52rem] font-bold uppercase tracking-wider select-none z-10"
                      style={{
                        background: 'rgba(15, 17, 23, 0.85)',
                        backdropFilter: 'blur(4px)',
                        border: '1px solid rgba(26, 60, 120, 0.16)',
                        color:
                          item.file_type === 'image/webp'
                            ? C.green
                            : item.file_type?.startsWith('image/')
                              ? C.amber
                              : C.textSoft,
                      }}
                    >
                      {item.file_type ? item.file_type.split('/')[1] : 'file'}
                    </div>

                    {isImage ? (
                      <img
                        src={publicUrl}
                        alt={item.alt_text || item.file_name}
                        className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : item.file_type?.startsWith('video/') ? (
                      <video
                        src={publicUrl}
                        muted
                        preload="metadata"
                        className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <File size={28} style={{ color: C.textMuted }} />
                      </div>
                    )}

                    {/* Hover overlay */}
                    <div
                      className="absolute inset-0 flex items-end justify-between p-2 opacity-0 group-hover:opacity-100 transition-all duration-200"
                      style={{
                        background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)',
                      }}
                    >
                      {/* WebP badge */}
                      {item.file_type === 'image/webp' && (
                        <span
                          className="text-[0.55rem] font-bold px-1.5 py-0.5 rounded"
                          style={{ background: 'rgba(16,185,129,0.8)', color: 'white' }}
                        >
                          WebP
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(publicUrl);
                        }}
                        className="ml-auto p-1.5 rounded-lg"
                        style={{ background: 'rgba(26,60,120,0.24)', color: 'white' }}
                        title="Copy URL"
                      >
                        <Copy size={11} />
                      </button>
                    </div>

                    {/* Selected indicator */}
                    {isSelected && (
                      <div
                        className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: C.blue, boxShadow: '0 0 8px rgba(26,86,192,0.6)' }}
                      >
                        <Check size={11} color="white" />
                      </div>
                    )}
                  </div>

                  {/* Card footer */}
                  <div className="px-2.5 py-2">
                    <p
                      className="text-[0.7rem] font-medium text-[#0b1a33] truncate leading-tight"
                      title={item.title || item.file_name}
                    >
                      {item.title || item.file_name}
                    </p>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-[0.6rem]" style={{ color: C.textMuted }}>
                        {formatSize(item.size_bytes)}
                      </p>
                      {item.width && item.height && (
                        <p className="text-[0.55rem] font-mono" style={{ color: C.textMuted }}>
                          {item.width}×{item.height}
                        </p>
                      )}
                    </div>
                    {item.alt_text && (
                      <p
                        className="text-[0.58rem] truncate mt-0.5 italic"
                        style={{ color: C.textMuted }}
                        title={item.alt_text}
                      >
                        {item.alt_text}
                      </p>
                    )}

                    {/* Converter actions */}
                    {isImage &&
                      item.file_type !== 'image/svg+xml' &&
                      item.file_type !== 'image/gif' && (
                        <div
                          className="flex items-center gap-1.5 mt-2 pt-1.5 border-t"
                          style={{ borderColor: 'rgba(26,60,120,0.096)' }}
                        >
                          <span className="text-[0.55rem]" style={{ color: C.textMuted }}>
                            To:
                          </span>
                          <div className="flex gap-1 flex-1 justify-end">
                            {['webp', 'jpeg', 'png'].map((fmt) => {
                              const isCurrent = item.file_type === `image/${fmt}`;
                              if (isCurrent) return null;
                              return (
                                <button
                                  key={fmt}
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    const confirmed = await showConfirm(
                                      'Convert Format',
                                      `Convert this image to ${fmt.toUpperCase()}? This replaces the file on disk.`,
                                      C.blue,
                                      'Convert',
                                    );
                                    if (!confirmed) return;
                                    try {
                                      const res = await fetch(
                                        `/api/bossman/media/convert/${item.id}`,
                                        {
                                          method: 'POST',
                                          headers: jsonHeader(),
                                          body: JSON.stringify({ targetFormat: fmt }),
                                        },
                                      );
                                      const data = await res.json();
                                      if (res.ok && data.success) {
                                        handleSaved(data.record);
                                        fetchMedia();
                                      } else {
                                        await showAlert(
                                          'Conversion Failed',
                                          'Failed to convert.',
                                          '#be123c',
                                        );
                                      }
                                    } catch (err) {
                                      console.error(err);
                                      await showAlert(
                                        'Error',
                                        'An error occurred during conversion.',
                                        '#be123c',
                                      );
                                    }
                                  }}
                                  className="text-[0.55rem] font-semibold px-1 py-0.5 rounded transition-all hover:bg-[#1a3c78]/[0.14] hover:text-[#0b1a33]"
                                  style={{ color: C.blue, background: 'rgba(26,86,192,0.08)' }}
                                >
                                  {fmt === 'jpeg' ? 'jpg' : fmt}
                                </button>
                              );
                            })}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setCropItem(item);
                              }}
                              className="text-[0.55rem] font-semibold px-1.5 py-0.5 rounded transition-all hover:bg-[#1a56c0]/30 text-[#1a56c0] flex items-center gap-1 cursor-pointer"
                              style={{
                                background: 'rgba(26,86,192,0.12)',
                                border: '1px solid rgba(26,86,192,0.25)',
                              }}
                              title="Crop & Resize Image"
                            >
                              <Crop size={9} /> Crop
                            </button>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminPage>

      {/* Detail panel (slide-in from right) */}
      {selected && (
        <DetailPanel
          item={selected}
          onClose={() => setSelected(null)}
          onSaved={handleSaved}
          onDelete={handleDelete}
          onOpenCrop={(item) => setCropItem(item)}
          showAlert={showAlert}
          showConfirm={showConfirm}
        />
      )}

      {/* Crop & Resize Modal */}
      {cropItem && (
        <CropResizeModal
          item={cropItem}
          onClose={() => setCropItem(null)}
          onSaved={(updatedRecord) => {
            handleSaved(updatedRecord);
            fetchMedia();
          }}
          showAlert={showAlert}
        />
      )}

      {/* Custom dialog alert/confirm modal */}
      {dialog && (
        <CustomDialog
          type={dialog.type}
          title={dialog.title}
          message={dialog.message}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          accent={dialog.accent}
          onConfirm={dialog.onConfirm!}
          onCancel={dialog.onCancel!}
        />
      )}
    </>
  );
}

// ── Media Library Picker (modal for other admin pages) ───────────────────────

interface MediaPickerProps {
  onSelect: (url: string, item: any) => void;
  onClose: () => void;
}

export function MediaLibraryPicker({ onSelect, onClose }: MediaPickerProps) {
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch('/api/bossman/media', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setMediaList(data as any[]))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleUploadAndSelect = async (files: FileList) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', files[0]);
      const res = await fetch('/api/bossman/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('bossman_token')}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setMediaList((prev) => [data, ...prev]);
        onSelect(data.url, data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const filtered = mediaList.filter(
    (m) =>
      m.file_type?.startsWith('image/') &&
      (!searchQ ||
        m.file_name?.toLowerCase().includes(searchQ.toLowerCase()) ||
        m.title?.toLowerCase().includes(searchQ.toLowerCase()) ||
        m.alt_text?.toLowerCase().includes(searchQ.toLowerCase())),
  );

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; a real close button provides the keyboard path */}
      <div
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col"
        style={{ background: '#ffffff', border: `1px solid ${C.border}`, maxHeight: '85vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${C.border}` }}
        >
          <div>
            <h3 className="font-semibold text-[#0b1a33]">Media Library</h3>
            <p className="text-xs mt-0.5" style={{ color: C.textMuted }}>
              Select an image or upload a new one
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleUploadAndSelect(e.target.files);
              }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#0b1a33] transition-all"
              style={{
                background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                boxShadow: '0 4px 16px rgba(26,86,192,0.3)',
              }}
            >
              <Upload size={13} /> {uploading ? 'Uploading…' : 'Upload New'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-[#1a3c78]/[0.14] transition-all"
              style={{ color: C.textMuted }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-6 py-3" style={{ borderBottom: `1px solid ${C.border}` }}>
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: C.textMuted }}
            />
            <input
              type="text"
              placeholder="Search images…"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full pl-8 pr-4 py-2 text-sm rounded-xl text-[#0b1a33] focus:outline-none"
              style={{ background: 'rgba(26,60,120,0.08)', border: `1px solid ${C.border}` }}
            />
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-y-auto p-6">
          {loading ? (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl animate-pulse"
                  style={{ background: C.surface }}
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <FileImage size={32} className="mx-auto mb-3" style={{ color: C.textMuted }} />
              <p className="text-[#0b1a33] font-medium text-sm">No images found</p>
              <p className="text-xs mt-1" style={{ color: C.textMuted }}>
                Upload an image to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-label={item.title || item.alt_text || item.file_name}
                  className="group cursor-pointer rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                  style={{ border: `1px solid ${C.border}` }}
                  onClick={() => onSelect(item.url, item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(item.url, item);
                    }
                  }}
                  title={item.title || item.alt_text || item.file_name}
                >
                  <div
                    className="aspect-square relative overflow-hidden"
                    style={{ background: 'rgba(26,60,120,0.064)' }}
                  >
                    <img
                      src={getPublicUrl(item)}
                      alt={item.alt_text || item.file_name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-all">
                        <Check size={20} className="text-[#0b1a33] drop-shadow-lg" />
                      </div>
                    </div>
                  </div>
                  <div className="px-2 py-1.5" style={{ background: '#f5f8fc' }}>
                    <p className="text-[0.6rem] truncate" style={{ color: C.textMuted }}>
                      {item.title || item.file_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
