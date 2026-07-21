import { ClipboardList } from 'lucide-react';
import { Section, HeroFields } from '../editorParts';

export function OnboardingEditor({
  content,
  onChange,
}: {
  content: any;
  onChange: (v: any) => void;
}) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={ClipboardList}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} />
      </Section>
      <div
        className="px-4 py-3 rounded-xl text-xs"
        style={{
          background: 'rgba(39,118,234,0.06)',
          border: '1px solid rgba(39,118,234,0.2)',
          color: '#8B97B0',
        }}
      >
        ℹ️ This page is a multi-step project-brief wizard. Only the hero text is editable here; the
        wizard step options are structural and handled separately.
      </div>
    </>
  );
}
