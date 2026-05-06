'use client';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import PlayCard from '@/components/bento/PlayCard';
import CasesCard from '@/components/bento/CasesCard';
import StatsCard from '@/components/bento/StatsCard';
import AboutCard from '@/components/bento/AboutCard';
import ContactCard from '@/components/bento/ContactCard';
import GameModal from '@/components/game/GameModal';

const MagneticCursor = dynamic(() => import('@/components/ui/MagneticCursor'), { ssr: false });

export default function Home() {
  return (
    <>
      <MagneticCursor />

      {/* Ambient background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        <motion.div
          className="absolute rounded-full opacity-[0.07]"
          style={{ width: 600, height: 600, top: '-10%', left: '-5%', background: 'radial-gradient(circle, #7c6af7, transparent 70%)' }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute rounded-full opacity-[0.05]"
          style={{ width: 500, height: 500, bottom: '-5%', right: '-5%', background: 'radial-gradient(circle, #5eead4, transparent 70%)' }}
          animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <main className="relative z-10">
        <div className="bento-grid">
          <PlayCard />
          <CasesCard />
          <StatsCard />
          <AboutCard />
          <ContactCard />
        </div>
      </main>

      <GameModal />
    </>
  );
}
