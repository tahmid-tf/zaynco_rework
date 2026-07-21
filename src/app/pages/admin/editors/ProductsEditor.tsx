import { ShoppingBag, HelpCircle, Settings, Sparkles } from 'lucide-react';
import {
  Section,
  HeroFields,
  CTABlockFields,
  Repeater,
  RichText,
  Field,
  TextInput,
} from '../editorParts';

export function ProductsEditor({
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
        <HeroFields hero={content?.hero || {}} onChange={(v) => set('hero', v)} withAccent />
      </Section>

      <Section title="Value Props" icon={Sparkles} defaultOpen={false}>
        <Field label="Value Proposition Cards" hint="Icon = emoji or short text">
          <Repeater
            items={content?.value_props || []}
            onChange={(v) => set('value_props', v)}
            itemNoun="Value"
            newItem={() => ({ icon: '⚡', label: '', desc: '' })}
            fields={[
              { key: 'icon', label: 'Icon (emoji)', placeholder: '⚡' },
              { key: 'label', label: 'Label', placeholder: 'Fixed Scope' },
              { key: 'desc', label: 'Description', type: 'textarea', fullWidth: true },
            ]}
          />
        </Field>
      </Section>

      <Section title="Standard Includes" icon={Settings} defaultOpen={false}>
        <Field label="Items included in all packages">
          <Repeater
            items={content?.includes_list || []}
            onChange={(v) => set('includes_list', v)}
            stringPlaceholder="Dedicated project manager"
          />
        </Field>
      </Section>

      <Section title="Custom Quote Block" icon={Sparkles} defaultOpen={false}>
        <div className="space-y-4">
          <Field label="Label">
            <TextInput
              value={content?.custom?.label}
              onChange={(v) => set('custom', { ...content?.custom, label: v })}
            />
          </Field>
          <Field label="Heading">
            <TextInput
              value={content?.custom?.h2}
              onChange={(v) => set('custom', { ...content?.custom, h2: v })}
            />
          </Field>
          <Field label="Description">
            <RichText
              value={content?.custom?.desc || ''}
              onChange={(v) => set('custom', { ...content?.custom, desc: v })}
            />
          </Field>
          <Field label="Buttons">
            <Repeater
              items={content?.custom?.buttons || []}
              onChange={(v) => set('custom', { ...content?.custom, buttons: v })}
              itemNoun="Button"
              newItem={() => ({ label: '', url: '' })}
              fields={[
                { key: 'label', label: 'Label' },
                { key: 'url', label: 'URL', placeholder: '/contact' },
              ]}
            />
          </Field>
        </div>
      </Section>

      <Section title="FAQ" icon={HelpCircle} defaultOpen={false}>
        <Field label="Questions">
          <Repeater
            items={content?.faq || []}
            onChange={(v) => set('faq', v)}
            itemNoun="Question"
            newItem={() => ({ q: '', a: '' })}
            fields={[
              { key: 'q', label: 'Question', fullWidth: true },
              { key: 'a', label: 'Answer', type: 'richtext', fullWidth: true },
            ]}
          />
        </Field>
      </Section>

      <div
        className="px-4 py-3 rounded-xl text-xs"
        style={{
          background: 'rgba(39,118,234,0.06)',
          border: '1px solid rgba(39,118,234,0.2)',
          color: '#8B97B0',
        }}
      >
        ℹ️ Product package cards (name, price, features) are managed in <strong>Products</strong>,
        not here.
      </div>
    </>
  );
}
