'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, Youtube, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const mediaCategories = ['All', 'Events', 'Workshops', 'Projects', 'Community'];
const latestYouTubeVideo = {
  id: '8YiERQ6XGQw',
  title: 'SigmaTech Course 26 - Model-Based Design: Model Development and Code Generation (Arabic)',
};

export default function MediaClient() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    const params = activeCategory !== 'All' ? `?category=${activeCategory}` : '';
    fetch(`/api/media${params}`)
      .then(r => r.json())
      .then(d => setItems(d ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [activeCategory]);

  return (
    <div className="circuit-bg min-h-screen">
      <section className="py-16 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-600/20 mb-4">
              <Camera className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400 font-medium">Gallery</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">
              Media <span className="text-gradient">Gallery</span>
            </h1>
            <p className="mt-4 text-gray-400 max-w-xl mx-auto">
              Moments from our events, workshops, projects, and community activities
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-6 border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {mediaCategories.map((cat: string) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeCategory === cat
                    ? 'bg-red-600 text-white'
                    : 'bg-[#111827] border border-gray-700 text-gray-400 hover:border-red-600/30 hover:text-white'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i: number) => (
                <div key={i} className="aspect-[4/3] bg-gray-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (items ?? []).length === 0 ? (
            <div className="text-center py-20">
              <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-display font-semibold text-gray-400">No media found</h3>
              <p className="text-gray-500 mt-2">Check back later for new content</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(items ?? []).map((item: any, i: number) => (
                <motion.div
                  key={item?.id ?? i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="group relative aspect-[4/3] bg-gray-900 rounded-xl overflow-hidden cursor-pointer border border-gray-800 hover:border-red-600/30 transition-all"
                  onClick={() => setLightboxItem(item)}
                >
                  <Image src={item?.imageUrl ?? ''} alt={item?.title ?? 'Gallery image'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                    <p className="text-white font-medium text-sm">{item?.title ?? ''}</p>
                    <p className="text-red-400 text-xs mt-1">{item?.category ?? ''}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-[#060a14]/50 border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight">
              Video <span className="text-gradient">Tutorials</span>
            </h2>
            <p className="mt-3 text-gray-400 max-w-xl mx-auto">Watch our embedded systems tutorials on YouTube</p>
          </div>
          <div className="max-w-3xl mx-auto">
            <div className="relative aspect-video bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
              <iframe
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${latestYouTubeVideo.id}`}
                title={latestYouTubeVideo.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <p className="mt-4 text-center text-sm text-gray-400">{latestYouTubeVideo.title}</p>
            <div className="text-center">
              <a href="https://www.youtube.com/@SigmaEmbedded-md4dm" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-4 px-6 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-medium">
                <Youtube className="w-5 h-5" />
                Subscribe to Channel
              </a>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <button className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors z-10">
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl w-full aspect-[4/3] rounded-xl overflow-hidden"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <Image src={lightboxItem?.imageUrl ?? ''} alt={lightboxItem?.title ?? ''} fill className="object-contain" />
            </motion.div>
            <div className="absolute bottom-8 text-center">
              <p className="text-white font-medium">{lightboxItem?.title ?? ''}</p>
              <p className="text-red-400 text-sm mt-1">{lightboxItem?.category ?? ''}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
