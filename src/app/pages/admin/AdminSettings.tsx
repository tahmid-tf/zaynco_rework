import { useState, useEffect } from 'react';
import { applyFavicon } from '../../lib/favicon';
import {
  Settings,
  Save,
  Globe,
  Palette,
  Mail,
  MapPin,
  Server,
  MessageCircle,
  Code,
  Phone,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Upload,
  X,
  ArrowRightLeft,
  Plus,
  Trash2,
  Edit2,
  Check,
  Shield,
  User,
  Layers,
  FileText,
  PanelBottom,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  PrimaryBtn,
  GhostBtn,
  Toast,
  Field,
  Toggle,
  SectionDivider,
  AdminTable,
  AdminTr,
  AdminTd,
  C,
  authHeader,
  jsonHeader,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
  useAdminDialog,
  AdminDialog,
  preview as previewUrl,
} from './_adminUI';
import { MediaLibraryPicker } from './AdminMedia';
import { FooterCredentialsCard } from './FooterCredentialsCard';
import { FOOTER_CREDENTIALS_KEY } from '../../lib/footerCredentials';

type TabId =
  | 'general'
  | 'appearance'
  | 'footer'
  | 'sidepanel'
  | 'smtp'
  | 'chatbots'
  | 'scripts'
  | 'redirects'
  | 'security'
  | 'account';

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: 'general', label: 'General & Branding', icon: Globe },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'footer', label: 'Footer & Contacts', icon: Mail },
  { id: 'sidepanel', label: 'Services Side Panel', icon: Layers },
  { id: 'smtp', label: 'SMTP', icon: Server },
  { id: 'chatbots', label: 'ChatBots', icon: MessageCircle },
  { id: 'scripts', label: 'Scripts & CSS', icon: Code },
  { id: 'redirects', label: '301 Redirects', icon: ArrowRightLeft },
  { id: 'security', label: 'Security & Spam', icon: Shield },
  { id: 'account', label: 'Admin Account', icon: User },
];

/* Everything on the Footer & Contacts tab. Its own page saves only these. */
const FOOTER_KEYS = [
  'contactEmail',
  'contactPhone',
  'officeLabel1',
  'officeAddress1',
  'officeLabel2',
  'officeAddress2',
  'socialFacebook',
  'socialLinkedin',
  'socialInstagram',
  'socialTwitter',
  FOOTER_CREDENTIALS_KEY,
  'footerCreditText',
];

/* Bossman → Footer & Contacts: that Settings tab as a page of its own. */
export function AdminFooter() {
  return <AdminSettings footerOnly />;
}

export function AdminSettings({ footerOnly = false }: { footerOnly?: boolean }) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<TabId>(footerOnly ? 'footer' : 'general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [pickerKey, setPickerKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { dialog, showConfirm } = useAdminDialog();

  // Admin Account state
  const [accountEmail, setAccountEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingAccount, setUpdatingAccount] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!currentPassword) {
      setMsg({ type: 'error', text: 'Current password is required to verify changes.' });
      return;
    }

    if (newPassword && newPassword.length < 8) {
      setMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setUpdatingAccount(true);
    try {
      const res = await fetch('/api/bossman/auth/profile', {
        method: 'PUT',
        headers: {
          ...jsonHeader(),
          ...authHeader(),
        },
        body: JSON.stringify({
          email: accountEmail,
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });

      const data = (await res.json()) as any;
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      // Update stored JWT token
      if (data.token) {
        localStorage.setItem('bossman_token', data.token);
      }

      setMsg({ type: 'success', text: 'Admin profile updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setMsg(null), 4000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setUpdatingAccount(false);
    }
  };

  const [testingSmtp, setTestingSmtp] = useState(false);

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setMsg(null);
    try {
      const res = await fetch('/api/bossman/test-smtp', {
        method: 'POST',
        headers: { ...jsonHeader(), ...authHeader() },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as any;
      if (res.ok && data.ok) {
        setMsg({ type: 'success', text: data.message || 'SMTP Connection test succeeded!' });
      } else {
        setMsg({ type: 'error', text: data.error || 'SMTP Connection test failed.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.message || 'SMTP test error.' });
    } finally {
      setTestingSmtp(false);
    }
  };

  // Redirects state
  const [redirectList, setRedirectList] = useState<any[]>([]);
  const [loadingRedirects, setLoadingRedirects] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [newCode, setNewCode] = useState<number>(301);
  const [editFrom, setEditFrom] = useState('');
  const [editTo, setEditTo] = useState('');
  const [editCode, setEditCode] = useState<number>(301);

  const fetchRedirects = async () => {
    setLoadingRedirects(true);
    try {
      const res = await fetch('/api/bossman/redirects', { headers: authHeader() });
      if (res.ok) setRedirectList(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRedirects(false);
    }
  };

  useEffect(() => {
    if (tab === 'redirects') {
      fetchRedirects();
    }
  }, [tab]);

  const handleAddRedirect = async () => {
    if (!newFrom || !newTo) return;
    try {
      const res = await fetch('/api/bossman/redirects', {
        method: 'POST',
        headers: jsonHeader(),
        body: JSON.stringify({ from_path: newFrom, to_path: newTo, status_code: newCode }),
      });
      if (res.ok) {
        setNewFrom('');
        setNewTo('');
        setNewCode(301);
        fetchRedirects();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateRedirect = async (id: string) => {
    try {
      const res = await fetch(`/api/bossman/redirects/${id}`, {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({
          from_path: editFrom,
          to_path: editTo,
          status_code: editCode,
          is_active: true,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        fetchRedirects();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    const confirmed = await showConfirm(
      'Delete Redirect Rule',
      'Are you sure you want to delete this 301 redirect rule?',
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/bossman/redirects/${id}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      if (res.ok) {
        fetchRedirects();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/settings', { headers: authHeader() });
      if (res.ok) {
        const data = (await res.json()) as Record<string, string>;
        setSettings(data);
        if (data.brandFaviconUrl || data.siteFavicon) {
          applyFavicon(data.brandFaviconUrl || data.siteFavicon);
        }
      }

      // Fetch active admin account info
      const verifyRes = await fetch('/api/bossman/auth/verify', { headers: authHeader() });
      if (verifyRes.ok) {
        const verifyData = (await verifyRes.json()) as any;
        if (verifyData?.user?.email) {
          setAccountEmail(verifyData.user.email);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const favUrl = settings.brandFaviconUrl || settings.siteFavicon;
      const updatedSettings = footerOnly
        ? Object.fromEntries(
            FOOTER_KEYS.filter((key) => key in settings).map((key) => [key, settings[key]]),
          )
        : {
            ...settings,
            brandFaviconUrl: favUrl,
            siteFavicon: favUrl,
          };

      const res = await fetch('/api/bossman/settings', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify(updatedSettings),
      });
      if (!res.ok) throw new Error('Failed to save');

      if (favUrl) applyFavicon(favUrl);

      setMsg({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMsg(null), 4000);
    } catch {
      setMsg({ type: 'error', text: 'Failed to save settings. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const set = (k: string, v: string) => {
    if (k === 'brandFaviconUrl' || k === 'siteFavicon') {
      applyFavicon(v);
      setSettings((prev) => ({ ...prev, brandFaviconUrl: v, siteFavicon: v }));
    } else {
      setSettings((prev) => ({ ...prev, [k]: v }));
    }
  };
  const setToggle = (k: string, v: boolean) => set(k, v ? '1' : '0');
  const on = (k: string) => settings[k] === '1' || settings[k] === 'true';

  const inputProps = (key: string, extra?: object) => ({
    value: settings[key] || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value),
    className: inputCls,
    style: inputStyle,
    onFocus: inputFocus,
    onBlur: inputBlur,
    ...extra,
  });

  if (loading)
    return (
      <AdminPage>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-16 rounded-2xl animate-pulse"
              style={{ background: C.surface }}
            />
          ))}
        </div>
      </AdminPage>
    );

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={footerOnly ? PanelBottom : Settings}
          title={footerOnly ? 'Footer & Contacts' : 'Settings'}
          subtitle={
            footerOnly
              ? 'Contact details, offices, social links and credentials'
              : 'Site-wide configuration'
          }
          accent={footerOnly ? C.blue : C.purple}
          actions={
            <PrimaryBtn onClick={handleSave} disabled={saving} icon={Save}>
              {saving ? 'Saving...' : 'Save Settings'}
            </PrimaryBtn>
          }
        />

        {msg && <Toast msg={msg} />}

        {/* Tab bar */}
        {!footerOnly && (
          <div
            className="flex gap-1 p-1 rounded-xl overflow-x-auto"
            style={{ background: C.surface, border: `1px solid ${C.border}` }}
          >
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200"
                  style={
                    active
                      ? {
                          background:
                            'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                          color: 'white',
                          boxShadow: '0 0 16px rgba(26,86,192,0.3)',
                        }
                      : { color: C.textMuted }
                  }
                >
                  <Icon size={13} />
                  {t.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-4">
          {/* ───────────────────────── 1. GENERAL & BRANDING ───────────────────────── */}
          {tab === 'general' && (
            <AdminCard noPad>
              <AdminCardHeader icon={Globe} title="General & Branding" accent={C.blue} />
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Site Name">
                    <input type="text" {...inputProps('siteName')} placeholder="Zaynco Solution" />
                  </Field>
                  <Field label="Brand Tagline" hint="Short line under the logo / hero">
                    <input
                      type="text"
                      {...inputProps('brandTagline')}
                      placeholder="Intelligent Technology for a Smarter World"
                    />
                  </Field>
                </div>
                <Field
                  label="Site Description (Default SEO)"
                  hint="Fallback meta description across all pages"
                >
                  <textarea
                    {...inputProps('siteDescription', {
                      className: `${inputCls} min-h-[80px] resize-y`,
                    })}
                    placeholder="A digital agency specializing in..."
                  />
                </Field>
                <SectionDivider label="Logo" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Logo (Light / default)" hint="Shown on light backgrounds">
                    <ImageField
                      value={settings.brandLogoUrl}
                      onChange={(v: string) => set('brandLogoUrl', v)}
                      onPick={() => setPickerKey('brandLogoUrl')}
                    />
                  </Field>
                  <Field label="Logo (Dark)" hint="Shown on dark backgrounds">
                    <ImageField
                      value={settings.brandLogoDarkUrl}
                      onChange={(v: string) => set('brandLogoDarkUrl', v)}
                      onPick={() => setPickerKey('brandLogoDarkUrl')}
                    />
                  </Field>
                </div>

                <SectionDivider label="Favicon & Social Share" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Favicon" hint="Browser tab icon (.svg, .png, .ico)">
                    <ImageField
                      value={settings.brandFaviconUrl}
                      onChange={(v: string) => set('brandFaviconUrl', v)}
                      onPick={() => setPickerKey('brandFaviconUrl')}
                    />
                  </Field>
                  <Field label="Brand Accent Color">
                    <ColorField
                      value={settings.brandAccentColor || '#2776ea'}
                      onChange={(v: string) => set('brandAccentColor', v)}
                    />
                  </Field>
                </div>
                <Field
                  label="Default Social Share Image (Open Graph)"
                  hint="Shown when sharing any page link on WhatsApp, iMessage, Facebook, LinkedIn, etc. — unless a page has its own image. Recommended 1200×630."
                  wide
                >
                  <ImageField
                    value={settings.ogDefaultImage}
                    onChange={(v: string) => set('ogDefaultImage', v)}
                    onPick={() => setPickerKey('ogDefaultImage')}
                    aspect="wide"
                  />
                </Field>
              </div>
            </AdminCard>
          )}

          {/* ───────────────────────── 2. APPEARANCE ───────────────────────── */}
          {tab === 'appearance' && (
            <>
              {/* Theme & Colors */}
              <AdminCard noPad>
                <AdminCardHeader icon={Palette} title="Theme & Branding Colors" accent={C.purple} />
                <div className="p-5 space-y-4">
                  <Field
                    label="Default Theme Mode"
                    hint="Shown to first-time visitors before they pick"
                  >
                    <Segmented
                      value={settings.themeDefaultMode || 'dark'}
                      options={[
                        { v: 'dark', label: 'Dark' },
                        { v: 'light', label: 'Light' },
                      ]}
                      onChange={(v) => set('themeDefaultMode', v)}
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Primary Accent Color" hint="Buttons, highlights, links">
                      <ColorField
                        value={settings.themePrimaryColor || '#2776ea'}
                        onChange={(v) => set('themePrimaryColor', v)}
                      />
                    </Field>
                    <Field label="Secondary Color" hint="Secondary actions, badges">
                      <ColorField
                        value={settings.themeAccentColor || '#00317a'}
                        onChange={(v) => set('themeAccentColor', v)}
                      />
                    </Field>
                    <Field label="Background Color">
                      <ColorField
                        value={settings.themeBgColor || '#06080f'}
                        onChange={(v) => set('themeBgColor', v)}
                      />
                    </Field>
                    <Field label="Text Color (Foreground)">
                      <ColorField
                        value={settings.themeFgColor || '#e8eeff'}
                        onChange={(v) => set('themeFgColor', v)}
                      />
                    </Field>
                    <Field label="Card Background Color">
                      <ColorField
                        value={settings.themeCardColor || '#0d1123'}
                        onChange={(v) => set('themeCardColor', v)}
                      />
                    </Field>
                    <Field label="Muted Text Color">
                      <ColorField
                        value={settings.themeMutedColor || '#a8b7e0'}
                        onChange={(v) => set('themeMutedColor', v)}
                      />
                    </Field>
                    <Field label="Border Color" wide>
                      <ColorField
                        value={settings.themeBorderColor || 'rgba(255, 255, 255, 0.08)'}
                        onChange={(v) => set('themeBorderColor', v)}
                      />
                    </Field>
                  </div>
                </div>
              </AdminCard>

              {/* Typography */}
              <AdminCard noPad>
                <AdminCardHeader icon={Palette} title="Typography & Sizing" accent={C.blue} />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Heading Font Family" hint="e.g. 'Plus Jakarta Sans', sans-serif">
                      <input
                        type="text"
                        {...inputProps('themeFontHeading')}
                        placeholder="'Plus Jakarta Sans', sans-serif"
                      />
                    </Field>
                    <Field label="Body Font Family" hint="e.g. 'Inter', sans-serif">
                      <input
                        type="text"
                        {...inputProps('themeFontBody')}
                        placeholder="'Inter', sans-serif"
                      />
                    </Field>
                    <Field label="Base Font Size (html)" hint="e.g. 16px">
                      <input type="text" {...inputProps('fontSizeBase')} placeholder="16px" />
                    </Field>
                    <Field label="H1 Header Font Size" hint="e.g. 2.25rem">
                      <input type="text" {...inputProps('fontSizeH1')} placeholder="2.25rem" />
                    </Field>
                    <Field label="H2 Header Font Size" hint="e.g. 1.875rem">
                      <input type="text" {...inputProps('fontSizeH2')} placeholder="1.875rem" />
                    </Field>
                    <Field label="H3 Header Font Size" hint="e.g. 1.5rem">
                      <input type="text" {...inputProps('fontSizeH3')} placeholder="1.5rem" />
                    </Field>
                    <Field label="H4 Header Font Size" hint="e.g. 1.25rem">
                      <input type="text" {...inputProps('fontSizeH4')} placeholder="1.25rem" />
                    </Field>
                  </div>

                  {/* Font Preview Area */}
                  <div className="mt-5 p-5 rounded-xl border border-dashed border-[#dfe6ef] bg-[#f5f8fc]">
                    <h4 className="text-xs font-semibold text-[#0b1a33]/90 mb-3 tracking-wide">
                      Live Typography Preview
                    </h4>

                    {(() => {
                      const cleanFont = (fontStr: string) =>
                        fontStr.replace(/['"]/g, '').split(',')[0].trim();
                      const headingFont = cleanFont(
                        settings.themeFontHeading || 'Plus Jakarta Sans',
                      );
                      const bodyFont = cleanFont(settings.themeFontBody || 'Inter');

                      const getGoogleFontLink = (fontName: string) => {
                        if (
                          !fontName ||
                          [
                            'sans-serif',
                            'serif',
                            'monospace',
                            'system-ui',
                            '-apple-system',
                          ].includes(fontName.toLowerCase())
                        )
                          return '';
                        return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@400;500;600;700&display=swap`;
                      };

                      const hLink = getGoogleFontLink(headingFont);
                      const bLink = getGoogleFontLink(bodyFont);

                      return (
                        <>
                          {hLink && <link rel="stylesheet" href={hLink} />}
                          {bLink && bLink !== hLink && <link rel="stylesheet" href={bLink} />}

                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                                Heading Font: {headingFont}
                              </span>
                              <h1
                                style={{
                                  fontFamily:
                                    settings.themeFontHeading || "'Plus Jakarta Sans', sans-serif",
                                }}
                                className="text-2xl font-bold text-[#0b1a33] transition-all duration-300"
                              >
                                The quick brown fox jumps over the lazy dog
                              </h1>
                            </div>

                            <div className="pt-2 border-t border-[#dfe6ef]">
                              <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                                Body Font: {bodyFont}
                              </span>
                              <p
                                style={{
                                  fontFamily: settings.themeFontBody || "'Inter', sans-serif",
                                }}
                                className="text-sm leading-relaxed text-[#4b5a71] transition-all duration-300"
                              >
                                Zaynco LLC provides state-of-the-art web applications, custom
                                software development, and digital marketing services. This paragraph
                                demonstrates the weight, spacing, and readability of the chosen body
                                font.
                              </p>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 3. FOOTER & CONTACTS ───────────────────────── */}
          {tab === 'footer' && (
            <>
              <AdminCard noPad>
                <AdminCardHeader icon={Mail} title="Contact Details" accent={C.green} />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Contact Email" hint="Receives all form submissions">
                      <div className="relative">
                        <Mail
                          size={14}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: C.textMuted }}
                        />
                        <input
                          type="email"
                          {...inputProps('contactEmail', { className: `${inputCls} pl-10` })}
                          placeholder="hello@zaynco.com"
                        />
                      </div>
                    </Field>
                    <Field label="Contact Phone">
                      <div className="relative">
                        <Phone
                          size={14}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: C.textMuted }}
                        />
                        <input
                          type="text"
                          {...inputProps('contactPhone', { className: `${inputCls} pl-10` })}
                          placeholder="+8801701754390"
                        />
                      </div>
                    </Field>
                  </div>
                </div>
              </AdminCard>

              <AdminCard noPad>
                <AdminCardHeader icon={MapPin} title="Offices" accent={C.blue} />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Office 1 — Label">
                      <input
                        type="text"
                        {...inputProps('officeLabel1')}
                        placeholder="Dhaka, Bangladesh"
                      />
                    </Field>
                    <Field label="Office 1 — Address" wide>
                      <textarea
                        {...inputProps('officeAddress1', {
                          className: `${inputCls} min-h-[64px] resize-y`,
                        })}
                        placeholder="4th Floor, 41/16 AB, Mohammadpur, Dhaka-1207"
                      />
                    </Field>
                    <Field label="Office 2 — Label">
                      <input
                        type="text"
                        {...inputProps('officeLabel2')}
                        placeholder="Vilnius, Lithuania"
                      />
                    </Field>
                    <Field label="Office 2 — Address" wide>
                      <textarea
                        {...inputProps('officeAddress2', {
                          className: `${inputCls} min-h-[64px] resize-y`,
                        })}
                        placeholder="Girulių g. 5, LT-12124, Vilnius"
                      />
                    </Field>
                  </div>
                </div>
              </AdminCard>

              <AdminCard noPad>
                <AdminCardHeader icon={Globe} title="Social Links" accent={C.purple} />
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Facebook URL">
                    <input
                      type="text"
                      {...inputProps('socialFacebook')}
                      placeholder="https://facebook.com/zaynco"
                    />
                  </Field>
                  <Field label="LinkedIn URL">
                    <input
                      type="text"
                      {...inputProps('socialLinkedin')}
                      placeholder="https://linkedin.com/company/zaynco"
                    />
                  </Field>
                  <Field label="Instagram URL">
                    <input
                      type="text"
                      {...inputProps('socialInstagram')}
                      placeholder="https://instagram.com/zaynco"
                    />
                  </Field>
                  <Field label="Twitter / X URL">
                    <input
                      type="text"
                      {...inputProps('socialTwitter')}
                      placeholder="https://twitter.com/zaynco"
                    />
                  </Field>
                </div>
              </AdminCard>

              <FooterCredentialsCard
                value={settings[FOOTER_CREDENTIALS_KEY]}
                onChange={(v) => set(FOOTER_CREDENTIALS_KEY, v)}
              />

              <AdminCard noPad>
                <AdminCardHeader icon={FileText} title="Footer Credit Line" accent={C.amber} />
                <div className="p-5 space-y-4">
                  <Field
                    label="Footer Credit & Copyright Text"
                    hint="Customize the credit text line shown at the bottom of every page. Use {year} to automatically insert the current year."
                    wide
                  >
                    <textarea
                      {...inputProps('footerCreditText', {
                        className: `${inputCls} min-h-[72px] resize-y font-mono text-xs`,
                      })}
                      placeholder='© {year} Zaynco Solution. All rights reserved. | Written & Peer-Reviewed by Senior Systems Architects under our <a href="/about#editorial-policy">Editorial Policy</a>.'
                    />
                  </Field>
                </div>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 4. SERVICES SIDE PANEL ───────────────────────── */}
          {tab === 'sidepanel' && (
            <>
              {/* Block 1: CTA Card */}
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Layers}
                  title="Side Panel — Block 1 (CTA Card)"
                  accent={C.purple}
                />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="CTA Header Label" hint="e.g. READY TO GET STARTED?">
                      <input
                        type="text"
                        {...inputProps('service_side_cta_label')}
                        placeholder="READY TO GET STARTED?"
                      />
                    </Field>
                    <Field label="CTA Main Title" hint="e.g. Let's build your project">
                      <input
                        type="text"
                        {...inputProps('service_side_cta_title')}
                        placeholder="Let's build your project"
                      />
                    </Field>
                  </div>
                  <Field label="CTA Description Subtitle">
                    <textarea
                      {...inputProps('service_side_cta_desc', {
                        className: `${inputCls} min-h-[70px] resize-y`,
                      })}
                      placeholder="Tell us what you're working on — no obligation, no sales pressure, just a real answer from a real person."
                    />
                  </Field>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="Primary Button Text">
                      <input
                        type="text"
                        {...inputProps('service_side_cta_btn')}
                        placeholder="Get Started"
                      />
                    </Field>
                    <Field label="Primary Button Link URL">
                      <input
                        type="text"
                        {...inputProps('service_side_cta_url')}
                        placeholder="/brief"
                      />
                    </Field>
                    <Field label="Phone Number Button Text">
                      <input
                        type="text"
                        {...inputProps('service_side_cta_phone')}
                        placeholder="+880 1701-754390"
                      />
                    </Field>
                  </div>
                </div>
              </AdminCard>

              {/* Block 2: Quick Facts */}
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Layers}
                  title="Side Panel — Block 2 (Quick Facts)"
                  accent={C.blue}
                />
                <div className="p-5 space-y-4">
                  <Field label="Quick Facts Section Title">
                    <input
                      type="text"
                      {...inputProps('service_side_facts_title')}
                      placeholder="QUICK FACTS"
                    />
                  </Field>
                  <SectionDivider label="Quick Facts Rows (4 Default Facts)" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Fact 1 Label">
                      <input
                        type="text"
                        {...inputProps('service_side_f1_label')}
                        placeholder="EXPERIENCE"
                      />
                    </Field>
                    <Field label="Fact 1 Value">
                      <input
                        type="text"
                        {...inputProps('service_side_f1_value')}
                        placeholder="8+ years"
                      />
                    </Field>
                    <Field label="Fact 2 Label">
                      <input
                        type="text"
                        {...inputProps('service_side_f2_label')}
                        placeholder="PROJECTS"
                      />
                    </Field>
                    <Field label="Fact 2 Value">
                      <input
                        type="text"
                        {...inputProps('service_side_f2_value')}
                        placeholder="120+ delivered"
                      />
                    </Field>
                    <Field label="Fact 3 Label">
                      <input
                        type="text"
                        {...inputProps('service_side_f3_label')}
                        placeholder="SUPPORT"
                      />
                    </Field>
                    <Field label="Fact 3 Value">
                      <input
                        type="text"
                        {...inputProps('service_side_f3_value')}
                        placeholder="Post-launch included"
                      />
                    </Field>
                    <Field label="Fact 4 Label">
                      <input
                        type="text"
                        {...inputProps('service_side_f4_label')}
                        placeholder="OFFICE"
                      />
                    </Field>
                    <Field label="Fact 4 Value">
                      <input
                        type="text"
                        {...inputProps('service_side_f4_value')}
                        placeholder="Dhaka · Vilnius"
                      />
                    </Field>
                  </div>
                </div>
              </AdminCard>

              {/* Block 3: Action Buttons (Our Works, About Us, Our Credentials) */}
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Layers}
                  title="Side Panel — Block 3 (Action Buttons)"
                  accent={C.green}
                />
                <div className="p-5 space-y-4">
                  <Field label="Section Header Title">
                    <input
                      type="text"
                      {...inputProps('service_side_links_title')}
                      placeholder="EXPLORE & CREDENTIALS"
                    />
                  </Field>
                  <SectionDivider label="3 Action Buttons" />
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-[#1a3c78]/[0.14] bg-[#1a3c78]/[0.04]">
                      <Field label="Button 1 Text">
                        <input
                          type="text"
                          {...inputProps('service_side_l1_label')}
                          placeholder="Our Works"
                        />
                      </Field>
                      <Field label="Button 1 URL">
                        <input
                          type="text"
                          {...inputProps('service_side_l1_url')}
                          placeholder="/works"
                        />
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-[#1a3c78]/[0.14] bg-[#1a3c78]/[0.04]">
                      <Field label="Button 2 Text">
                        <input
                          type="text"
                          {...inputProps('service_side_l2_label')}
                          placeholder="About Us"
                        />
                      </Field>
                      <Field label="Button 2 URL">
                        <input
                          type="text"
                          {...inputProps('service_side_l2_url')}
                          placeholder="/about"
                        />
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-[#1a3c78]/[0.14] bg-[#1a3c78]/[0.04]">
                      <Field label="Button 3 Text">
                        <input
                          type="text"
                          {...inputProps('service_side_l3_label')}
                          placeholder="Our Credentials"
                        />
                      </Field>
                      <Field label="Button 3 URL">
                        <input
                          type="text"
                          {...inputProps('service_side_l3_url')}
                          placeholder="/profile"
                        />
                      </Field>
                    </div>
                  </div>
                </div>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 5. SMTP ───────────────────────── */}
          {tab === 'smtp' && (
            <AdminCard noPad>
              <AdminCardHeader icon={Server} title="SMTP Configuration" accent={C.amber} />
              <div className="p-5 space-y-4">
                <div
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                  style={{
                    background: 'rgba(245,158,11,0.08)',
                    border: '1px solid rgba(245,158,11,0.2)',
                  }}
                >
                  <Server size={15} className="flex-shrink-0 mt-0.5" style={{ color: C.amber }} />
                  <p style={{ color: C.textSoft }} className="text-xs leading-relaxed">
                    Used to send transactional email (lead notifications, invoices). Credentials are
                    stored in the site settings store — keep this admin panel access restricted.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-[1fr_140px] gap-4">
                  <Field label="SMTP Host">
                    <input type="text" {...inputProps('smtpHost')} placeholder="smtp.resend.com" />
                  </Field>
                  <Field label="Port">
                    <input type="number" {...inputProps('smtpPort')} placeholder="587" />
                  </Field>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Username / API Key">
                    <input
                      type="text"
                      {...inputProps('smtpUser')}
                      placeholder="resend or username"
                    />
                  </Field>
                  <Field label="Password">
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        {...inputProps('smtpPassword', { className: `${inputCls} pr-10` })}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        style={{ color: C.textMuted }}
                      >
                        {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </Field>
                  <Field label="From Email">
                    <input
                      type="email"
                      {...inputProps('smtpFromEmail')}
                      placeholder="Zaynco Leads <leads@zaynco.com>"
                    />
                  </Field>
                  <Field label="From Name">
                    <input
                      type="text"
                      {...inputProps('smtpFromName')}
                      placeholder="Zaynco Solution"
                    />
                  </Field>
                  <Field
                    label="Resend API Key (Fallback)"
                    hint="Automatic HTTP API fallback if SMTP fails"
                  >
                    <input
                      type="password"
                      {...inputProps('resendApiKey')}
                      placeholder="re_BF2BEJgX_38ZFSGxbUJSfLKCVhTeUyFwU"
                    />
                  </Field>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#1a3c78]/[0.14]">
                  <Toggle
                    checked={on('smtpSecure')}
                    onChange={(v) => setToggle('smtpSecure', v)}
                    label="Use TLS / secure connection"
                  />
                  <button
                    type="button"
                    onClick={handleTestSmtp}
                    disabled={testingSmtp}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-xs text-[#0b1a33] transition-all disabled:opacity-50"
                    style={{
                      background: 'rgba(245,158,11,0.2)',
                      border: '1px solid rgba(245,158,11,0.4)',
                      color: C.amber,
                    }}
                  >
                    <Mail size={14} />
                    {testingSmtp ? 'Testing Connection…' : 'Send Test Email'}
                  </button>
                </div>
              </div>
            </AdminCard>
          )}

          {/* ───────────────────────── 5. CHATBOTS ───────────────────────── */}
          {tab === 'chatbots' && (
            <>
              <AdminCard noPad>
                <AdminCardHeader icon={MessageCircle} title="Messenger" accent={C.blue} />
                <div className="p-5 space-y-4">
                  <Toggle
                    checked={on('messengerEnabled')}
                    onChange={(v) => setToggle('messengerEnabled', v)}
                    label="Enable Messenger chat widget"
                  />
                  <Field
                    label="Messenger Page URL / Plugin URL"
                    hint="Your Facebook page or Messenger plugin URL"
                  >
                    <input
                      type="text"
                      {...inputProps('messengerUrl')}
                      placeholder="https://m.me/zaynco"
                    />
                  </Field>
                </div>
              </AdminCard>

              <AdminCard noPad>
                <AdminCardHeader icon={MessageCircle} title="WhatsApp" accent={C.green} />
                <div className="p-5 space-y-4">
                  <Toggle
                    checked={on('whatsappEnabled')}
                    onChange={(v) => setToggle('whatsappEnabled', v)}
                    label="Enable WhatsApp chat widget"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="WhatsApp Number" hint="Full international format, no +">
                      <input
                        type="text"
                        {...inputProps('whatsappNumber')}
                        placeholder="8801701754390"
                      />
                    </Field>
                    <Field label="Prefill Message">
                      <input
                        type="text"
                        {...inputProps('whatsappPrefillMessage')}
                        placeholder="Hi Zaynco, I'd like to discuss a project."
                      />
                    </Field>
                  </div>
                </div>
              </AdminCard>

              <AdminCard noPad>
                <AdminCardHeader icon={Settings} title="Widget Position" accent={C.purple} />
                <div className="p-5">
                  <Field label="Float position">
                    <Segmented
                      value={settings.chatPosition || 'bottom-right'}
                      options={[
                        { v: 'bottom-right', label: 'Bottom Right' },
                        { v: 'bottom-left', label: 'Bottom Left' },
                      ]}
                      onChange={(v) => set('chatPosition', v)}
                    />
                  </Field>
                </div>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 6. SCRIPTS & CSS ───────────────────────── */}
          {tab === 'scripts' && (
            <AdminCard noPad>
              <AdminCardHeader icon={Code} title="Custom Scripts & CSS" accent={C.amber} />
              <div className="p-5 space-y-4">
                <div
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                  style={{
                    background: 'rgba(245,158,11,0.08)',
                    border: '1px solid rgba(245,158,11,0.2)',
                  }}
                >
                  <Server size={15} className="flex-shrink-0 mt-0.5" style={{ color: C.amber }} />
                  <p style={{ color: C.textSoft }} className="text-xs leading-relaxed">
                    Injected into every page. Use for analytics (GA, Pixel), chat widgets, or custom
                    CSS overrides. Only add trusted code.
                  </p>
                </div>
                <Field label="Head Scripts" hint="Before </head> — analytics & tracking tags">
                  <textarea
                    {...inputProps('customHeadScripts', {
                      className: `${inputCls} min-h-[120px] resize-y font-mono text-xs`,
                    })}
                    placeholder={'<!-- Google Analytics, Facebook Pixel, etc. -->'}
                  />
                </Field>
                <SectionDivider label="Body" />
                <Field label="Body Scripts" hint="Before </body> — chat widgets & deferred scripts">
                  <textarea
                    {...inputProps('customBodyScripts', {
                      className: `${inputCls} min-h-[120px] resize-y font-mono text-xs`,
                    })}
                    placeholder={'<!-- Intercom, Tawk.to, HubSpot, etc. -->'}
                  />
                </Field>
                <SectionDivider label="CSS" />
                <Field label="Custom CSS" hint="Raw CSS appended after theme styles">
                  <textarea
                    {...inputProps('customCss', {
                      className: `${inputCls} min-h-[120px] resize-y font-mono text-xs`,
                    })}
                    placeholder={':root { --primary: #2776ea; }'}
                  />
                </Field>
              </div>
            </AdminCard>
          )}

          {/* ───────────────────────── 7. REDIRECTS ───────────────────────── */}
          {tab === 'redirects' && (
            <>
              <AdminCard noPad>
                <AdminCardHeader icon={Plus} title="Add New Redirect" accent={C.green} />
                <div className="p-5 space-y-4">
                  <p className="text-xs leading-relaxed" style={{ color: C.textMuted }}>
                    Map an old URL to a new one. Visitors hitting{' '}
                    <code style={{ color: C.textSoft }}>From</code> are forwarded to{' '}
                    <code style={{ color: C.textSoft }}>To</code> with the chosen HTTP status. Use
                    this when you rename or move a page so search engines and bookmarks keep
                    working.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_140px_auto] gap-3 items-end">
                    <Field label="From (old URL)" hint="e.g. /old-page">
                      <input
                        type="text"
                        value={newFrom}
                        onChange={(e) => setNewFrom(e.target.value)}
                        placeholder="/old-page"
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </Field>
                    <Field label="To (new URL)" hint="e.g. /new-page or https://…">
                      <input
                        type="text"
                        value={newTo}
                        onChange={(e) => setNewTo(e.target.value)}
                        placeholder="/new-page"
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </Field>
                    <Field label="Status Code">
                      <select
                        value={newCode}
                        onChange={(e) => setNewCode(Number(e.target.value))}
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      >
                        <option value={301}>301 · Permanent</option>
                        <option value={302}>302 · Temporary</option>
                      </select>
                    </Field>
                    <PrimaryBtn
                      onClick={handleAddRedirect}
                      disabled={!newFrom || !newTo}
                      icon={Plus}
                    >
                      Add
                    </PrimaryBtn>
                  </div>
                </div>
              </AdminCard>

              <AdminCard noPad>
                <AdminCardHeader icon={ArrowRightLeft} title="Active Redirects" accent={C.blue} />
                <AdminTable
                  headers={['From', 'To', 'Code', 'Hits', '']}
                  colCount={5}
                  empty={
                    !loadingRedirects && redirectList.length === 0 ? (
                      <div className="p-8 text-center text-sm" style={{ color: C.textMuted }}>
                        No redirects yet. Add one above.
                      </div>
                    ) : undefined
                  }
                >
                  {loadingRedirects ? (
                    <AdminTr>
                      <AdminTd>
                        <div
                          className="h-8 rounded animate-pulse"
                          style={{ background: C.surface }}
                        />
                      </AdminTd>
                    </AdminTr>
                  ) : (
                    redirectList.map((r) => (
                      <AdminTr key={r.id}>
                        {editingId === r.id ? (
                          <>
                            <AdminTd>
                              <input
                                type="text"
                                value={editFrom}
                                onChange={(e) => setEditFrom(e.target.value)}
                                className={`${inputCls} font-mono text-xs`}
                                style={inputStyle}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                              />
                            </AdminTd>
                            <AdminTd>
                              <input
                                type="text"
                                value={editTo}
                                onChange={(e) => setEditTo(e.target.value)}
                                className={`${inputCls} font-mono text-xs`}
                                style={inputStyle}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                              />
                            </AdminTd>
                            <AdminTd>
                              <select
                                value={editCode}
                                onChange={(e) => setEditCode(Number(e.target.value))}
                                className={inputCls}
                                style={inputStyle}
                                onFocus={inputFocus}
                                onBlur={inputBlur}
                              >
                                <option value={301}>301</option>
                                <option value={302}>302</option>
                              </select>
                            </AdminTd>
                            <AdminTd>
                              <span style={{ color: C.textMuted }}>{r.hits ?? 0}</span>
                            </AdminTd>
                            <AdminTd>
                              <div className="flex gap-1.5">
                                <GhostBtn onClick={() => handleUpdateRedirect(r.id)}>
                                  <Check size={13} />
                                </GhostBtn>
                                <GhostBtn onClick={() => setEditingId(null)}>
                                  <X size={13} />
                                </GhostBtn>
                              </div>
                            </AdminTd>
                          </>
                        ) : (
                          <>
                            <AdminTd>
                              <span className="font-mono text-xs" style={{ color: C.textSoft }}>
                                {r.from_path}
                              </span>
                            </AdminTd>
                            <AdminTd>
                              <span className="font-mono text-xs" style={{ color: C.textMuted }}>
                                {r.to_path}
                              </span>
                            </AdminTd>
                            <AdminTd>
                              <span
                                className="px-2 py-0.5 rounded-full text-[0.65rem] font-bold"
                                style={{
                                  background: `${r.status_code === 301 ? C.amber : C.blue}20`,
                                  color: r.status_code === 301 ? C.amber : C.blue,
                                }}
                              >
                                {r.status_code}
                              </span>
                            </AdminTd>
                            <AdminTd>
                              <span className="font-mono text-xs" style={{ color: C.textMuted }}>
                                {r.hits ?? 0}
                              </span>
                            </AdminTd>
                            <AdminTd>
                              <div className="flex gap-1.5">
                                <GhostBtn
                                  onClick={() => {
                                    setEditingId(r.id);
                                    setEditFrom(r.from_path);
                                    setEditTo(r.to_path);
                                    setEditCode(r.status_code ?? 301);
                                  }}
                                >
                                  <Edit2 size={13} />
                                </GhostBtn>
                                <GhostBtn onClick={() => handleDeleteRedirect(r.id)}>
                                  <Trash2 size={13} />
                                </GhostBtn>
                              </div>
                            </AdminTd>
                          </>
                        )}
                      </AdminTr>
                    ))
                  )}
                </AdminTable>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 8. SECURITY & SPAM ───────────────────────── */}
          {tab === 'security' && (
            <>
              {/* Spam Protection */}
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Shield}
                  title="Spam Protection (Cloudflare Turnstile)"
                  accent={C.red}
                />
                <div className="p-5 space-y-4">
                  <div
                    className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                    style={{
                      background: 'rgba(239,68,68,0.08)',
                      border: '1px solid rgba(239,68,68,0.2)',
                    }}
                  >
                    <Shield size={15} className="flex-shrink-0 mt-0.5" style={{ color: C.red }} />
                    <p style={{ color: C.textSoft }} className="text-xs leading-relaxed">
                      Cloudflare Turnstile provides smart, non-intrusive CAPTCHA challenges to
                      protect contact forms and onboarding flows from automated bots.
                    </p>
                  </div>

                  <Toggle
                    checked={on('turnstileEnabled')}
                    onChange={(v) => setToggle('turnstileEnabled', v)}
                    label="Enable Cloudflare Turnstile CAPTCHA Protection"
                  />

                  {on('turnstileEnabled') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                      <Field
                        label="Turnstile Site Key"
                        hint="Used client-side to render the captcha widget"
                      >
                        <input
                          type="text"
                          {...inputProps('turnstileSiteKey')}
                          placeholder="1x00000000000000000000AA"
                        />
                      </Field>
                      <Field
                        label="Turnstile Secret Key"
                        hint="Used server-side to verify the visitor response token"
                      >
                        <div className="relative">
                          <input
                            type={showPwd ? 'text' : 'password'}
                            {...inputProps('turnstileSecretKey', {
                              className: `${inputCls} pr-10`,
                            })}
                            placeholder="1x0000000000000000000000000000000AA"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPwd((s) => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                            style={{ color: C.textMuted }}
                          >
                            {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </Field>
                    </div>
                  )}
                </div>
              </AdminCard>

              {/* HTTP Security Headers */}
              <AdminCard noPad>
                <AdminCardHeader icon={Shield} title="HTTP Security Headers" accent={C.blue} />
                <div className="p-5 space-y-4">
                  <div
                    className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                    style={{
                      background: 'rgba(59,130,246,0.08)',
                      border: '1px solid rgba(59,130,246,0.2)',
                    }}
                  >
                    <Shield size={15} className="flex-shrink-0 mt-0.5" style={{ color: C.blue }} />
                    <p style={{ color: C.textSoft }} className="text-xs leading-relaxed">
                      Protect your application from common vulnerabilities like clickjacking,
                      content sniffing, cross-site scripting (XSS), and data leakage by enabling
                      standardized HTTP headers.
                    </p>
                  </div>

                  <Toggle
                    checked={on('secHeadersEnabled')}
                    onChange={(v) => setToggle('secHeadersEnabled', v)}
                    label="Enable HTTP Security Headers (X-Frame-Options, X-Content-Type-Options, etc.)"
                  />

                  {on('secHeadersEnabled') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                      <Toggle
                        checked={on('secCspEnabled')}
                        onChange={(v) => setToggle('secCspEnabled', v)}
                        label="Content Security Policy (CSP)"
                      />
                      <Toggle
                        checked={on('secHstsEnabled')}
                        onChange={(v) => setToggle('secHstsEnabled', v)}
                        label="Strict-Transport-Security (HSTS)"
                      />
                    </div>
                  )}
                </div>
              </AdminCard>

              {/* Two-Factor Authentication */}
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Shield}
                  title="Two-Factor Authentication (2FA)"
                  accent={C.purple}
                />
                <div className="p-5 space-y-4">
                  <div
                    className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                    style={{
                      background: 'rgba(139,92,246,0.08)',
                      border: '1px solid rgba(139,92,246,0.2)',
                    }}
                  >
                    <Shield
                      size={15}
                      className="flex-shrink-0 mt-0.5"
                      style={{ color: C.purple }}
                    />
                    <p style={{ color: C.textSoft }} className="text-xs leading-relaxed">
                      Secure the Bossman administrator dashboard by requiring a second factor
                      (verification code) when logging in.
                    </p>
                  </div>

                  <Toggle
                    checked={on('tfaEnabled')}
                    onChange={(v) => setToggle('tfaEnabled', v)}
                    label="Require Two-Factor Authentication for Login"
                  />

                  {on('tfaEnabled') && (
                    <div className="space-y-4 animate-fadeIn">
                      <Field label="2FA Verification Method">
                        <Segmented
                          value={settings.tfaMethod || 'email'}
                          options={[
                            { v: 'email', label: 'Email verification code' },
                            { v: 'totp', label: 'Google Authenticator (TOTP)' },
                          ]}
                          onChange={(v) => set('tfaMethod', v)}
                        />
                      </Field>

                      {settings.tfaMethod === 'totp' && (
                        <div
                          className="p-4 rounded-xl space-y-3"
                          style={{
                            background: 'rgba(26,60,120,0.032)',
                            border: `1px solid ${C.border}`,
                          }}
                        >
                          <p className="text-xs font-semibold text-[#0b1a33]">
                            Google Authenticator Setup
                          </p>
                          <p className="text-xs leading-relaxed" style={{ color: C.textMuted }}>
                            Copy the key below into Google Authenticator or scan the setup code to
                            configure 2FA.
                          </p>
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={settings.totpSecret || ''}
                              onChange={(e) =>
                                set(
                                  'totpSecret',
                                  e.target.value.toUpperCase().replace(/[^A-Z2-7]/g, ''),
                                )
                              }
                              placeholder="JBSWY3DPEHPK3PXP"
                              className={`${inputCls} font-mono`}
                              style={inputStyle}
                              onFocus={inputFocus}
                              onBlur={inputBlur}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
                                let sec = '';
                                for (let i = 0; i < 16; i++) {
                                  sec += chars[Math.floor(Math.random() * chars.length)];
                                }
                                set('totpSecret', sec);
                              }}
                              className="px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                              style={{
                                background: 'rgba(26,86,192,0.15)',
                                border: '1px solid rgba(26,86,192,0.3)',
                                color: C.blue,
                              }}
                            >
                              Generate Key
                            </button>
                          </div>
                          {settings.totpSecret && (
                            <div className="flex items-start gap-3 mt-3">
                              <div className="p-2 bg-white rounded-lg inline-block">
                                <img
                                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                                    `otpauth://totp/Zaynco:${accountEmail || settings.contactEmail || 'admin@zaynco.com'}?secret=${settings.totpSecret}&issuer=Zaynco`,
                                  )}`}
                                  alt="TOTP QR Code"
                                  className="w-24 h-24"
                                />
                              </div>
                              <div
                                className="text-[0.65rem] space-y-1"
                                style={{ color: C.textMuted }}
                              >
                                <p className="font-semibold text-[#0b1a33]">Setup Instructions:</p>
                                <p>1. Open Authenticator app</p>
                                <p>2. Scan the QR code or manually enter key</p>
                                <p>3. Save settings before logging out</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </AdminCard>
            </>
          )}

          {/* ───────────────────────── 9. ADMIN ACCOUNT ───────────────────────── */}
          {tab === 'account' && (
            <AdminCard noPad>
              <AdminCardHeader icon={User} title="Admin Credentials" accent={C.blue} />
              <form onSubmit={handleUpdateProfile} className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label="Username / Email Address"
                    hint="Used for logging into the admin dashboard"
                  >
                    <input
                      type="email"
                      value={accountEmail}
                      onChange={(e) => setAccountEmail(e.target.value)}
                      required
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </Field>
                  <Field
                    label="Current Password"
                    hint="Required to verify and authorize any changes"
                  >
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd(!showPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7a90] hover:text-[#0b1a33] transition-colors"
                        aria-label={showPwd ? 'Hide password' : 'Show password'}
                      >
                        {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </Field>
                </div>

                <SectionDivider label="Change Password" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="New Password" hint="Leave blank to keep your current password">
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </div>
                  </Field>
                  <Field label="Confirm New Password">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </Field>
                </div>

                <div className="flex justify-end pt-2">
                  <PrimaryBtn type="submit" disabled={updatingAccount} icon={Save}>
                    {updatingAccount ? 'Updating Account...' : 'Update Credentials'}
                  </PrimaryBtn>
                </div>
              </form>
            </AdminCard>
          )}
        </div>

        {tab !== 'redirects' && tab !== 'account' && (
          <div className="flex justify-end">
            <PrimaryBtn onClick={handleSave} disabled={saving} icon={Save}>
              {saving ? 'Saving...' : 'Save Settings'}
            </PrimaryBtn>
          </div>
        )}

        {pickerKey && (
          <MediaLibraryPicker
            onClose={() => setPickerKey(null)}
            onSelect={(_url, item) => {
              // Store the relative URL so it works in any environment.
              set(pickerKey, item?.url || _url);
              setPickerKey(null);
            }}
          />
        )}
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}

/* ── small helpers ────────────────────────────────────────────────────────── */

function ImageField({
  value,
  onChange,
  onPick,
  aspect = 'square',
}: {
  value?: string;
  onChange: (v: string) => void;
  onPick: () => void;
  aspect?: 'square' | 'wide';
}) {
  const url = previewUrl(value);
  return (
    <div className="flex items-start gap-3">
      {/* Preview */}
      <div
        className="flex-shrink-0 rounded-xl overflow-hidden flex items-center justify-center"
        style={{
          width: aspect === 'wide' ? 120 : 56,
          height: aspect === 'wide' ? 63 : 56,
          background: 'rgba(26,60,120,0.064)',
          border: `1px solid ${C.border}`,
        }}
      >
        {url ? (
          <img
            src={url}
            alt=""
            className="w-full h-full object-contain"
            onError={(e) => ((e.target as HTMLImageElement).style.opacity = '0')}
          />
        ) : (
          <ImageIcon size={16} style={{ color: C.textMuted }} />
        )}
      </div>

      {/* Controls */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: 'rgba(26,86,192,0.15)',
              border: '1px solid rgba(26,86,192,0.3)',
              color: C.blue,
            }}
          >
            <Upload size={12} /> Pick from Media
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all hover:bg-[#1a3c78]/[0.14]"
              style={{ border: `1px solid ${C.border}`, color: C.textMuted }}
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} font-mono text-xs`}
          style={inputStyle}
          onFocus={inputFocus}
          onBlur={inputBlur}
          placeholder="/uploads/… or https://…"
        />
      </div>
    </div>
  );
}

function ColorField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#2776ea'}
        onChange={(e) => onChange(e.target.value)}
        className="w-9 h-9 rounded-lg cursor-pointer flex-shrink-0"
        style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
        aria-label="Pick color"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} font-mono`}
        style={inputStyle}
        onFocus={inputFocus}
        onBlur={inputBlur}
        placeholder="#2776ea"
      />
    </div>
  );
}

function Segmented({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { v: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div
      className="inline-flex p-1 rounded-lg"
      style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
    >
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className="px-3.5 py-1.5 rounded-md text-xs font-medium transition-all"
          style={
            value === o.v
              ? {
                  background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                  color: 'white',
                }
              : { color: C.textMuted }
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
