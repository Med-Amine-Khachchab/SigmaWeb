'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Users, Github, Twitter, Linkedin, ExternalLink } from 'lucide-react';

const socialIconMap: Record<string, any> = {
  github: Github,
  twitter: Twitter,
  linkedin: Linkedin,
  website: ExternalLink,
};

export default function TeamClient() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/team')
      .then(r => r.json())
      .then(d => setMembers(d ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="circuit-bg min-h-screen">
      <section className="py-16 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-600/20 mb-4">
              <Users className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400 font-medium">Our People</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">
              Meet the <span className="text-gradient">Team</span>
            </h1>
            <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
              A passionate group of engineers, educators, and makers dedicated to making embedded systems accessible to everyone.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i: number) => (
                <div key={i} className="bg-[#111827] border border-gray-800 rounded-xl p-6 animate-pulse">
                  <div className="w-24 h-24 rounded-full bg-gray-800 mx-auto" />
                  <div className="h-5 bg-gray-800 rounded w-2/3 mx-auto mt-4" />
                  <div className="h-4 bg-gray-800 rounded w-1/2 mx-auto mt-2" />
                </div>
              ))}
            </div>
          ) : (members ?? []).length === 0 ? (
            <div className="text-center py-20">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-display font-semibold text-gray-400">Team coming soon</h3>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(members ?? []).map((member: any, i: number) => {
                let socials: Record<string, string> = {};
                try { socials = JSON.parse(member?.socialLinks ?? '{}'); } catch {}
                return (
                  <motion.div
                    key={member?.id ?? i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="group bg-[#111827] border border-gray-800 rounded-xl p-6 hover:border-red-600/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] text-center"
                  >
                    <div className="relative w-28 h-28 rounded-full mx-auto overflow-hidden bg-gray-800 border-2 border-gray-700 group-hover:border-red-600/50 transition-colors">
                      {member?.image ? (
                        <Image src={member.image} alt={member?.name ?? 'Team member'} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500">
                          {(member?.name ?? '?').charAt(0)}
                        </div>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-display font-semibold text-white group-hover:text-red-400 transition-colors">
                      {member?.name ?? ''}
                    </h3>
                    <p className="text-sm text-red-400/80 font-medium mt-1">{member?.role ?? ''}</p>
                    {member?.bio && <p className="text-sm text-gray-400 mt-3 line-clamp-3">{member.bio}</p>}
                    {Object.keys(socials ?? {}).length > 0 && (
                      <div className="flex items-center justify-center gap-2 mt-4">
                        {Object.entries(socials ?? {}).map(([key, url]: [string, string]) => {
                          const Icon = socialIconMap[key] ?? ExternalLink;
                          return (
                            <a key={key} href={url || '#'} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-red-600/10 text-gray-400 hover:text-red-400 transition-all">
                              <Icon className="w-4 h-4" />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
