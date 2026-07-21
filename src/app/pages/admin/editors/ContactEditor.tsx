import { Phone, MapPin, Sparkles } from 'lucide-react';
import { Section, HeroFields, Repeater, Field, TextInput, NumberInput } from '../editorParts';

export function ContactEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} withAccent />
      </Section>

      <Section title="Office Cards" icon={MapPin} defaultOpen={false}>
        <Field label="Offices" hint="timezone_offset = UTC offset in hours (Dhaka 6, Vilnius 3)">
          <Repeater
            items={content?.offices || []}
            onChange={(v) => set('offices', v)}
            itemNoun="Office"
            newItem={() => ({ name: '', address: '', hours: '', email: '', timezone_offset: 6 })}
            fields={[
              { key: 'name', label: 'Name', placeholder: 'Dhaka, BD (HQ)' },
              { key: 'timezone_offset', label: 'UTC Offset', type: 'number' as const },
              { key: 'address', label: 'Address', fullWidth: true },
              {
                key: 'hours',
                label: 'Hours',
                fullWidth: true,
                placeholder: 'GMT+6 (9:00 AM - 6:00 PM)',
              },
              { key: 'email', label: 'Email', placeholder: 'hello@zaynco.com' },
            ]}
          />
        </Field>
      </Section>

      <Section title="Direct Inquiries" icon={Phone} defaultOpen={false}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Phone">
            <TextInput
              value={content?.direct?.phone}
              onChange={(v) => set('direct', { ...content?.direct, phone: v })}
              placeholder="+880 1701-754390"
            />
          </Field>
          <Field label="Email">
            <TextInput
              value={content?.direct?.email}
              onChange={(v) => set('direct', { ...content?.direct, email: v })}
              placeholder="hello@zaynco.com"
            />
          </Field>
        </div>
      </Section>
    </>
  );
}
