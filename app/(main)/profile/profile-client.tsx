'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Shield, Edit3, Save, BookOpen, Heart, Bookmark, Clock, ArrowRight, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/helpers';

export default function ProfileClient() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', image: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'saved'>('profile');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    setLoading(true);
    Promise.all([
      fetch('/api/profile').then(r => r.json()),
      fetch('/api/profile/saved').then(r => r.json()),
    ]).then(([p, s]) => {
      setProfile(p);
      setForm({ name: p?.name ?? '', bio: p?.bio ?? '', image: p?.image ?? '' });
      setSavedPosts(Array.isArray(s) ? s : []);
    }).catch(() => {})
    .finally(() => setLoading(false));
  }, [status]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const body: any = { name: form.name, bio: form.bio, image: form.image };
      if (showPasswordChange && passwordForm.newPassword) {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
          toast.error('Passwords do not match');
          setSaving(false);
          return;
        }
        if (passwordForm.newPassword.length < 6) {
          toast.error('Password must be at least 6 characters');
          setSaving(false);
          return;
        }
        body.currentPassword = passwordForm.currentPassword;
        body.newPassword = passwordForm.newPassword;
      }
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? 'Failed to update');
      } else {
        setProfile(data);
        setEditing(false);
        setShowPasswordChange(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        toast.success('Profile updated!');
      }
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen circuit-bg py-20">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <div className="h-32 bg-gray-800 rounded-xl animate-pulse" />
          <div className="h-64 bg-gray-800 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  return (
    <div className="min-h-screen circuit-bg">
      <section className="py-16 hero-gradient">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-red-600/20 border-2 border-red-600/30 flex items-center justify-center">
              <User className="w-10 h-10 text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold text-white">{profile?.name ?? session.user.email}</h1>
              <div className="flex items-center gap-4 mt-2 flex-wrap text-sm text-gray-400">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" />{profile?.email}</span>
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Joined {formatDate(profile?.createdAt)}</span>
                <span className="flex items-center gap-1"><Shield className="w-4 h-4" />{profile?.role}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 mb-8 border-b border-gray-800">
            <button onClick={() => setActiveTab('profile')} className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === 'profile' ? 'border-red-600 text-red-400' : 'border-transparent text-gray-400 hover:text-white'
            }`}>
              <User className="w-4 h-4 inline mr-2" />Profile
            </button>
            <button onClick={() => setActiveTab('saved')} className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === 'saved' ? 'border-red-600 text-red-400' : 'border-transparent text-gray-400 hover:text-white'
            }`}>
              <Bookmark className="w-4 h-4 inline mr-2" />Saved Posts ({savedPosts.length})
            </button>
          </div>

          {activeTab === 'profile' ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#111827] border border-gray-800 rounded-xl p-6">
              {!editing ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-display font-semibold text-white">Profile Information</h2>
                    <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-3 py-1.5 bg-red-600/10 text-red-400 border border-red-600/20 rounded-lg text-sm hover:bg-red-600/20 transition-colors">
                      <Edit3 className="w-4 h-4" /> Edit
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Name</label>
                      <p className="text-white mt-1">{profile?.name || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Email</label>
                      <p className="text-white mt-1">{profile?.email}</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Bio</label>
                      <p className="text-gray-300 mt-1">{profile?.bio || 'No bio yet'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-lg font-display font-semibold text-white mb-6">Edit Profile</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Name</label>
                      <input
                        value={form.name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, name: e.target.value })}
                        className="w-full mt-1 p-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Bio</label>
                      <textarea
                        value={form.bio}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, bio: e.target.value })}
                        rows={3}
                        className="w-full mt-1 p-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-600 resize-none"
                      />
                    </div>
                    <div>
                      <button
                        onClick={() => setShowPasswordChange(!showPasswordChange)}
                        className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Lock className="w-4 h-4" /> {showPasswordChange ? 'Cancel password change' : 'Change password'}
                      </button>
                      {showPasswordChange && (
                        <div className="mt-3 space-y-3">
                          <input
                            type="password"
                            placeholder="Current password"
                            value={passwordForm.currentPassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                            className="w-full p-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-600"
                          />
                          <input
                            type="password"
                            placeholder="New password (min 6 characters)"
                            value={passwordForm.newPassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                            className="w-full p-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-600"
                          />
                          <input
                            type="password"
                            placeholder="Confirm new password"
                            value={passwordForm.confirmPassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                            className="w-full p-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-600"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button onClick={() => { setEditing(false); setShowPasswordChange(false); }} className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors">
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {savedPosts.length === 0 ? (
                <div className="text-center py-16">
                  <Bookmark className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-display font-semibold text-gray-400">No saved posts yet</h3>
                  <p className="text-gray-500 mt-2">Browse the blog and save articles you want to read later</p>
                  <Link href="/blog" className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 transition-colors">
                    <BookOpen className="w-4 h-4" /> Browse Blog
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {savedPosts.map((post: any) => (
                    <Link key={post?.id} href={`/blog/${post?.slug ?? ''}`}>
                      <div className="group bg-[#111827] border border-gray-800 rounded-xl overflow-hidden hover:border-red-600/30 transition-all h-full flex flex-col">
                        {post?.featuredImage && (
                          <div className="relative aspect-video bg-gray-900">
                            <Image src={post.featuredImage} alt={post?.title ?? ''} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        )}
                        <div className="p-4 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 mb-2">
                            {post?.category && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-red-600/10 text-red-400">{post.category.name}</span>
                            )}
                            <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{post?.readingTime ?? 3} min</span>
                          </div>
                          <h3 className="font-display font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-2">{post?.title ?? ''}</h3>
                          <p className="mt-1 text-sm text-gray-400 line-clamp-2 flex-1">{post?.excerpt ?? ''}</p>
                          <div className="mt-3 pt-3 border-t border-gray-800/50 flex items-center gap-3 text-xs text-gray-500">
                            {(post?._count?.likes ?? 0) > 0 && <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{post._count.likes}</span>}
                            <span className="ml-auto flex items-center gap-1"><ArrowRight className="w-3 h-3" /> Read</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
