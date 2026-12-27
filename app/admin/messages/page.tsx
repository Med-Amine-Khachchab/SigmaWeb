'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Trash2, Mail, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/helpers';

export default function AdminMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/contact');
      const data = await res.json();
      setMessages(data ?? []);
    } catch {} finally { setLoading(false); }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'READ' }),
      });
      fetchMessages();
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    try {
      await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      toast.success('Message deleted');
      if (selected?.id === id) setSelected(null);
      fetchMessages();
    } catch { toast.error('Error deleting'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-white">Contact Messages</h2>
        <p className="text-gray-400 text-sm mt-1">{(messages ?? []).length} messages</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* List */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            [1, 2, 3].map((i: number) => <div key={i} className="h-20 bg-gray-800 rounded-lg animate-pulse" />)
          ) : (messages ?? []).length === 0 ? (
            <div className="text-center py-16 bg-[#111827] border border-gray-800 rounded-xl">
              <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No messages yet</p>
            </div>
          ) : (
            (messages ?? []).map((msg: any) => (
              <button
                key={msg?.id}
                onClick={() => { setSelected(msg); if (msg?.status === 'UNREAD') markAsRead(msg.id); }}
                className={`w-full text-left bg-[#111827] border rounded-lg px-4 py-3 transition-colors ${
                  selected?.id === msg?.id ? 'border-red-600/40' : msg?.status === 'UNREAD' ? 'border-red-600/20' : 'border-gray-800'
                } hover:border-red-600/30`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white truncate">{msg?.name ?? ''}</span>
                  {msg?.status === 'UNREAD' && <span className="w-2 h-2 rounded-full bg-red-500" />}
                </div>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{msg?.subject ?? ''}</p>
                <p className="text-xs text-gray-500 mt-0.5">{msg?.inquiryType ?? 'General'} • {formatDate(msg?.createdAt)}</p>
              </button>
            ))
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-display font-semibold text-white">{selected?.subject ?? ''}</h3>
                <button onClick={() => handleDelete(selected?.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-gray-300">{selected?.name ?? ''} ({selected?.email ?? ''})</span>
                </div>
                {selected?.organization && (
                  <p className="text-sm text-gray-400">Organization: {selected.organization}</p>
                )}
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-500">{formatDate(selected?.createdAt)}</span>
                </div>
                <span className="inline-block text-xs px-2 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {selected?.inquiryType ?? 'General'}
                </span>
              </div>
              <div className="border-t border-gray-800 pt-4">
                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{selected?.message ?? ''}</p>
              </div>
            </div>
          ) : (
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-12 text-center">
              <Eye className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Select a message to view</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
