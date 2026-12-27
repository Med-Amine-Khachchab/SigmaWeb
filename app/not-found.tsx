'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-screen circuit-bg hero-gradient flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <Image src="/logo.png" alt="Sigma Embedded" fill className="object-contain" />
        </div>
        <h1 className="text-6xl font-display font-bold text-gradient">404</h1>
        <h2 className="text-2xl font-display font-semibold text-white mt-4">Page Not Found</h2>
        <p className="text-gray-400 mt-3 max-w-md mx-auto">
          The circuit you&apos;re looking for doesn&apos;t exist or has been disconnected.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 transition-all">
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <Link href="/blog" className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-gray-700 text-gray-300 font-semibold rounded-lg hover:bg-white/10 transition-all">
            <ArrowLeft className="w-4 h-4" /> Browse Blog
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
