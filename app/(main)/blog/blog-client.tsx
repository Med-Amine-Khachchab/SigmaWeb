'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Search, Filter, Clock, ArrowUpDown, BookOpen, ChevronLeft, ChevronRight, Tag, Heart, MessageCircle } from 'lucide-react';
import { formatDate } from '@/lib/helpers';

export default function BlogClient() {
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '9');
      params.set('sort', sort);
      if (search) params.set('search', search);
      if (selectedCategory) params.set('category', selectedCategory);

      const res = await fetch(`/api/blogs?${params.toString()}`);
      const data = await res.json();
      setPosts(data?.posts ?? []);
      setTotalPages(data?.pages ?? 1);
      setTotal(data?.total ?? 0);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory, sort]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(d => setCategories(d ?? []))
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  return (
    <div className="circuit-bg min-h-screen">
      {/* Header */}
      <section className="py-16 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-600/20 mb-4">
              <BookOpen className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400 font-medium">Knowledge Base</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">
              Embedded Systems <span className="text-gradient">Blog</span>
            </h1>
            <p className="mt-4 text-gray-400 max-w-xl mx-auto">
              Tutorials, guides, and deep dives into microcontrollers, electronics, and IoT
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <form onSubmit={handleSearch} className="flex-1 w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search articles..."
                  className="w-full pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors text-sm"
                />
              </div>
            </form>
            <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-none">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <select
                  value={selectedCategory}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setSelectedCategory(e.target.value); setPage(1); }}
                  className="w-full md:w-48 pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-700 rounded-lg text-gray-300 text-sm focus:outline-none focus:border-red-600 appearance-none"
                >
                  <option value="">All Categories</option>
                  {(categories ?? []).map((c: any) => (
                    <option key={c?.id} value={c?.slug}>{c?.name}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => { setSort(sort === 'latest' ? 'oldest' : 'latest'); setPage(1); }}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#111827] border border-gray-700 rounded-lg text-gray-300 text-sm hover:border-red-600/30 transition-colors"
              >
                <ArrowUpDown className="w-4 h-4" />
                {sort === 'latest' ? 'Latest' : 'Oldest'}
              </button>
            </div>
          </div>
          {total > 0 && <p className="text-sm text-gray-500 mt-3">{total} article{total !== 1 ? 's' : ''} found</p>}
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i: number) => (
                <div key={i} className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-video bg-gray-800" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-800 rounded w-1/3" />
                    <div className="h-5 bg-gray-800 rounded w-3/4" />
                    <div className="h-4 bg-gray-800 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (posts ?? []).length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-display font-semibold text-gray-400">No articles found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(posts ?? []).map((post: any, i: number) => (
                <motion.div
                  key={post?.id ?? i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/blog/${post?.slug ?? ''}`}>
                    <div className="group bg-[#111827] border border-gray-800 rounded-xl overflow-hidden hover:border-red-600/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] h-full flex flex-col">
                      <div className="relative aspect-video bg-gray-900">
                        {post?.featuredImage && (
                          <Image src={post.featuredImage} alt={post?.title ?? ''} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111827] to-transparent opacity-60" />
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                          {post?.category && (
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-600/10 text-red-400 border border-red-600/20">
                              {post.category.name}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            {post?.readingTime ?? 3} min
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-2">
                          {post?.title ?? ''}
                        </h3>
                        <p className="mt-2 text-sm text-gray-400 line-clamp-2 flex-1">{post?.excerpt ?? ''}</p>
                        <div className="mt-4 flex items-center gap-2 flex-wrap">
                          {(post?.tags ?? []).slice(0, 3).map((tag: any) => (
                            <span key={tag?.id} className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400">
                              #{tag?.name}
                            </span>
                          ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-800/50 flex items-center justify-between text-xs text-gray-500">
                          <span>{post?.author?.name ?? 'Admin'}</span>
                          <div className="flex items-center gap-3">
                            {(post?._count?.likes ?? 0) > 0 && (
                              <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{post._count.likes}</span>
                            )}
                            {(post?._count?.comments ?? 0) > 0 && (
                              <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{post._count.comments}</span>
                            )}
                            <span>{formatDate(post?.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-[#111827] border border-gray-700 text-gray-400 hover:border-red-600/30 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i: number) => i + 1).map((p: number) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    p === page ? 'bg-red-600 text-white' : 'bg-[#111827] border border-gray-700 text-gray-400 hover:border-red-600/30'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg bg-[#111827] border border-gray-700 text-gray-400 hover:border-red-600/30 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
