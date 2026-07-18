import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'logo' | 'text' | 'done'>('logo');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('text'), 600);
    const t2 = setTimeout(() => setPhase('done'), 2000);
    const t3 = setTimeout(onComplete, 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #2D1B35 0%, #1A0E1F 50%, #0D0612 100%)' }}
        >
          {/* Stars */}
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, Math.random() * 0.8 + 0.2, 0] }}
              transition={{ duration: 1.5 + Math.random(), repeat: Infinity, delay: Math.random() * 2 }}
              className="absolute w-1 h-1 rounded-full bg-white"
              style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
            />
          ))}

          <div className="text-center">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center relative"
              style={{ background: 'linear-gradient(135deg, #F06292, #CDB4DB)' }}
            >
              <div className="absolute inset-0 rounded-3xl opacity-50 blur-xl"
                style={{ background: 'linear-gradient(135deg, #F06292, #CDB4DB)' }} />
              <Moon className="w-12 h-12 text-white relative z-10" fill="rgba(255,255,255,0.3)" />
            </motion.div>

            {/* Text */}
            <AnimatePresence>
              {phase === 'text' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h1 className="text-5xl font-bold mb-2" style={{
                    background: 'linear-gradient(135deg, #F06292, #CDB4DB)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                    Luna
                  </h1>
                  <p className="text-white/60 text-sm font-light tracking-widest uppercase">
                    Women's Health
                  </p>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="mt-6 h-0.5 w-24 mx-auto rounded-full"
                    style={{ background: 'linear-gradient(90deg, #F06292, #CDB4DB)' }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
