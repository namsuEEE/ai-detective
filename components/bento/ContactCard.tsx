'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ContactCard() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <motion.div
      className="bento-card bento-contact"
      style={{ minHeight: 220 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ borderColor: 'rgba(124,106,247,0.2)' }}
    >
      <div className="p-7 h-full flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Reach Out</p>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Contact</h2>
          </div>
          <div className="flex items-center gap-3">
            {[
              { icon: 'GH', href: '#', label: 'GitHub' },
              { icon: 'LI', href: '#', label: 'LinkedIn' },
              { icon: 'TW', href: '#', label: 'Twitter' },
            ].map((s) => (
              <motion.a
                key={s.label}
                href={s.href}
                className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center font-mono text-[10px] text-[var(--text-muted)]"
                whileHover={{ borderColor: 'rgba(124,106,247,0.4)', color: 'var(--text-primary)', scale: 1.05 }}
                title={s.label}
              >
                {s.icon}
              </motion.a>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="success"
              className="flex-1 flex flex-col items-center justify-center gap-3 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-12 h-12 rounded-full bg-[rgba(52,211,153,0.12)] border border-[rgba(52,211,153,0.3)] flex items-center justify-center text-2xl">
                ✓
              </div>
              <p className="text-sm text-[var(--text-secondary)]">Message transmitted successfully.</p>
              <p className="font-mono text-xs text-[var(--text-muted)]">Response within 24 hours.</p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              className="flex gap-5 flex-1"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Left col */}
              <div className="flex flex-col gap-3 flex-1">
                {(['name', 'email'] as const).map((field) => (
                  <div key={field} className="relative">
                    <motion.label
                      className="absolute left-3 font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider pointer-events-none"
                      animate={{ top: focused === field || form[field] ? '6px' : '50%', translateY: focused === field || form[field] ? '0%' : '-50%', fontSize: focused === field || form[field] ? '9px' : '11px' }}
                      transition={{ duration: 0.15 }}
                    >
                      {field}
                    </motion.label>
                    <input
                      type={field === 'email' ? 'email' : 'text'}
                      value={form[field]}
                      onChange={(e) => setForm(f => ({ ...f, [field]: e.target.value }))}
                      onFocus={() => setFocused(field)}
                      onBlur={() => setFocused(null)}
                      required
                      className="game-input pt-5"
                      style={{ cursor: 'none' }}
                    />
                  </div>
                ))}
              </div>

              {/* Right col */}
              <div className="flex flex-col gap-3 flex-1">
                <div className="relative flex-1">
                  <motion.label
                    className="absolute left-3 font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider pointer-events-none"
                    animate={{ top: focused === 'message' || form.message ? '6px' : '16px', fontSize: focused === 'message' || form.message ? '9px' : '11px' }}
                    transition={{ duration: 0.15 }}
                  >
                    Message
                  </motion.label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
                    onFocus={() => setFocused('message')}
                    onBlur={() => setFocused(null)}
                    required
                    rows={3}
                    className="game-input pt-6 resize-none h-full"
                    style={{ cursor: 'none' }}
                  />
                </div>
                <motion.button
                  type="submit"
                  className="btn-primary w-full justify-center"
                  whileTap={{ scale: 0.97 }}
                >
                  Transmit
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </motion.button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
