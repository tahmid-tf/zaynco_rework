import { Layers, Sparkles } from 'lucide-react';
import { Section, HeroFields, CTABlockFields, Repeater, Field, TextInput } from '../editorParts';

export function ServicesEditor({
  content,
  onChange,
}: {
  content: any;
  onChange: (v: any) => void;
}) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} />
      </Section>

      <Section title="Filter Tabs" icon={Layers} defaultOpen={false}>
        <Field
          label="Categories"
          hint="Filter chips shown above the grid (e.g. All, Development, Design)"
        >
          <Repeater
            items={content?.filters || []}
            onChange={(v) => set('filters', v)}
            stringPlaceholder="Development"
            addLabel="Add filter"
          />
        </Field>
      </Section>

      <Section title="Bottom CTA" icon={Sparkles} defaultOpen={false}>
        <CTABlockFields cta={content?.cta || {}} onChange={(v) => set('cta', v)} />
      </Section>

      <div
        className="px-4 py-3 rounded-xl text-xs"
        style={{
          background: 'rgba(39,118,234,0.06)',
          border: '1px solid rgba(39,118,234,0.2)',
          color: '#8B97B0',
        }}
      >
        ℹ️ The 8 service cards on the live page are managed as structured data. Their titles,
        descriptions, icons and feature lists are not editable from this page chrome editor.
      </div>
    </>
  );
}
