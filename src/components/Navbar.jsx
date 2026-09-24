import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';

import GlareHover from './animations/GlareHover';

const navLinks = ['Home', 'About', 'Events', 'Team', 'Gallery', 'Contact'];

// Merged: Uses your 'onNavClick' for the curtain, but adds your brother's mobile state
const Navbar = ({ isZoomed, activeSection, onNavClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Merged: Closes the mobile menu, then triggers your smooth transition
  const handleMobileNavClick = (link) => {
    const sectionId = link === 'Home' ? 'hero' : link.toLowerCase();
    onNavClick(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Floating Logo Top Left */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={isZoomed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        // Kept your z-[100] so it stays above the loading curtain
        className="fixed top-8 left-8 md:top-10 md:left-10 z-[100]"
      >
        <div
          className="relative group cursor-pointer"
          onClick={() => onNavClick('hero')}
        >
          <div className="absolute inset-0 bg-white/10 rounded-full blur-md group-hover:bg-white/20 transition-all duration-500" />
          <GlareHover
            glareColor="#ffffff"
            glareOpacity={0.6}
            glareAngle={-45}
            glareSize={250}
            transitionDuration={600}
            playOnce={false}
            className="rounded-full w-12 h-12 md:w-20 md:h-20 p-0 border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)] group-hover:scale-105 transition-transform duration-500"
          >
            <img
              src="/logo.jpg"
              alt="ECell RKMVCC"
              className="relative w-full h-full object-contain rounded-full"
            />
          </GlareHover>
        </div>
      </motion.div>

      {/* Floating Horizontal Navigation Top Right (Desktop) */}
      <motion.nav
        initial="hidden"
        animate={isZoomed ? "visible" : "hidden"}
        variants={{
          visible: { transition: { staggerChildren: 0.05, delayChildren: 0.3 } }
        }}
        className="fixed top-8 md:top-10 right-6 md:right-10 z-[100] hidden md:flex items-center gap-1 py-2 px-4 bg-white/[0.02] backdrop-blur-xl border border-white/10 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
      >
        {navLinks.map((link, i) => {
          const sectionId = link === 'Home' ? 'hero' : link.toLowerCase();
          const isActive = activeSection === sectionId;

          return (
            <motion.a
              key={i}
              onClick={() => onNavClick(sectionId)}
              variants={{
                hidden: { opacity: 0, y: -20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
              }}
              className={`group relative px-5 py-2.5 transition-colors cursor-pointer ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <span className="text-[10px] md:text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300 relative z-10">
                {link}
              </span>
              <div className={`absolute inset-0 bg-white/5 rounded-full transition-all duration-300 ease-out ${isActive ? 'opacity-100 scale-100' : 'opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100'}`} />
              <div className={`absolute inset-0 border border-white/10 rounded-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(255,255,255,0.1)] ${isActive ? 'opacity-100 scale-100' : 'opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100'}`} />
            </motion.a>
          );
        })}
      </motion.nav>

      {/* Mobile Hamburger Trigger */}
      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={isZoomed ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        onClick={() => setMobileMenuOpen(true)}
        // Merged your positioning (top-8 right-8 z-[100]) with his nice styling
        className="fixed top-8 right-8 z-[100] md:hidden w-11 h-11 rounded-2xl bg-black/50 border border-white/10 backdrop-blur-xl flex flex-col items-center justify-center gap-1.5 active:scale-90 transition-transform shadow-lg cursor-pointer"
        aria-label="Open Navigation Menu"
      >
        <div className="w-5 h-0.5 bg-white rounded-full" />
        <div className="w-3.5 h-0.5 bg-white rounded-full self-center" />
        <div className="w-5 h-0.5 bg-white rounded-full" />
      </motion.button>

      {/* Mobile Navigation Full-Screen Overlay (From your brother's code) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[105] md:hidden flex flex-col justify-between bg-black/90 backdrop-blur-2xl p-6 pt-16"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-8 right-8 w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white active:scale-90 transition-transform"
              aria-label="Close Navigation Menu"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-3 my-auto mt-24">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8ab4f8] font-bold mb-2">
                Navigation
              </span>
              {navLinks.map((link, i) => {
                const sectionId = link === 'Home' ? 'hero' : link.toLowerCase();
                const isActive = activeSection === sectionId;

                return (
                  <motion.button
                    key={link}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    // Uses the merged handler!
                    onClick={() => handleMobileNavClick(link)}
                    className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all active:scale-[0.98] ${isActive
                      ? 'bg-white/10 border-[#8ab4f8]/50 text-white shadow-[0_0_20px_rgba(138,180,248,0.15)]'
                      : 'bg-white/[0.02] border-white/5 text-gray-300 hover:text-white'
                      }`}
                  >
                    <span className="text-lg font-heading font-bold tracking-wide">
                      {link}
                    </span>
                    <ArrowRight className={`w-4 h-4 ${isActive ? 'text-[#8ab4f8]' : 'text-gray-500'}`} />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;