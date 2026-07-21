import { FileText, Scale, Calendar } from 'lucide-react';
import { Section, Repeater, Field, TextInput, NumberInput } from '../editorParts';

export function LegalEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Scale}>
        <Field label="Label (eyebrow)">
          <TextInput
            value={content?.hero?.label}
            onChange={(v) => set('hero', { ...content?.hero, label: v })}
            placeholder="Compliance"
          />
        </Field>
        <div className="mt-4 grid grid-cols-1 gap-4">
          <Field label="Title Lines" hint="One per line">
            <TextInput
              value={(content?.hero?.title_lines || []).join(' / ')}
              onChange={(v) => set('hero', { ...content?.hero, title_lines: v.split(' / ') })}
              placeholder="Privacy & Data / Frameworks"
            />
          </Field>
          <Field label="Subtitle">
            <TextInput
              value={content?.hero?.subtitle}
              onChange={(v) => set('hero', { ...content?.hero, subtitle: v })}
            />
          </Field>
        </div>
      </Section>

      <Section title="Meta" icon={Calendar}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Last Updated">
            <TextInput
              value={content?.last_updated}
              onChange={(v) => set('last_updated', v)}
              placeholder="2026-01-01"
            />
          </Field>
        </div>
      </Section>

      <Section title="Sections" icon={FileText} defaultOpen={false}>
        <Field
          label="Content Sections"
          hint="Body supports rich text (headings, lists, bold, links)"
        >
          <Repeater
            items={content?.sections || []}
            onChange={(v) => set('sections', v)}
            itemNoun="Section"
            newItem={() => ({ index: 1, title: '', body: '' })}
            fields={[
              { key: 'index', label: 'Number', type: 'number' as const },
              {
                key: 'title',
                label: 'Title',
                fullWidth: true,
                placeholder: '1. Operational Scope',
              },
              {
                key: 'body',
                label: 'Body (rich text)',
                type: 'richtext' as const,
                fullWidth: true,
              },
            ]}
          />
        </Field>
      </Section>
    </>
  );
}
