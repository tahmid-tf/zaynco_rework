import { Newspaper, Layers, Sparkles } from 'lucide-react';
import { Section, HeroFields, Repeater, Field } from '../editorParts';

export function ArticlesEditor({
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

      <Section title="Filter Tabs" icon={Layers} defaultOpen={false}>
        <Field label="Categories">
          <Repeater
            items={content?.filters || []}
            onChange={(v) => set('filters', v)}
            stringPlaceholder="Technology"
            addLabel="Add filter"
          />
        </Field>
      </Section>

      <Section title="Articles" icon={Newspaper} defaultOpen={false}>
        <Field label="Posts" hint="Content = one paragraph per list item">
          <Repeater
            items={content?.articles || []}
            onChange={(v) => set('articles', v)}
            itemNoun="Article"
            newItem={() => ({
              id: '',
              category: 'Technology',
              title: '',
              excerpt: '',
              content: [],
              date: '',
              readTime: '',
              authorName: '',
              authorRole: '',
              authorImg: '',
              image: '',
              accent: '#2776ea',
            })}
            fields={[
              { key: 'id', label: 'ID', placeholder: 'laravel-vs-node' },
              { key: 'category', label: 'Category', placeholder: 'Technology / Design / Strategy' },
              { key: 'accent', label: 'Accent', type: 'color' as const },
              { key: 'title', label: 'Title', fullWidth: true },
              { key: 'excerpt', label: 'Excerpt', type: 'textarea' as const, fullWidth: true },
              { key: 'image', label: 'Cover Image URL', fullWidth: true },
              { key: 'authorName', label: 'Author Name' },
              { key: 'authorRole', label: 'Author Role' },
              { key: 'authorImg', label: 'Author Image URL', fullWidth: true },
              { key: 'date', label: 'Date', placeholder: 'July 2, 2026' },
              { key: 'readTime', label: 'Read Time', placeholder: '5 min read' },
              {
                key: 'content',
                label: 'Body Paragraphs',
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
