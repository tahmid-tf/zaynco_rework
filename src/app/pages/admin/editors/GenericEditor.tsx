import { Sparkles, Code2 } from 'lucide-react';
import { Section, HeroFields, Field, TextArea, C } from '../editorParts';

export function GenericEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} />
      </Section>
      <Section title="Raw JSON (Advanced)" icon={Code2} defaultOpen={false}>
        <Field label="Content JSON" hint="Edit raw JSON for full control over this page's content">
          <TextArea
            value={JSON.stringify(content, null, 2)}
            onChange={(v) => {
              try {
                onChange(JSON.parse(v));
              } catch {
                /* ignore invalid while typing */
              }
            }}
            rows={14}
            mono
          />
        </Field>
        <p className="text-[0.68rem] mt-2" style={{ color: C.textMuted }}>
          Changes apply when the JSON is valid. Invalid JSON is ignored until corrected.
        </p>
      </Section>
    </>
  );
}
