'use client';

import { useState, useEffect } from 'react';
import { FileText, MessageSquare, MessageCircle, Users, Image as ImageIcon, Mail, TrendingUp, Heart, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => setStats(d ?? {}))
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Blog Posts', value: stats?.blogs ?? 0, icon: FileText, color: 'red', href: '/admin/blogs' },
    { label: 'Total Likes', value: stats?.likes ?? 0, icon: Heart, color: 'red', href: '/admin/blogs' },
    { label: 'Comments', value: stats?.comments ?? 0, icon: MessageCircle, color: 'purple', href: '/admin/comments' },
    { label: 'Saved Posts', value: stats?.saves ?? 0, icon: Bookmark, color: 'cyan', href: '/admin/blogs' },
    { label: 'Messages', value: stats?.contacts ?? 0, icon: MessageSquare, color: 'orange', href: '/admin/messages' },
    { label: 'Team Members', value: stats?.members ?? 0, icon: Users, color: 'blue', href: '/admin/team' },
    { label: 'Subscribers', value: stats?.subscribers ?? 0, icon: Mail, color: 'teal', href: '/admin/media' },
  ];

  const colorClasses: Record<string, string> = {
    red: 'bg-red-600/10 text-red-400 border-red-600/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    teal: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-white">Dashboard</h2>
        <p className="text-gray-400 mt-1">Overview of your Sigma Embedded platform</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card: any, i: number) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link href={card.href}>
                <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 hover:border-red-600/30 transition-all">
                  <div className={`w-10 h-10 rounded-lg ${colorClasses[card.color] ?? colorClasses.red} border flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-3xl font-display font-bold text-white">{card.value}</p>
                  <p className="text-sm text-gray-400 mt-1">{card.label}</p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-display font-semibold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-red-400" /> Quick Actions
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <Link href="/admin/blogs?action=new" className="px-4 py-3 bg-red-600/10 border border-red-600/20 rounded-lg text-red-400 text-sm font-medium hover:bg-red-600/20 transition-colors text-center">
            + New Blog Post
          </Link>
          <Link href="/admin/team" className="px-4 py-3 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors text-center">
            Manage Team
          </Link>
          <Link href="/admin/media" className="px-4 py-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 text-sm font-medium hover:bg-blue-500/20 transition-colors text-center">
            Upload Media
          </Link>
          <Link href="/admin/messages" className="px-4 py-3 bg-orange-500/10 border border-orange-500/20 rounded-lg text-orange-400 text-sm font-medium hover:bg-orange-500/20 transition-colors text-center">
            View Messages
          </Link>
        </div>
      </div>
    </div>
  );
}
