'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, X, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminTeam() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', role: '', bio: '', image: '', socialLinks: '{}', order: 0 });

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/team');
      setMembers(await res.json() ?? []);
    } catch {} finally { setLoading(false); }
  };

  const resetForm = () => setForm({ name: '', role: '', bio: '', image: '', socialLinks: '{}', order: 0 });

  const handleEdit = (m: any) => {
    setEditing(m);
    setForm({ name: m?.name ?? '', role: m?.role ?? '', bio: m?.bio ?? '', image: m?.image ?? '', socialLinks: m?.socialLinks ?? '{}', order: m?.order ?? 0 });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.role) { toast.error('Name and role required'); return; }
    try {
      const url = editing ? `/api/team/${editing.id}` : '/api/team';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) {
        toast.success(editing ? 'Member updated!' : 'Member added!');
        setShowEditor(false); resetForm(); setEditing(null); fetchMembers();
      } else { toast.error('Failed to save'); }
    } catch { toast.error('Error saving'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this team member?')) return;
    try {
      await fetch(`/api/team/${id}`, { method: 'DELETE' });
      toast.success('Member removed'); fetchMembers();
    } catch { toast.error('Error deleting'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">Team Members</h2>
        <button onClick={() => { setShowEditor(true); resetForm(); setEditing(null); }} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 transition-colors text-sm">
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {showEditor && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-white">{editing ? 'Edit Member' : 'New Member'}</h3>
            <button onClick={() => { setShowEditor(false); resetForm(); setEditing(null); }} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Name *</label>
              <input type="text" value={form?.name ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, name: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Role *</label>
              <input type="text" value={form?.role ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, role: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-1">Bio</label>
              <textarea value={form?.bio ?? ''} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm(p => ({ ...p, bio: e.target.value }))} rows={2} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
              <input type="text" value={form?.image ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, image: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Order</label>
              <input type="number" value={form?.order ?? 0} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, order: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:border-red-600 focus:outline-none" />
            </div>
          </div>
          <button onClick={handleSave} className="mt-4 flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 transition-colors text-sm">
            <Save className="w-4 h-4" /> {editing ? 'Update' : 'Add'} Member
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map((i: number) => <div key={i} className="h-14 bg-gray-800 rounded-lg animate-pulse" />)}</div>
      ) : (members ?? []).length === 0 ? (
        <div className="text-center py-16 bg-[#111827] border border-gray-800 rounded-xl">
          <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No team members</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(members ?? []).map((m: any) => (
            <div key={m?.id} className="flex items-center justify-between bg-[#111827] border border-gray-800 rounded-lg px-4 py-3 hover:border-red-600/20 transition-colors">
              <div>
                <h3 className="text-sm font-medium text-white">{m?.name ?? ''}</h3>
                <p className="text-xs text-red-400">{m?.role ?? ''}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(m)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-600/10"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(m?.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
