'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, FolderOpen } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      setCategories(await res.json() ?? []);
    } catch {} finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    try {
      const res = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName.trim() }) });
      if (res.ok) { toast.success('Category added'); setNewName(''); fetchData(); }
      else { toast.error('Failed to add'); }
    } catch { toast.error('Error'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      toast.success('Deleted'); fetchData();
    } catch { toast.error('Error'); }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-white">Categories</h2>
      <div className="flex gap-3">
        <input type="text" value={newName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewName(e.target.value)} onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleAdd()} placeholder="New category name" className="flex-1 px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
        <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 text-sm"><Plus className="w-4 h-4" /> Add</button>
      </div>
      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map((i: number) => <div key={i} className="h-12 bg-gray-800 rounded-lg animate-pulse" />)}</div>
      ) : (categories ?? []).length === 0 ? (
        <div className="text-center py-16 bg-[#111827] border border-gray-800 rounded-xl">
          <FolderOpen className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No categories yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(categories ?? []).map((c: any) => (
            <div key={c?.id} className="flex items-center justify-between bg-[#111827] border border-gray-800 rounded-lg px-4 py-3">
              <div>
                <span className="text-sm font-medium text-white">{c?.name ?? ''}</span>
                <span className="text-xs text-gray-500 ml-2">({c?._count?.posts ?? 0} posts)</span>
              </div>
              <button onClick={() => handleDelete(c?.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
