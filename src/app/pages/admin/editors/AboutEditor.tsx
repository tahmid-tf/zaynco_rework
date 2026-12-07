import { Sparkles, Shield, Users, MapPin, Award, Heart, Globe2 } from 'lucide-react';
import {
  Section,
  HeroFields,
  CTABlockFields,
  StatListEditor,
  Repeater,
  TextArea,
  Field,
  TextInput,
} from '../editorParts';

export function AboutEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });

  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} />
      </Section>

      <Section title="Credentials Card" icon={Shield} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Title">
            <TextInput
              value={content?.credentials?.title}
              onChange={(v) => set('credentials', { ...content?.credentials, title: v })}
            />
          </Field>
          <Field label="Description">
            <TextArea
              value={content?.credentials?.desc}
              onChange={(v) => set('credentials', { ...content?.credentials, desc: v })}
              rows={2}
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Button Label">
              <TextInput
                value={content?.credentials?.button_label}
                onChange={(v) => set('credentials', { ...content?.credentials, button_label: v })}
              />
            </Field>
            <Field label="Button URL">
              <TextInput
                value={content?.credentials?.button_url}
                onChange={(v) => set('credentials', { ...content?.credentials, button_url: v })}
                placeholder="/profile"
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Stats" icon={Award} defaultOpen={false}>
        <StatListEditor stats={content?.stats || []} onChange={(v) => set('stats', v)} />
      </Section>

      <Section title="Values" icon={Heart} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.values?.label}
                onChange={(v) => set('values', { ...content?.values, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.values?.h2}
                onChange={(v) => set('values', { ...content?.values, h2: v })}
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextArea
              value={content?.values?.intro}
              onChange={(v) => set('values', { ...content?.values, intro: v })}
              rows={2}
            />
          </Field>
          <Field label="Value Items">
            <Repeater
              items={content?.values?.items || []}
              onChange={(v) => set('values', { ...content?.values, items: v })}
              itemNoun="Value"
              newItem={() => ({ title: '', desc: '' })}
              fields={[
                { key: 'title', label: 'Title' },
                { key: 'desc', label: 'Description', type: 'textarea', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Our Story / Timeline" icon={Award} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.story?.label}
                onChange={(v) => set('story', { ...content?.story, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.story?.h2}
                onChange={(v) => set('story', { ...content?.story, h2: v })}
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextArea
              value={content?.story?.intro}
              onChange={(v) => set('story', { ...content?.story, intro: v })}
              rows={2}
            />
          </Field>
          <Field label="Metric Chips">
            <Repeater
              items={content?.story?.metric_chips || []}
              onChange={(v) => set('story', { ...content?.story, metric_chips: v })}
              itemNoun="Chip"
              newItem={() => ({ value: '', label: '' })}
              fields={[
                { key: 'value', label: 'Value', placeholder: '2018' },
                { key: 'label', label: 'Label', placeholder: 'Founding roots' },
              ]}
            />
          </Field>
          <Field label="Timeline Phases">
            <Repeater
              items={content?.story?.timeline || []}
              onChange={(v) => set('story', { ...content?.story, timeline: v })}
              itemNoun="Phase"
              newItem={() => ({ phase: '', title: '', desc: '', icon: 'Award' })}
              fields={[
                { key: 'phase', label: 'Phase', placeholder: 'Phase 01' },
                { key: 'icon', label: 'Icon', type: 'icon' },
                { key: 'title', label: 'Title', fullWidth: true },
                { key: 'desc', label: 'Description', type: 'richtext', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Team Members" icon={Users} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.team?.label}
                onChange={(v) => set('team', { ...content?.team, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.team?.h2}
                onChange={(v) => set('team', { ...content?.team, h2: v })}
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextArea
              value={content?.team?.intro}
              onChange={(v) => set('team', { ...content?.team, intro: v })}
              rows={2}
            />
          </Field>
          <Field label="Members">
            <Repeater
              items={content?.team?.members || []}
              onChange={(v) => set('team', { ...content?.team, members: v })}
              itemNoun="Member"
              newItem={() => ({ name: '', role: '', bio: '', img: '', location: '' })}
              fields={[
                { key: 'name', label: 'Name', placeholder: 'Nakib Uz Zaman' },
                { key: 'role', label: 'Role', placeholder: 'Founder & CEO' },
                { key: 'location', label: 'Location', placeholder: 'Dhaka Hub' },
                { key: 'img', label: 'Photo', type: 'image', fullWidth: true },
                { key: 'bio', label: 'Bio', type: 'textarea', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Global Offices" icon={MapPin} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.offices?.label}
                onChange={(v) => set('offices', { ...content?.offices, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.offices?.h2}
                onChange={(v) => set('offices', { ...content?.offices, h2: v })}
              />
            </Field>
          </div>
          <Field label="Description">
            <TextArea
              value={content?.offices?.desc}
              onChange={(v) => set('offices', { ...content?.offices, desc: v })}
              rows={2}
            />
          </Field>
          <Field label="Feature Points">
            <Repeater
              items={content?.offices?.points || []}
              onChange={(v) => set('offices', { ...content?.offices, points: v })}
              stringPlaceholder="Continuous 18h client support coverage"
            />
          </Field>
          <Field label="Offices">
            <Repeater
              items={content?.offices?.items || []}
              onChange={(v) => set('offices', { ...content?.offices, items: v })}
              itemNoun="Office"
              newItem={() => ({
                city: '',
                type: '',
                address: '',
                timezone: '',
                email: '',
                accent: '#1a56c0',
              })}
              fields={[
                { key: 'city', label: 'City', placeholder: 'Dhaka, Bangladesh' },
                { key: 'type', label: 'Type', placeholder: 'HQ & Engineering Hub' },
                { key: 'accent', label: 'Accent', type: 'color' },
                { key: 'address', label: 'Address', fullWidth: true },
                {
                  key: 'timezone',
                  label: 'Hours / Timezone',
                  fullWidth: true,
                  placeholder: 'GMT+6 (9:00 AM - 6:00 PM CET)',
                },
                { key: 'email', label: 'Email', placeholder: 'hello@zaynco.com' },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Countries We Worked In" icon={Globe2} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.countries?.label}
                onChange={(v) => set('countries', { ...content?.countries, label: v })}
                placeholder="Global Footprint"
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.countries?.h2}
                onChange={(v) => set('countries', { ...content?.countries, h2: v })}
                placeholder="Countries We Worked In"
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextInput
              value={content?.countries?.intro}
              onChange={(v) => set('countries', { ...content?.countries, intro: v })}
              placeholder="Delivering high-performance software engineering across international borders."
            />
          </Field>
          <Field label="Country List">
            <Repeater
              items={content?.countries?.items || []}
              onChange={(v) => set('countries', { ...content?.countries, items: v })}
              itemNoun="Country"
              newItem={() => ({ name: '', flag: '' })}
              fields={[
                { key: 'name', label: 'Country Name', placeholder: 'Canada' },
                {
                  key: 'flag',
                  label: 'Flag / Image',
                  type: 'image',
                  placeholder: 'https://flagcdn.com/w160/ca.png',
                  fullWidth: true,
                },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="CTA Section" icon={Sparkles} defaultOpen={false}>
        <CTABlockFields cta={content?.cta || {}} onChange={(v) => set('cta', v)} />
      </Section>
    </>
  );
}
