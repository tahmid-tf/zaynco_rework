import { Megaphone, Rocket, Layers, Cpu, Phone, Target, Globe2 } from 'lucide-react';
import {
  Section,
  HeroFields,
  CTABlockFields,
  StatListEditor,
  Repeater,
  RichText,
  TextArea,
  Field,
  TextInput,
  NumberInput,
} from '../editorParts';

export function HomeEditor({ content, onChange }: { content: any; onChange: (v: any) => void }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });
  const hero = content?.hero || {};
  const setHero = (patch: Record<string, any>) => set('hero', { ...hero, ...patch });

  return (
    <>
      <Section title="Hero Section" icon={Rocket}>
        <HeroFields hero={hero} onChange={(v) => set('hero', v)} />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Primary CTA Label">
            <TextInput
              value={hero.cta_primary?.label}
              onChange={(v) => setHero({ cta_primary: { ...hero.cta_primary, label: v } })}
            />
          </Field>
          <Field label="Primary CTA URL">
            <TextInput
              value={hero.cta_primary?.url}
              onChange={(v) => setHero({ cta_primary: { ...hero.cta_primary, url: v } })}
              placeholder="/services"
            />
          </Field>
          <Field label="Secondary CTA Label">
            <TextInput
              value={hero.cta_secondary?.label}
              onChange={(v) => setHero({ cta_secondary: { ...hero.cta_secondary, label: v } })}
            />
          </Field>
          <Field label="Secondary CTA URL">
            <TextInput
              value={hero.cta_secondary?.url}
              onChange={(v) => setHero({ cta_secondary: { ...hero.cta_secondary, url: v } })}
              placeholder="/products"
            />
          </Field>
          <Field label="Video Poster Image">
            <TextInput
              value={hero.poster}
              onChange={(v) => setHero({ poster: v })}
              placeholder="/hero-poster.jpg"
            />
          </Field>
        </div>
        <div className="mt-6 border-t border-[#1a3c78]/[0.08] pt-6 space-y-4">
          <h4 className="text-xs font-semibold text-[#0b1a33] uppercase tracking-wider">
            Rotating Headlines Config
          </h4>
          <div className="grid grid-cols-1 gap-4">
            <Field label="Rotation Interval (milliseconds)">
              <NumberInput
                value={hero.rotation_interval ?? 5000}
                onChange={(v) => setHero({ rotation_interval: v })}
                placeholder="5000"
              />
            </Field>
            <Field label="Rotating Headlines">
              <Repeater
                items={hero.rotating_lines || []}
                onChange={(v) => setHero({ rotating_lines: v })}
                itemNoun="Rotating Line"
                newItem={() => ({
                  text: '',
                  gradient: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)',
                })}
                fields={[
                  { key: 'text', label: 'Headline Text', placeholder: 'Systems That Scale.' },
                  {
                    key: 'gradient',
                    label: 'CSS Gradient',
                    placeholder: 'linear-gradient(135deg, #2776ea 0%, #00E8FF 100%)',
                    fullWidth: true,
                  },
                ]}
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Services Preview" icon={Megaphone} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Label">
            <TextInput
              value={content?.services_preview?.label}
              onChange={(v) => set('services_preview', { ...content?.services_preview, label: v })}
            />
          </Field>
          <Field label="Headline Lines" hint="One per line">
            <TextArea
              value={(content?.services_preview?.h2_lines || []).join('\n')}
              onChange={(v) =>
                set('services_preview', { ...content?.services_preview, h2_lines: v.split('\n') })
              }
              rows={2}
            />
          </Field>
          <Field label="Description">
            <TextArea
              value={content?.services_preview?.desc}
              onChange={(v) => set('services_preview', { ...content?.services_preview, desc: v })}
              rows={2}
            />
          </Field>
          <Field label="Link Label">
            <TextInput
              value={content?.services_preview?.link_label}
              onChange={(v) =>
                set('services_preview', { ...content?.services_preview, link_label: v })
              }
            />
          </Field>
        </div>
      </Section>

      <Section title="About Section" icon={Layers} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Label">
            <TextInput
              value={content?.about?.label}
              onChange={(v) => set('about', { ...content?.about, label: v })}
            />
          </Field>
          <Field label="Headline Lines" hint="One per line">
            <TextArea
              value={(content?.about?.h2_lines || []).join('\n')}
              onChange={(v) => set('about', { ...content?.about, h2_lines: v.split('\n') })}
              rows={2}
            />
          </Field>
          <Field label="Paragraph 1">
            <RichText
              value={content?.about?.p1 || ''}
              onChange={(v) => set('about', { ...content?.about, p1: v })}
            />
          </Field>
          <Field label="Paragraph 2">
            <RichText
              value={content?.about?.p2 || ''}
              onChange={(v) => set('about', { ...content?.about, p2: v })}
            />
          </Field>
          <Field label="Value Chips">
            <Repeater
              items={content?.about?.value_chips || []}
              onChange={(v) => set('about', { ...content?.about, value_chips: v })}
              stringPlaceholder="Transparency"
            />
          </Field>
          <Field label="Image">
            <TextInput
              value={content?.about?.image}
              onChange={(v) => set('about', { ...content?.about, image: v })}
              placeholder="/img/home-about.webp"
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Card Title">
              <TextInput
                value={content?.about?.card?.title}
                onChange={(v) =>
                  set('about', { ...content?.about, card: { ...content?.about?.card, title: v } })
                }
              />
            </Field>
            <Field label="Card Subtitle">
              <TextInput
                value={content?.about?.card?.sub}
                onChange={(v) =>
                  set('about', { ...content?.about, card: { ...content?.about?.card, sub: v } })
                }
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Stats" icon={Cpu} defaultOpen={false}>
        <StatListEditor stats={content?.stats || []} onChange={(v) => set('stats', v)} />
      </Section>

      <Section title="Process Section" icon={Target} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Label">
            <TextInput
              value={content?.process?.label}
              onChange={(v) => set('process', { ...content?.process, label: v })}
            />
          </Field>
          <Field label="Headline Lines" hint="One per line">
            <TextArea
              value={(content?.process?.h2_lines || []).join('\n')}
              onChange={(v) => set('process', { ...content?.process, h2_lines: v.split('\n') })}
              rows={2}
            />
          </Field>
          <Field label="Description">
            <TextArea
              value={content?.process?.desc}
              onChange={(v) => set('process', { ...content?.process, desc: v })}
              rows={2}
            />
          </Field>
          <Field label="Steps">
            <Repeater
              items={content?.process?.steps || []}
              onChange={(v) => set('process', { ...content?.process, steps: v })}
              itemNoun="Step"
              newItem={() => ({ num: '', title: '', desc: '' })}
              fields={[
                { key: 'num', label: 'Number', placeholder: '01' },
                { key: 'title', label: 'Title', placeholder: 'Discovery' },
                { key: 'desc', label: 'Description', type: 'textarea', fullWidth: true },
              ]}
            />
          </Field>
          <Field label="Execution Principles">
            <Repeater
              items={content?.process?.principles || []}
              onChange={(v) => set('process', { ...content?.process, principles: v })}
              itemNoun="Principle"
              newItem={() => ({ title: '', desc: '' })}
              fields={[
                { key: 'title', label: 'Title' },
                { key: 'desc', label: 'Description', type: 'textarea', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Technology Stack" icon={Cpu} defaultOpen={false}>
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
          style={{
            background: 'rgba(26,86,192,0.07)',
            border: '1px solid rgba(26,86,192,0.15)',
            color: '#4b5a71',
          }}
        >
          <Cpu size={14} style={{ color: '#1a56c0', flexShrink: 0 }} />
          Tech items + logos are now managed in a dedicated section:{' '}
          <a href="/bossman/tech-stack" style={{ color: '#1a56c0', textDecoration: 'underline' }}>
            Tech Stack →
          </a>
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
                { key: 'flag', label: 'Flag / Image', type: 'image', placeholder: 'https://flagcdn.com/w160/ca.png', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="Bottom CTA" icon={Megaphone} defaultOpen={false}>
        <CTABlockFields cta={content?.cta || {}} onChange={(v) => set('cta', v)} />
      </Section>

      <Section title="Contact Section" icon={Phone} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Label">
            <TextInput
              value={content?.contact?.label}
              onChange={(v) => set('contact', { ...content?.contact, label: v })}
            />
          </Field>
          <Field label="Heading">
            <TextInput
              value={content?.contact?.h2}
              onChange={(v) => set('contact', { ...content?.contact, h2: v })}
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Brief Link Label">
              <TextInput
                value={content?.contact?.brief_link?.label}
                onChange={(v) =>
                  set('contact', {
                    ...content?.contact,
                    brief_link: { ...content?.contact?.brief_link, label: v },
                  })
                }
              />
            </Field>
            <Field label="Brief Link URL">
              <TextInput
                value={content?.contact?.brief_link?.url}
                onChange={(v) =>
                  set('contact', {
                    ...content?.contact,
                    brief_link: { ...content?.contact?.brief_link, url: v },
                  })
                }
              />
            </Field>
            <Field label="Phone">
              <TextInput
                value={content?.contact?.phone}
                onChange={(v) => set('contact', { ...content?.contact, phone: v })}
              />
            </Field>
            <Field label="Email">
              <TextInput
                value={content?.contact?.email}
                onChange={(v) => set('contact', { ...content?.contact, email: v })}
              />
            </Field>
            <Field label="Image">
              <TextInput
                value={content?.contact?.image}
                onChange={(v) => set('contact', { ...content?.contact, image: v })}
                placeholder="/img/home-contact.webp"
              />
            </Field>
          </div>
          <Field label="Offices">
            <Repeater
              items={content?.contact?.offices || []}
              onChange={(v) => set('contact', { ...content?.contact, offices: v })}
              itemNoun="Office"
              newItem={() => ({ h: '', a: '' })}
              fields={[
                { key: 'h', label: 'Heading', placeholder: 'Bangladesh HQ' },
                { key: 'a', label: 'Address', type: 'textarea', fullWidth: true },
              ]}
            />
          </Field>
        </div>
      </Section>
    </>
  );
}
