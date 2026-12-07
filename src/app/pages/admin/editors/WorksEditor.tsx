import { Layers, Trophy, Sparkles } from 'lucide-react';
import { Section, HeroFields, Repeater, RichText, Field } from '../editorParts';

export function WorksEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} withAccent />
      </Section>

      <Section title="Filter Tabs" icon={Layers} defaultOpen={false}>
        <Field label="Categories">
          <Repeater
            items={content?.filters || []}
            onChange={(v) => set('filters', v)}
            stringPlaceholder="Web"
            addLabel="Add filter"
          />
        </Field>
      </Section>

      <Section title="Case Studies" icon={Trophy} defaultOpen={false}>
        <Field label="Projects">
          <Repeater
            items={content?.case_studies || []}
            onChange={(v) => set('case_studies', v)}
            itemNoun="Case Study"
            newItem={() => ({
              id: '',
              category: 'Web',
              title: '',
              client: '',
              tagline: '',
              image: '',
              accent: '#1a56c0',
              metrics: [],
              challenge: '',
              solution: '',
              outcomes: [],
              techUsed: [],
            })}
            fields={[
              { key: 'id', label: 'ID', placeholder: 'claris' },
              { key: 'category', label: 'Category', placeholder: 'Web / Mobile / IoT / UI-UX' },
              { key: 'accent', label: 'Accent', type: 'color' as const },
              { key: 'title', label: 'Title', fullWidth: true },
              { key: 'client', label: 'Client', placeholder: 'Claris Inc, USA' },
              { key: 'image', label: 'Image URL', fullWidth: true },
              { key: 'tagline', label: 'Tagline', type: 'textarea' as const, fullWidth: true },
              { key: 'challenge', label: 'Challenge', type: 'richtext' as const, fullWidth: true },
              { key: 'solution', label: 'Solution', type: 'richtext' as const, fullWidth: true },
              { key: 'metrics', label: 'Metrics', type: 'stringlist' as const, fullWidth: true },
              { key: 'outcomes', label: 'Outcomes', type: 'stringlist' as const, fullWidth: true },
              {
                key: 'techUsed',
                label: 'Technologies',
                type: 'stringlist' as const,
                fullWidth: true,
              },
            ]}
          />
        </Field>
      </Section>
    </>
  );
}
