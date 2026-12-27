'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Github, Twitter, Linkedin, Youtube } from 'lucide-react';

const footerLinks = [
  { href: '/blog', label: 'Blog' },
  { href: '/team', label: 'Team' },
  { href: '/media', label: 'Media' },
  { href: '/contact', label: 'Contact' },
];

const socialLinks = [
  { href: '#', icon: Github, label: 'GitHub' },
  { href: '#', icon: Twitter, label: 'Twitter' },
  { href: '#', icon: Linkedin, label: 'LinkedIn' },
  { href: '#', icon: Youtube, label: 'YouTube' },
];

export default function Footer() {
  return (
    <footer className="bg-[#060a14] border-t border-red-600/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8 flex-shrink-0">
              <Image src="/logo.png" alt="Sigma Embedded" fill className="object-contain" />
            </div>
            <span className="font-display font-bold text-white">
              Sigma<span className="text-red-400">Embedded</span>
            </span>
          </div>

          {/* Nav */}
          <div className="flex flex-wrap justify-center gap-6">
            {footerLinks.map((link: any) => (
              <Link key={link.href} href={link.href} className="text-sm text-gray-400 hover:text-red-400 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Social */}
          <div className="flex items-center gap-3">
            {socialLinks.map((s: any) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-red-600/10 text-gray-400 hover:text-red-400 transition-all" aria-label={s.label}>
                <s.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-800/50 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Sigma Embedded. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
