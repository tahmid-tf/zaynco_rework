import { ExternalLink, Building2, Image as ImageIcon, Sparkles, Handshake } from 'lucide-react';
import { Section, HeroFields, CTABlockFields, Repeater, Field, TextInput } from '../editorParts';

export function ProfileEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  return (
    <>
      <Section title="Hero Section" icon={Sparkles}>
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} withAccent />
      </Section>

      <Section title="Canva Embed" icon={ExternalLink} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Embed URL" hint="iframe src for the interactive profile">
            <TextInput
              value={content?.embed?.url}
              onChange={(v) => set('embed', { ...content?.embed, url: v })}
              placeholder="https://www.canva.com/design/…/view?embed"
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Credit Label">
              <TextInput
                value={content?.embed?.credit_label}
                onChange={(v) => set('embed', { ...content?.embed, credit_label: v })}
                placeholder="Zaynco Company Profile"
              />
            </Field>
            <Field label="Open in Canva URL">
              <TextInput
                value={content?.embed?.canva_url}
                onChange={(v) => set('embed', { ...content?.embed, canva_url: v })}
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Project Works" icon={ImageIcon} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.portfolio?.label}
                onChange={(v) => set('portfolio', { ...content?.portfolio, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.portfolio?.h2}
                onChange={(v) => set('portfolio', { ...content?.portfolio, h2: v })}
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextInput
              value={content?.portfolio?.intro}
              onChange={(v) => set('portfolio', { ...content?.portfolio, intro: v })}
            />
          </Field>
          <Field label="Portfolio Items">
            <Repeater
              items={content?.portfolio?.items || []}
              onChange={(v) => set('portfolio', { ...content?.portfolio, items: v })}
              itemNoun="Item"
              newItem={() => ({ name: '', img: '' })}
              fields={[
                { key: 'name', label: 'Name', fullWidth: true },
                { key: 'img', label: 'Image', type: 'image', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Client Logos" icon={Building2} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.clients?.label}
                onChange={(v) => set('clients', { ...content?.clients, label: v })}
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.clients?.h2}
                onChange={(v) => set('clients', { ...content?.clients, h2: v })}
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextInput
              value={content?.clients?.intro}
              onChange={(v) => set('clients', { ...content?.clients, intro: v })}
            />
          </Field>
          <Field label="Clients">
            <Repeater
              items={content?.clients?.items || []}
              onChange={(v) => set('clients', { ...content?.clients, items: v })}
              itemNoun="Client"
              newItem={() => ({ name: '', logo: '' })}
              fields={[
                { key: 'name', label: 'Name', fullWidth: true },
                { key: 'logo', label: 'Logo', type: 'image', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Partner Logos" icon={Handshake} defaultOpen={false}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Label">
              <TextInput
                value={content?.partners?.label}
                onChange={(v) => set('partners', { ...content?.partners, label: v })}
                placeholder="Strategic Ecosystem"
              />
            </Field>
            <Field label="Heading">
              <TextInput
                value={content?.partners?.h2}
                onChange={(v) => set('partners', { ...content?.partners, h2: v })}
                placeholder="Our Partners"
              />
            </Field>
          </div>
          <Field label="Intro">
            <TextInput
              value={content?.partners?.intro}
              onChange={(v) => set('partners', { ...content?.partners, intro: v })}
              placeholder="We collaborate with global technology providers, cloud platforms, and innovation alliances."
            />
          </Field>
          <Field label="Partners">
            <Repeater
              items={content?.partners?.items || []}
              onChange={(v) => set('partners', { ...content?.partners, items: v })}
              itemNoun="Partner"
              newItem={() => ({ name: '', logo: '' })}
              fields={[
                { key: 'name', label: 'Name', fullWidth: true },
                { key: 'logo', label: 'Logo', type: 'image', fullWidth: true },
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
