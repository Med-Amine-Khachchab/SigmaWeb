'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, CheckCircle, Mail, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const inquiryTypes = ['Partnership', 'Sponsorship', 'Collaboration', 'General', 'Other'];

const faqs = [
  { q: 'What types of partnerships does Sigma Embedded offer?', a: 'We collaborate with hardware manufacturers, educational institutions, and tech companies to create content, host workshops, and develop courses.' },
  { q: 'How can I sponsor Sigma Embedded events?', a: 'We offer sponsorship packages for workshops, hackathons, and community events. Contact us with your budget and goals.' },
  { q: 'Can I contribute content or tutorials?', a: 'Absolutely! We welcome guest blog posts, video tutorials, and project contributions from the community.' },
  { q: 'How long does it take to get a response?', a: 'We typically respond within 24-48 hours on business days. For urgent matters, please indicate so in your subject.' },
];

export default function ContactClient() {
  const [form, setForm] = useState({ name: '', email: '', organization: '', subject: '', message: '', inquiryType: 'General' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...(prev ?? {}), [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('success');
        setForm({ name: '', email: '', organization: '', subject: '', message: '', inquiryType: 'General' });
        toast.success('Message sent successfully!');
      } else {
        const data = await res.json();
        setStatus('error');
        toast.error(data?.error ?? 'Failed to send message');
      }
    } catch {
      setStatus('error');
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="circuit-bg min-h-screen">
      <section className="py-16 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-600/20 mb-4">
              <MessageSquare className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400 font-medium">Get in Touch</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">
              Contact <span className="text-gradient">Us</span>
            </h1>
            <p className="mt-4 text-gray-400 max-w-xl mx-auto">Have a question or want to collaborate? We&apos;d love to hear from you.</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12">
            <div className="lg:col-span-3">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-[#111827] border border-gray-800 rounded-xl p-6 md:p-8">
                <h2 className="text-xl font-display font-bold text-white mb-6">Send a Message</h2>
                {status === 'success' ? (
                  <div className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                    <h3 className="text-xl font-display font-semibold text-white">Message Sent!</h3>
                    <p className="text-gray-400 mt-2">We&apos;ll get back to you soon.</p>
                    <button onClick={() => setStatus('idle')} className="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-500 transition-colors">Send Another Message</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Name *</label>
                        <input type="text" name="name" value={form?.name ?? ''} onChange={handleChange} required className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors" placeholder="Your name" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Email *</label>
                        <input type="email" name="email" value={form?.email ?? ''} onChange={handleChange} required className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors" placeholder="your@email.com" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Organization</label>
                        <input type="text" name="organization" value={form?.organization ?? ''} onChange={handleChange} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors" placeholder="Company or org" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Inquiry Type</label>
                        <select name="inquiryType" value={form?.inquiryType ?? 'General'} onChange={handleChange} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-red-600 transition-colors appearance-none">
                          {inquiryTypes.map((t: string) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Subject *</label>
                      <input type="text" name="subject" value={form?.subject ?? ''} onChange={handleChange} required className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors" placeholder="What's this about?" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Message *</label>
                      <textarea name="message" value={form?.message ?? ''} onChange={handleChange} required rows={5} className="w-full px-4 py-2.5 bg-[#0a0e1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors resize-none" placeholder="Tell us more..." />
                    </div>
                    <button type="submit" disabled={status === 'loading'} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 disabled:opacity-50 transition-all">
                      <Send className="w-4 h-4" />
                      {status === 'loading' ? 'Sending...' : 'Send Message'}
                    </button>
                    <p className="text-xs text-gray-500 text-center">Your information will be stored securely and used only to respond to your inquiry.</p>
                  </form>
                )}
              </motion.div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-[#111827] border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-display font-semibold text-white flex items-center gap-2 mb-4">
                  <Mail className="w-5 h-5 text-red-400" /> Contact Info
                </h3>
                <div className="space-y-3">
                  <p className="text-sm text-gray-400">Email: <span className="text-red-400">contact@sigmaembedded.com</span></p>
                  <p className="text-sm text-gray-400">Discord: <span className="text-cyan-400">#sigma-embedded</span></p>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="bg-[#111827] border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-display font-semibold text-white flex items-center gap-2 mb-4">
                  <HelpCircle className="w-5 h-5 text-red-400" /> Partnership FAQ
                </h3>
                <div className="space-y-2">
                  {faqs.map((faq: any, i: number) => (
                    <div key={i} className="border border-gray-800 rounded-lg overflow-hidden">
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-left">
                        <span>{faq.q}</span>
                        {openFaq === i ? <ChevronUp className="w-4 h-4 flex-shrink-0 ml-2" /> : <ChevronDown className="w-4 h-4 flex-shrink-0 ml-2" />}
                      </button>
                      {openFaq === i && <div className="px-4 pb-3 text-sm text-gray-400">{faq.a}</div>}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
