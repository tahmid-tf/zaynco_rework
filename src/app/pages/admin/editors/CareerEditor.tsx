import { Briefcase, Sparkles, Users } from 'lucide-react';
import { Section, HeroFields, Repeater, RichText, Field, TextInput } from '../editorParts';

export function CareerEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} withAccent />
      </Section>

      <Section title="Perks & Culture" icon={Sparkles} defaultOpen={false}>
        <Field
          label="Perk Cards"
          hint="Icon = lucide name (e.g. Compass, Rocket, GraduationCap, Heart)"
        >
          <Repeater
            items={content?.perks || []}
            onChange={(v) => set('perks', v)}
            itemNoun="Perk"
            newItem={() => ({ icon: 'Compass', title: '', desc: '' })}
            fields={[
              { key: 'icon', label: 'Icon', type: 'icon' as const },
              { key: 'title', label: 'Title', placeholder: 'Cross-Border Culture' },
              { key: 'desc', label: 'Description', type: 'textarea' as const, fullWidth: true },
            ]}
          />
        </Field>
      </Section>

      <Section title="Open Positions" icon={Briefcase} defaultOpen={false}>
        <Field label="Roles">
          <Repeater
            items={content?.roles || []}
            onChange={(v) => set('roles', v)}
            itemNoun="Role"
            newItem={() => ({
              id: '',
              title: '',
              department: '',
              location: '',
              salary: '',
              summary: '',
              responsibilities: [],
              requirements: [],
            })}
            fields={[
              { key: 'id', label: 'ID', placeholder: 'fs-engineer' },
              { key: 'title', label: 'Title', placeholder: 'Senior Full-Stack Engineer' },
              { key: 'department', label: 'Department', placeholder: 'Engineering' },
              { key: 'location', label: 'Location', placeholder: 'Dhaka Hub (Hybrid)' },
              {
                key: 'salary',
                label: 'Salary',
                placeholder: 'BDT 150k - 250k / month',
                fullWidth: true,
              },
              { key: 'summary', label: 'Summary', type: 'richtext' as const, fullWidth: true },
              {
                key: 'responsibilities',
                label: 'Responsibilities',
                type: 'stringlist' as const,
                fullWidth: true,
              },
              {
                key: 'requirements',
                label: 'Requirements',
                type: 'stringlist' as const,
                fullWidth: true,
              },
            ]}
          />
        </Field>
      </Section>

      <Section title="Culture (Legacy)" icon={Users} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Section Headline">
            <TextInput
              value={content?.culture?.headline}
              onChange={(v) => set('culture', { ...content?.culture, headline: v })}
            />
          </Field>
          <Field label="Culture Points">
            <Repeater
              items={content?.culture?.points || []}
              onChange={(v) => set('culture', { ...content?.culture, points: v })}
              itemNoun="Point"
              newItem={() => ({ title: '', desc: '' })}
              fields={[
                { key: 'title', label: 'Title' },
                { key: 'desc', label: 'Description', type: 'textarea' as const, fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>
    </>
  );
}
