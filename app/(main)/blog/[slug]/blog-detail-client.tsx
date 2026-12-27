'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Calendar, User, Tag, Share2, BookOpen, Heart, Bookmark, MessageCircle, Send, Edit3, Trash2, Twitter, Linkedin, Facebook, Link2, MoreVertical } from 'lucide-react';
import { formatDate } from '@/lib/helpers';
import { renderMarkdown } from '@/lib/markdown';
import { toast } from 'sonner';

export default function BlogDetailClient({ slug }: { slug: string }) {
  const { data: session } = useSession() || {};
  const [post, setPost] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Like state
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  // Save state
  const [saved, setSaved] = useState(false);

  // Comments state
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Share dropdown
  const [shareOpen, setShareOpen] = useState(false);

  const fetchPost = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/blogs/${slug}`);
      const d = await res.json();
      if (d?.error) { setPost(null); return; }
      setPost(d);
      setLikeCount(d?._count?.likes ?? 0);

      if (d?.category?.slug) {
        fetch(`/api/blogs?category=${d.category.slug}&limit=3`)
          .then(r => r.json())
          .then(rd => setRelated((rd?.posts ?? []).filter((p: any) => p?.id !== d?.id).slice(0, 3)))
          .catch(() => {});
      }
    } catch { setPost(null); }
    finally { setLoading(false); }
  }, [slug]);

  const fetchInteractions = useCallback(async () => {
    if (!slug) return;
    try {
      const [likeRes, saveRes] = await Promise.all([
        fetch(`/api/blogs/${slug}/like`),
        fetch(`/api/blogs/${slug}/save`),
      ]);
      const likeData = await likeRes.json();
      const saveData = await saveRes.json();
      setLiked(likeData?.liked ?? false);
      setLikeCount(likeData?.count ?? 0);
      setSaved(saveData?.saved ?? false);
    } catch {}
  }, [slug]);

  const fetchComments = useCallback(async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/blogs/${slug}/comments`);
      const data = await res.json();
      setComments(Array.isArray(data) ? data : []);
    } catch {}
  }, [slug]);

  useEffect(() => { fetchPost(); }, [fetchPost]);
  useEffect(() => { fetchInteractions(); }, [fetchInteractions]);
  useEffect(() => { fetchComments(); }, [fetchComments]);

  const toggleLike = async () => {
    if (!session?.user) { toast.error('Please sign in to like posts'); return; }
    try {
      const res = await fetch(`/api/blogs/${slug}/like`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setLiked(data.liked);
        setLikeCount(data.count);
      }
    } catch { toast.error('Failed to like'); }
  };

  const toggleSave = async () => {
    if (!session?.user) { toast.error('Please sign in to save posts'); return; }
    try {
      const res = await fetch(`/api/blogs/${slug}/save`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setSaved(data.saved);
        toast.success(data.saved ? 'Post saved!' : 'Post unsaved');
      }
    } catch { toast.error('Failed to save'); }
  };

  const addComment = async () => {
    if (!session?.user) { toast.error('Please sign in to comment'); return; }
    const content = newComment.trim();
    if (!content) return;
    setCommentLoading(true);
    try {
      const res = await fetch(`/api/blogs/${slug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        const c = await res.json();
        setComments(prev => [c, ...prev]);
        setNewComment('');
        toast.success('Comment added!');
      }
    } catch { toast.error('Failed to add comment'); }
    finally { setCommentLoading(false); }
  };

  const updateComment = async (id: string) => {
    const content = editContent.trim();
    if (!content) return;
    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        const updated = await res.json();
        setComments(prev => prev.map((c: any) => c.id === id ? updated : c));
        setEditingCommentId(null);
        setEditContent('');
        toast.success('Comment updated!');
      }
    } catch { toast.error('Failed to update comment'); }
  };

  const deleteComment = async (id: string) => {
    try {
      const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setComments(prev => prev.filter((c: any) => c.id !== id));
        toast.success('Comment deleted');
      }
    } catch { toast.error('Failed to delete comment'); }
  };

  const getShareUrl = () => typeof window !== 'undefined' ? window.location.href : '';

  const shareActions = [
    { label: 'Twitter', icon: Twitter, action: () => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(getShareUrl())}&text=${encodeURIComponent(post?.title ?? '')}`, '_blank') },
    { label: 'LinkedIn', icon: Linkedin, action: () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getShareUrl())}`, '_blank') },
    { label: 'Facebook', icon: Facebook, action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`, '_blank') },
    { label: 'Copy Link', icon: Link2, action: () => { navigator?.clipboard?.writeText?.(getShareUrl()); toast.success('Link copied!'); setShareOpen(false); } },
  ];

  if (loading) {
    return (
      <div className="min-h-screen circuit-bg py-20">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <div className="h-8 bg-gray-800 rounded w-1/4 animate-pulse" />
          <div className="h-12 bg-gray-800 rounded w-3/4 animate-pulse" />
          <div className="aspect-video bg-gray-800 rounded-xl animate-pulse" />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i: number) => (
              <div key={i} className="h-4 bg-gray-800 rounded animate-pulse" style={{ width: '90%' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen circuit-bg flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold text-white">Post Not Found</h2>
          <p className="text-gray-400 mt-2">This article doesn&apos;t exist or has been removed.</p>
          <Link href="/blog" className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-500 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen circuit-bg">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link href="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 mb-4">
            {post?.category && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-red-600/10 text-red-400 border border-red-600/20">
                {post.category.name}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-sm text-gray-400">
              <Clock className="w-4 h-4" />{post?.readingTime ?? 3} min read
            </span>
            <span className="flex items-center gap-1.5 text-sm text-gray-400">
              <Calendar className="w-4 h-4" />{formatDate(post?.createdAt)}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-gray-400">
              <User className="w-4 h-4" />{post?.author?.name ?? 'Admin'}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white tracking-tight leading-tight">
            {post?.title ?? ''}
          </h1>

          {post?.excerpt && (
            <p className="mt-4 text-lg text-gray-400 leading-relaxed">{post.excerpt}</p>
          )}

          {(post?.tags ?? []).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {(post.tags ?? []).map((tag: any) => (
                <span key={tag?.id} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                  <Tag className="w-3 h-3" />{tag?.name}
                </span>
              ))}
            </div>
          )}

          {/* Action Bar: Like, Save, Share */}
          <div className="mt-6 flex items-center gap-3 flex-wrap">
            <button onClick={toggleLike} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
              liked ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-white/5 border-gray-700 text-gray-300 hover:border-red-500/30 hover:text-red-400'
            }`}>
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-400' : ''}`} />
              {likeCount > 0 ? likeCount : ''} {liked ? 'Liked' : 'Like'}
            </button>

            <button onClick={toggleSave} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
              saved ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-white/5 border-gray-700 text-gray-300 hover:border-cyan-500/30 hover:text-cyan-400'
            }`}>
              <Bookmark className={`w-4 h-4 ${saved ? 'fill-cyan-400' : ''}`} />
              {saved ? 'Saved' : 'Save'}
            </button>

            <div className="relative">
              <button onClick={() => setShareOpen(!shareOpen)} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-gray-700 rounded-lg text-sm text-gray-300 hover:border-red-600/30 hover:text-red-400 transition-colors">
                <Share2 className="w-4 h-4" /> Share
              </button>
              {shareOpen && (
                <div className="absolute left-0 top-full mt-2 w-44 bg-[#111827] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-20">
                  {shareActions.map((sa: any) => (
                    <button key={sa.label} onClick={sa.action} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-300 hover:bg-red-600/10 hover:text-red-400 transition-colors">
                      <sa.icon className="w-4 h-4" /> {sa.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="flex items-center gap-1.5 text-sm text-gray-500 ml-auto">
              <MessageCircle className="w-4 h-4" /> {comments.length} comment{comments.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Featured Image */}
          {post?.featuredImage && (
            <div className="relative aspect-video rounded-xl overflow-hidden mt-8 bg-gray-900">
              <Image src={post.featuredImage} alt={post?.title ?? ''} fill className="object-cover" priority />
            </div>
          )}

          {/* Content */}
          <div
            className="mt-10 markdown-content prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(post?.content ?? '') }}
          />
        </motion.div>

        {/* Comments Section */}
        <section className="mt-16 pt-10 border-t border-gray-800/50">
          <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-red-400" /> Comments ({comments.length})
          </h2>

          {/* Add Comment */}
          {session?.user ? (
            <div className="mb-8">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-red-400" />
                </div>
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows={3}
                    className="w-full p-3 bg-[#111827] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 resize-none text-sm"
                    maxLength={2000}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">{newComment.length}/2000</span>
                    <button
                      onClick={addComment}
                      disabled={commentLoading || !newComment.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 transition-colors disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" /> {commentLoading ? 'Posting...' : 'Post Comment'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-8 p-4 bg-[#111827] border border-gray-700 rounded-lg text-center">
              <p className="text-gray-400 text-sm">
                <Link href="/login" className="text-red-400 hover:underline">Sign in</Link> to leave a comment
              </p>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((c: any) => (
                <div key={c.id} className="flex gap-3 p-4 bg-[#111827]/50 border border-gray-800 rounded-lg">
                  <div className="w-9 h-9 rounded-full bg-red-600/20 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-white">{c?.user?.name ?? c?.user?.email ?? 'User'}</span>
                      <span className="text-xs text-gray-500">{formatDate(c?.createdAt)}</span>
                    </div>
                    {editingCommentId === c.id ? (
                      <div className="mt-2">
                        <textarea
                          value={editContent}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditContent(e.target.value)}
                          className="w-full p-2 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm resize-none focus:outline-none focus:border-red-600"
                          rows={2}
                          maxLength={2000}
                        />
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => updateComment(c.id)} className="px-3 py-1 bg-red-600 text-white rounded text-xs font-medium hover:bg-red-500">Save</button>
                          <button onClick={() => { setEditingCommentId(null); setEditContent(''); }} className="px-3 py-1 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-gray-300 whitespace-pre-wrap break-words">{c?.content}</p>
                    )}
                  </div>
                  {/* Edit/Delete for own comments or admin */}
                  {session?.user && (session.user.id === c?.user?.id || session.user.role === 'ADMIN') && editingCommentId !== c.id && (
                    <div className="relative">
                      <button onClick={() => setOpenMenuId(openMenuId === c.id ? null : c.id)} className="p-1 text-gray-500 hover:text-gray-300 transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuId === c.id && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-[#111827] border border-gray-700 rounded-lg shadow-xl overflow-hidden z-10">
                          {session.user.id === c?.user?.id && (
                            <button
                              onClick={() => { setEditingCommentId(c.id); setEditContent(c.content); setOpenMenuId(null); }}
                              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-300 hover:bg-red-600/10 hover:text-red-400"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                          )}
                          <button
                            onClick={() => { deleteComment(c.id); setOpenMenuId(null); }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-300 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </article>

      {/* Related Posts */}
      {(related ?? []).length > 0 && (
        <section className="py-16 border-t border-gray-800/50 bg-[#060a14]/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-display font-bold text-white mb-8">Related Articles</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {(related ?? []).map((rp: any) => (
                <Link key={rp?.id} href={`/blog/${rp?.slug ?? ''}`}>
                  <div className="group bg-[#111827] border border-gray-800 rounded-xl overflow-hidden hover:border-red-600/30 transition-all">
                    <div className="relative aspect-video bg-gray-900">
                      {rp?.featuredImage && (
                        <Image src={rp.featuredImage} alt={rp?.title ?? ''} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-2">
                        {rp?.title ?? ''}
                      </h3>
                      <p className="text-xs text-gray-500 mt-2">{formatDate(rp?.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
