'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, EyeOff, FileText, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/helpers';
import { useSearchParams } from 'next/navigation';

export default function AdminBlogs() {
  const searchParams = useSearchParams();
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [form, setForm] = useState({
    title: '', excerpt: '', content: '', featuredImage: '', categoryId: '', tagIds: [] as string[], status: 'DRAFT',
  });

  useEffect(() => {
    fetchPosts();
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d ?? [])).catch(() => {});
    fetch('/api/tags').then(r => r.json()).then(d => setTags(d ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (searchParams?.get?.('action') === 'new') {
      setShowEditor(true);
      setEditingPost(null);
      resetForm();
    }
  }, [searchParams]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/blogs?status=ALL&limit=100');
      const data = await res.json();
      setPosts(data?.posts ?? []);
    } catch {} finally { setLoading(false); }
  };

  const resetForm = () => {
    setForm({ title: '', excerpt: '', content: '', featuredImage: '', categoryId: '', tagIds: [], status: 'DRAFT' });
  };

  const handleEdit = (post: any) => {
    setEditingPost(post);
    setForm({
      title: post?.title ?? '',
      excerpt: post?.excerpt ?? '',
      content: post?.content ?? '',
      featuredImage: post?.featuredImage ?? '',
      categoryId: post?.categoryId ?? '',
      tagIds: (post?.tags ?? []).map((t: any) => t?.id).filter(Boolean),
      status: post?.status ?? 'DRAFT',
    });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.content) {
      toast.error('Title and content are required');
      return;
    }
    try {
      const url = editingPost ? `/api/blogs/${editingPost.id}` : '/api/blogs';
      const method = editingPost ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingPost ? 'Post updated!' : 'Post created!');
        setShowEditor(false);
        resetForm();
        setEditingPost(null);
        fetchPosts();
      } else {
        const data = await res.json();
        toast.error(data?.error ?? 'Failed to save');
      }
    } catch { toast.error('Error saving post'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Post deleted');
        fetchPosts();
      }
    } catch { toast.error('Error deleting'); }
  };

  const toggleTag = (tagId: string) => {
    setForm(prev => ({
      ...prev,
      tagIds: (prev?.tagIds ?? []).includes(tagId)
        ? (prev?.tagIds ?? []).filter((id: string) => id !== tagId)
        : [...(prev?.tagIds ?? []), tagId],
    }));
  };

  if (showEditor) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold text-white">
            {editingPost ? 'Edit Post' : 'New Blog Post'}
          </h2>
          <button onClick={() => { setShowEditor(false); resetForm(); setEditingPost(null); }} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Title *</label>
              <input type="text" value={form?.title ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, title: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600" placeholder="Post title" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Excerpt</label>
              <textarea value={form?.excerpt ?? ''} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm(p => ({ ...p, excerpt: e.target.value }))} rows={2} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600 resize-none" placeholder="Short description" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Content * (Markdown)</label>
              <textarea value={form?.content ?? ''} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm(p => ({ ...p, content: e.target.value }))} rows={16} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-red-600 resize-none" placeholder="Write your blog post in Markdown..." />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Status</label>
              <select value={form?.status ?? 'DRAFT'} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(p => ({ ...p, status: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
              <select value={form?.categoryId ?? ''} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(p => ({ ...p, categoryId: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600">
                <option value="">None</option>
                {(categories ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{c?.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Featured Image URL</label>
              <input type="text" value={form?.featuredImage ?? ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, featuredImage: e.target.value }))} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600" placeholder="https://i.ytimg.com/vi/6Ng9XL0EdjQ/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLCxEDLOT0ERFqNKt7vPs-VVPS-dBg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Tags</label>
              <div className="flex flex-wrap gap-2">
                {(tags ?? []).map((tag: any) => (
                  <button key={tag?.id} onClick={() => toggleTag(tag?.id)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    (form?.tagIds ?? []).includes(tag?.id)
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}>
                    {tag?.name}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 transition-colors">
              <Save className="w-4 h-4" />
              {editingPost ? 'Update Post' : 'Create Post'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Blog Posts</h2>
          <p className="text-gray-400 text-sm mt-1">{(posts ?? []).length} posts total</p>
        </div>
        <button onClick={() => { setShowEditor(true); resetForm(); setEditingPost(null); }} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-500 transition-colors text-sm">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i: number) => <div key={i} className="h-16 bg-gray-800 rounded-lg animate-pulse" />)}
        </div>
      ) : (posts ?? []).length === 0 ? (
        <div className="text-center py-16 bg-[#111827] border border-gray-800 rounded-xl">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No blog posts yet</p>
          <button onClick={() => { setShowEditor(true); resetForm(); }} className="mt-4 px-4 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-500">
            Create First Post
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {(posts ?? []).map((post: any) => (
            <div key={post?.id} className="flex items-center justify-between bg-[#111827] border border-gray-800 rounded-lg px-4 py-3 hover:border-red-600/20 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-white truncate">{post?.title ?? ''}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${post?.status === 'PUBLISHED' ? 'bg-red-600/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    {post?.status ?? 'DRAFT'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{post?.category?.name ?? 'Uncategorized'} • {formatDate(post?.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1 ml-3">
                <button onClick={() => handleEdit(post)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-600/10 transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(post?.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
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
