import { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
} from 'lucide-react';
import { C, inputStyle } from './_adminUI';
import './RichText.css';

export interface RichTextProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** Compact height for short fields (e.g. one-paragraph bios). */
  compact?: boolean;
}

interface ToolBtn {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  run: () => void;
}

export function RichText({ value, onChange, placeholder, compact }: RichTextProps) {
  // Ref breaks the re-init loop: only resync from parent when the value is
  // an EXTERNAL change (load/reset), never our own keystrokes → no cursor jump.
  const lastEmitted = useRef<string>(value);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: placeholder || 'Write here…' }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmitted.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    if (editor && value !== lastEmitted.current) {
      lastEmitted.current = value;
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  // Tiptap v2 requires editor unmount cleanup; v3's useEditor handles it, but
  // guard against the not-ready state.
  if (!editor) {
    return <div className="rounded-xl" style={{ ...inputStyle, minHeight: compact ? 80 : 120 }} />;
  }

  const promptLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Link URL', prev || 'https://');
    if (url === null) return; // cancelled
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const tools: ToolBtn[] = [
    {
      icon: Bold,
      label: 'Bold',
      active: editor.isActive('bold'),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      icon: Italic,
      label: 'Italic',
      active: editor.isActive('italic'),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      icon: UnderlineIcon,
      label: 'Underline',
      active: editor.isActive('underline'),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      icon: Strikethrough,
      label: 'Strikethrough',
      active: editor.isActive('strike'),
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      icon: Heading2,
      label: 'Heading 2',
      active: editor.isActive('heading', { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      icon: Heading3,
      label: 'Heading 3',
      active: editor.isActive('heading', { level: 3 }),
      run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      icon: List,
      label: 'Bullet list',
      active: editor.isActive('bulletList'),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      icon: ListOrdered,
      label: 'Numbered list',
      active: editor.isActive('orderedList'),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      icon: Quote,
      label: 'Quote',
      active: editor.isActive('blockquote'),
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
    { icon: Link2, label: 'Link', active: editor.isActive('link'), run: promptLink },
    {
      icon: AlignLeft,
      label: 'Align left',
      active: editor.isActive({ textAlign: 'left' }),
      run: () => editor.chain().focus().setTextAlign('left').run(),
    },
    {
      icon: AlignCenter,
      label: 'Align center',
      active: editor.isActive({ textAlign: 'center' }),
      run: () => editor.chain().focus().setTextAlign('center').run(),
    },
    {
      icon: AlignRight,
      label: 'Align right',
      active: editor.isActive({ textAlign: 'right' }),
      run: () => editor.chain().focus().setTextAlign('right').run(),
    },
    { icon: Undo2, label: 'Undo', run: () => editor.chain().focus().undo().run() },
    { icon: Redo2, label: 'Redo', run: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div className="rounded-xl overflow-hidden" style={inputStyle}>
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center gap-0.5 px-2 py-1.5"
        style={{
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.02)',
        }}
      >
        {tools.map((t, i) => {
          const Icon = t.icon;
          return (
            <button
              key={i}
              type="button"
              title={t.label}
              aria-label={t.label}
              onMouseDown={(e) => {
                e.preventDefault();
                t.run();
              }}
              className="w-7 h-7 flex items-center justify-center rounded-md transition-all"
              style={{
                color: t.active ? '#fff' : C.textMuted,
                background: t.active ? 'rgba(39,118,234,0.2)' : 'transparent',
                border: `1px solid ${t.active ? 'rgba(39,118,234,0.4)' : 'transparent'}`,
              }}
              onMouseEnter={(e) => {
                if (!t.active)
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)';
              }}
              onMouseLeave={(e) => {
                if (!t.active) (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <Icon size={14} />
            </button>
          );
        })}
      </div>
      <EditorContent editor={editor} className="tiptap-admin" />
    </div>
  );
}
