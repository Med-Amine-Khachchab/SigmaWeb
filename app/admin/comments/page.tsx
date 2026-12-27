'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Trash2, ExternalLink, User, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/comments')
      .then(r => r.json())
      .then(d => setComments(Array.isArray(d) ? d : []))
      .catch(() => setComments([]))
      .finally(() => setLoading(false));
  }, []);

  const deleteComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    try {
      const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setComments(prev => prev.filter((c: any) => c.id !== id));
        toast.success('Comment deleted');
      } else {
        toast.error('Failed to delete');
      }
    } catch { toast.error('Failed to delete'); }
  };

  const formatDate = (d: string) => {
    try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-red-400" /> Comments
        </h1>
        <span className="text-sm text-gray-400">{comments.length} total</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i: number) => (
            <div key={i} className="h-20 bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-16">
          <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No comments yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((c: any) => (
            <div key={c.id} className="bg-[#111827] border border-gray-800 rounded-lg p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-2">
                    <span className="flex items-center gap-1 text-sm font-medium text-white">
                      <User className="w-3.5 h-3.5 text-red-400" />
                      {c?.user?.name ?? c?.user?.email ?? 'Unknown'}
                    </span>
                    <span className="text-xs text-gray-500">on</span>
                    <a href={`/blog/${c?.post?.slug ?? ''}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-red-400 hover:underline truncate max-w-[250px]">
                      {c?.post?.title ?? 'Unknown post'}
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                  </div>
                  <p className="text-sm text-gray-300 whitespace-pre-wrap break-words">{c?.content}</p>
                  <span className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                    <Calendar className="w-3 h-3" /> {formatDate(c?.createdAt)}
                  </span>
                </div>
                <button
                  onClick={() => deleteComment(c.id)}
                  className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                  title="Delete comment"
                >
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
