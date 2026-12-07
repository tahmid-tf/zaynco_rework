import { useState, useEffect } from 'react';
import { Layers, Newspaper, Briefcase, Cpu, Trash2, Edit2, Plus, Check, X } from 'lucide-react';

const C = {
  bg: '#f5f8fc',
  card: '#ffffff',
  border: 'rgba(26, 60, 120, 0.128)',
  text: '#0b1a33',
  muted: '#4b5a71',
  primary: '#1a56c0',
  success: '#047857',
  error: '#be123c',
};

type SectionType = 'services' | 'articles' | 'works' | 'tech_stacks';

interface Category {
  id: string;
  section: SectionType;
  name: string;
  slug: string;
}

export function AdminCategories() {
  const [activeTab, setActiveTab] = useState<SectionType>('services');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Form states (Add)
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');

  // Form states (Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingSlug, setEditingSlug] = useState('');

  const token = localStorage.getItem('bossman_token');

  // Load categories
  const loadCategories = async (section: SectionType) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/categories/admin/${section}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load categories');
      const data = (await res.json()) as Category[];
      setCategories(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories(activeTab);
  }, [activeTab]);

  // Handle auto-slug generation
  const handleNameChange = (val: string, mode: 'new' | 'edit') => {
    const slugified = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (mode === 'new') {
      setNewName(val);
      setNewSlug(slugified);
    } else {
      setEditingName(val);
      setEditingSlug(slugified);
    }
  };

  // Add Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSlug) return;
    try {
      const res = await fetch('/api/categories/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ section: activeTab, name: newName, slug: newSlug }),
      });
      if (!res.ok) throw new Error('Failed to add category');
      setNewName('');
      setNewSlug('');
      loadCategories(activeTab);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Start Edit
  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditingName(cat.name);
    setEditingSlug(cat.slug);
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingSlug('');
  };

  // Save Edit
  const saveEdit = async (id: string) => {
    if (!editingName || !editingSlug) return;
    try {
      const res = await fetch(`/api/categories/admin/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: editingName, slug: editingSlug }),
      });
      if (!res.ok) throw new Error('Failed to update category');
      setEditingId(null);
      loadCategories(activeTab);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Delete Category
  const handleDelete = async (id: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete the category "${name}"? Doing so might leave existing items uncategorized.`,
      )
    )
      return;
    try {
      const res = await fetch(`/api/categories/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete category');
      setCategories(categories.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab selectors */}
      <div className="flex border-b border-[#1a3c78]/[0.08] pb-px gap-4">
        {[
          { id: 'services', label: 'Services', icon: Layers },
          { id: 'articles', label: 'Articles', icon: Newspaper },
          { id: 'works', label: 'Works', icon: Briefcase },
          { id: 'tech_stacks', label: 'Tech Stacks', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as SectionType);
                cancelEdit();
              }}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-[#1a56c0] text-[#0b1a33]'
                  : 'border-transparent text-[#4b5a71] hover:text-[#0b1a33]'
              }`}
            >
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Add Category Form */}
        <div
          className="lg:col-span-4 p-6 rounded-2xl border space-y-4"
          style={{ background: C.card, borderColor: C.border }}
        >
          <h3 className="font-semibold text-sm text-[#0b1a33] flex items-center gap-2">
            <Plus size={15} /> Add New Category
          </h3>
          <form onSubmit={handleAddCategory} className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="new-category-name"
                className="text-[10px] text-[#4b5a71] uppercase tracking-wider"
              >
                Category Name
              </label>
              <input
                id="new-category-name"
                type="text"
                value={newName}
                onChange={(e) => handleNameChange(e.target.value, 'new')}
                placeholder="e.g. Graphic Design"
                required
                className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2.5 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-category-slug"
                className="text-[10px] text-[#4b5a71] uppercase tracking-wider"
              >
                Category Slug (URL safe)
              </label>
              <input
                id="new-category-slug"
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g. graphic-design"
                required
                className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2.5 focus:outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#1a56c0] text-[#0b1a33] font-semibold text-xs rounded-xl hover:opacity-90 cursor-pointer"
            >
              Add Category
            </button>
          </form>
        </div>

        {/* Categories Table List */}
        <div
          className="lg:col-span-8 p-6 rounded-2xl border space-y-4"
          style={{ background: C.card, borderColor: C.border }}
        >
          <h3 className="font-semibold text-sm text-[#0b1a33]">Configured Categories</h3>

          {loading ? (
            <p className="text-xs text-[#4b5a71] animate-pulse">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-xs text-[#4b5a71]">No categories created for this section.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1a3c78]/[0.08] text-[#4b5a71]">
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Slug</th>
                    <th className="pb-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => {
                    const isEditing = editingId === cat.id;
                    return (
                      <tr key={cat.id} className="border-b border-[#1a3c78]/[0.08]">
                        <td className="py-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => handleNameChange(e.target.value, 'edit')}
                              className="bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded px-2 py-1 focus:outline-none w-full max-w-[180px]"
                            />
                          ) : (
                            <span className="font-semibold text-[#0b1a33]">{cat.name}</span>
                          )}
                        </td>
                        <td className="py-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editingSlug}
                              onChange={(e) => setEditingSlug(e.target.value)}
                              className="bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded px-2 py-1 focus:outline-none w-full max-w-[180px] font-mono"
                            />
                          ) : (
                            <span className="font-mono text-[#4b5a71]">{cat.slug}</span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  onClick={() => saveEdit(cat.id)}
                                  className="p-1 rounded bg-[#047857]/15 text-[#047857] hover:bg-[#047857]/25 cursor-pointer"
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="p-1 rounded bg-[#be123c]/15 text-[#be123c] hover:bg-[#be123c]/25 cursor-pointer"
                                >
                                  <X size={14} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => startEdit(cat)}
                                  className="p-1 rounded bg-[#1a3c78]/[0.08] text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.14] cursor-pointer"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  onClick={() => handleDelete(cat.id, cat.name)}
                                  className="p-1 rounded bg-[#be123c]/10 text-[#be123c] hover:bg-[#be123c]/20 cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
