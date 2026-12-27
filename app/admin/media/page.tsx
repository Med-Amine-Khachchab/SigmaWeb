'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Trash2, ImageIcon, X, Save } from 'lucide-react';
import { toast } from 'sonner';

const mediaCategories = ['Events', 'Workshops', 'Projects', 'Community'];

export default function AdminMedia() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', imageUrl: '', category: 'Events' });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/media');
      setItems(await res.json() ?? []);
    } catch {} finally { setLoading(false); }
  };

  const handleSave = async () => {
    if (!form.title || !form.imageUrl) { toast.error('Title and image URL required'); return; }
    try {
      const res = await fetch('/api/media', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) {
        toast.success('Media added!'); setShowForm(false); setForm({ title: '', imageUrl: '', category: 'Events' }); fetchItems();
      } else { toast.error('Failed to add'); }
    } catch { toast.error('Error saving'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this media item?')) return;
    try {
      await fetch(`/api/media/${id}`, { method: 'DELETE' });
      toast.success('Media deleted'); fetchItems();
    } catch { toast.error('Error deleting'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">Media Gallery</h2>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 transition-colors text-sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? 'Cancel' : 'Add Media'}
        </button>
      </div>

      {showForm && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Title *</label>
              <input type="text" value={form?.title ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, title: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Image URL *</label>
              <input type="text" value={form?.imageUrl ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, imageUrl: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
              <select value={form?.category ?? 'Events'} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(p => ({ ...p, category: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none">
                {mediaCategories.map((c: string) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button onClick={handleSave} className="mt-4 flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 text-sm">
            <Save className="w-4 h-4" /> Add Media
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map((i: number) => <div key={i} className="aspect-[4/3] bg-gray-800 rounded-lg animate-pulse" />)}</div>
      ) : (items ?? []).length === 0 ? (
        <div className="text-center py-16 bg-[#111827] border border-gray-800 rounded-xl">
          <ImageIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No media items</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(items ?? []).map((item: any) => (
            <div key={item?.id} className="group relative bg-[#111827] border border-gray-800 rounded-lg overflow-hidden">
              <div className="relative aspect-[4/3] bg-gray-900">
                <Image src={item?.imageUrl ?? ''} alt={item?.title ?? ''} fill className="object-cover" />
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white truncate">{item?.title ?? ''}</p>
                  <p className="text-xs text-red-400">{item?.category ?? ''}</p>
                </div>
                <button onClick={() => handleDelete(item?.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
