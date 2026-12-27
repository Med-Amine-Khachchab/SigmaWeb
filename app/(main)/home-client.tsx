'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Cpu, BookOpen, Zap, Wifi, Radio, Users, ArrowRight, Send, Code,
  CircuitBoard, MonitorSmartphone, Lightbulb, Clock, Tag
} from 'lucide-react';
import { formatDate } from '@/lib/helpers';

function AnimatedCounter({ target, label }: { target: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const duration = 2000;
      const increment = target / (duration / 16);
      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [isInView, target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-3xl md:text-4xl font-bold text-gradient font-display">{count}+</div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </div>
  );
}

const offerings = [
  { icon: BookOpen, title: 'Tutorials', desc: 'Step-by-step guides for beginners to advanced', color: 'red' },
  { icon: Code, title: 'Courses', desc: 'Structured learning paths for embedded systems', color: 'cyan' },
  { icon: CircuitBoard, title: 'Projects', desc: 'Hands-on projects with real hardware', color: 'blue' },
  { icon: Wifi, title: 'IoT', desc: 'Connected devices and smart systems', color: 'orange' },
  { icon: MonitorSmartphone, title: 'Videos', desc: 'Visual learning with video tutorials', color: 'purple' },
  { icon: Users, title: 'Community', desc: 'Join a thriving community of makers', color: 'pink' },
];

const colorMap: Record<string, string> = {
  red: 'text-red-400 bg-red-600/10 border-red-600/20',
  cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  pink: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
};

export default function HomeClient() {
  const [featuredPosts, setFeaturedPosts] = useState<any[]>([]);
  const [stats, setStats] = useState({ members: 0, blogs: 0, subscribers: 0, contacts: 0 });
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  useEffect(() => {
    fetch('/api/blogs?limit=3&status=PUBLISHED')
      .then(r => r.json())
      .then(d => setFeaturedPosts(d?.posts ?? []))
      .catch(() => {});
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => setStats(d ?? { members: 0, blogs: 0, subscribers: 0, contacts: 0 }))
      .catch(() => {});
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubStatus('success');
        setSubMsg(data?.message ?? 'Subscribed!');
        setEmail('');
      } else {
        setSubStatus('error');
        setSubMsg(data?.error ?? 'Something went wrong');
      }
    } catch {
      setSubStatus('error');
      setSubMsg('Failed to subscribe');
    }
  };

  return (
    <div className="circuit-bg">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center hero-gradient overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://cdn.abacus.ai/images/bf02882b-5efb-42cc-bc21-4c1728f2a630.png"
            alt="Circuit board background"
            fill
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a]/80 via-[#0a0e1a]/60 to-[#0a0e1a]" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-600/20 mb-6">
              <Zap className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400 font-medium">Learn. Build. Innovate.</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight text-white leading-tight">
              Master{' '}
              <span className="text-gradient">Embedded Systems</span>{' '}
              From Zero to Hero
            </h1>
            <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-2xl leading-relaxed">
              Sigma Embedded offers courses, blogs, tutorials, and videos to help you
              dive into the world of microcontrollers, electronics, and IoT.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                href="/blog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <BookOpen className="w-5 h-5" />
                Explore Blogs
              </Link>
              <a
                href="#"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-gray-700 text-gray-300 font-semibold rounded-lg hover:bg-white/10 hover:border-red-600/30 transition-all"
              >
                <Radio className="w-5 h-5" />
                Join Discord
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-red-600/10 bg-[#060a14]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <AnimatedCounter target={stats?.members || 6} label="Team Members" />
            <AnimatedCounter target={stats?.blogs || 10} label="Blog Posts" />
            <AnimatedCounter target={stats?.subscribers || 50} label="Subscribers" />
            <AnimatedCounter target={150} label="Community Members" />
          </div>
        </div>
      </section>

      {/* Featured Blogs */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight">
              Latest from the <span className="text-red-400">Blog</span>
            </h2>
            <p className="mt-3 text-gray-400 max-w-xl mx-auto">
              Stay up to date with the latest tutorials, guides, and insights
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featuredPosts ?? []).map((post: any, i: number) => (
              <motion.div
                key={post?.id ?? i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/blog/${post?.slug ?? ''}`}>
                  <div className="group bg-[#111827] border border-gray-800 rounded-xl overflow-hidden hover:border-red-600/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] h-full">
                    <div className="relative aspect-video bg-gray-900">
                      {post?.featuredImage && (
                        <Image src={post.featuredImage} alt={post?.title ?? 'Blog post'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111827] to-transparent opacity-60" />
                    </div>
                    <div className="p-5">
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
                      <p className="mt-2 text-sm text-gray-400 line-clamp-2">{post?.excerpt ?? ''}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                        <span>{post?.author?.name ?? 'Admin'}</span>
                        <span>{formatDate(post?.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {(featuredPosts ?? []).length > 0 && (
            <div className="mt-10 text-center">
              <Link href="/blog" className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 font-medium transition-colors">
                View All Posts <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Offerings */}
      <section className="py-20 bg-[#060a14]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight">
              What We <span className="text-red-400">Offer</span>
            </h2>
            <p className="mt-3 text-gray-400 max-w-xl mx-auto">
              Everything you need to kickstart your embedded systems journey
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {offerings.map((item: any, i: number) => {
              const Icon = item.icon;
              const colors = colorMap[item.color] ?? colorMap.red;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="group bg-[#111827] border border-gray-800 rounded-xl p-6 hover:border-red-600/30 transition-all duration-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.08)]"
                >
                  <div className={`w-12 h-12 rounded-xl ${colors} border flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-semibold text-white text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-red-600/10 via-[#111827] to-cyan-500/10 border border-red-600/20 rounded-2xl p-8 md:p-12 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-xl mx-auto text-center">
              <Lightbulb className="w-10 h-10 text-red-400 mx-auto mb-4" />
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                Stay in the Loop
              </h2>
              <p className="mt-3 text-gray-400">
                Subscribe to get the latest tutorials, project ideas, and embedded systems tips delivered to your inbox.
              </p>
              <form onSubmit={handleSubscribe} className="mt-6 flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors"
                  required
                />
                <button
                  type="submit"
                  disabled={subStatus === 'loading'}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 disabled:opacity-50 transition-all"
                >
                  <Send className="w-4 h-4" />
                  {subStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
              {subStatus !== 'idle' && subStatus !== 'loading' && (
                <p className={`mt-3 text-sm ${subStatus === 'success' ? 'text-red-400' : 'text-red-400'}`}>
                  {subMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Discord Community */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-[#5865F2]/10 via-[#111827] to-red-600/10 border border-[#5865F2]/20 rounded-2xl p-8 md:p-12 overflow-hidden">
            <div className="absolute top-0 left-0 w-72 h-72 bg-[#5865F2]/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-red-600/5 rounded-full blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
              <div className="flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-[#5865F2]/10 border border-[#5865F2]/30 flex items-center justify-center">
                  <svg className="w-10 h-10 text-[#5865F2]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                  Join Our Discord Community
                </h2>
                <p className="mt-3 text-gray-400 max-w-lg">
                  Connect with fellow embedded systems enthusiasts, get help with your projects, share your builds, and stay updated on the latest content.
                </p>
              </div>
              <div className="flex-shrink-0">
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#5865F2] text-white font-semibold rounded-xl hover:bg-[#4752C4] transition-all shadow-lg shadow-[#5865F2]/20 hover:shadow-[#5865F2]/30 hover:-translate-y-0.5"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
                  </svg>
                  Join Discord
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}