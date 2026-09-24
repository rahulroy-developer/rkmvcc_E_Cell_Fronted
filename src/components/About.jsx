import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Target, Zap, Globe2, Sparkles } from 'lucide-react';

const About = () => {
  const containerVariants = {
    hidden: { opacity: 0, x: 40 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.1 }
    },
    exit: { opacity: 0, x: 30, transition: { duration: 0.4 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  const pillars = [
    {
      icon: Target,
      title: 'Igniting Ideas',
      desc: 'Transforming dorm-room concepts into scalable ventures through tailored mentorship and pre-incubation.'
    },
    {
      icon: Zap,
      title: 'Building Futures',
      desc: 'Equipping students with modern entrepreneurial skills to build and lead high-impact startups.'
    },
    {
      icon: Globe2,
      title: 'Global Impact',
      desc: 'Rooted in West Bengal, solving pressing industrial and societal challenges on a global scale.'
    }
  ];

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="relative w-full min-h-[100svh] flex items-end md:items-center justify-center md:justify-end px-4 sm:px-8 md:px-12 lg:px-20 pt-24 pb-8 md:pb-16 pointer-events-none"
    >
      {/* Mobile Map Background (Overrides Globe) */}
      <div className="absolute inset-0 z-0 md:hidden bg-[#050505]">
        <motion.div 
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.85 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute top-0 left-0 w-full h-[65vh]"
        >
          <img 
            src="/rkmvcc.png" 
            alt="RKMVCC Location Map"
            className="w-full h-full object-cover"
          />
          {/* Smooth gradient fade into the black background */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/10 via-[#050505]/50 to-[#050505]" />
        </motion.div>
      </div>

      {/* Mobile Location Badge (Anchored to the map, hidden on desktop) */}
      <motion.div variants={itemVariants} className="absolute top-[30vh] left-1/2 -translate-x-1/2 md:hidden inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 border border-white/20 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-xl pointer-events-auto z-20">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8ab4f8] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#8ab4f8]" />
        </span>
        <MapPin className="w-4 h-4 text-[#8ab4f8]" />
        <span className="text-[11px] font-bold tracking-[0.2em] text-[#e2e8f0] uppercase">Khardaha, West Bengal</span>
      </motion.div>

      <div className="w-full max-w-lg md:w-[500px] lg:w-[540px] pointer-events-auto z-20">

        {/* Glassmorphic Bento Card */}
        <div className="relative overflow-hidden bg-black/60 backdrop-blur-2xl border border-white/10 rounded-[1.5rem] sm:rounded-3xl p-5 sm:p-6 md:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.7)]">

          {/* Subtle Ambient Glow */}
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-[#8ab4f8]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Desktop Location Badge (Hidden on Mobile) */}
          <motion.div variants={itemVariants} className="hidden md:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-3 sm:mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8ab4f8] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8ab4f8]" />
            </span>
            <MapPin className="w-3.5 h-3.5 text-[#8ab4f8]" />
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#e2e8f0] uppercase">Khardaha, West Bengal</span>
          </motion.div>

          {/* Heading */}
          <motion.h2 variants={itemVariants} className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-white tracking-tight leading-tight mb-2 sm:mb-3">
            Our Vision at <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8ab4f8] to-[#e2e8f0]">RKMVCC</span>
          </motion.h2>

          {/* Subtitle / Intro */}
          <motion.p variants={itemVariants} className="text-gray-300 text-xs sm:text-sm md:text-base leading-relaxed mb-5 sm:mb-6 font-light">
            Empowering the next generation of collegiate innovators to move beyond seeking jobs—and start creating them.
          </motion.p>

          {/* Three Pillar Cards */}
          <div className="space-y-2.5">
            {pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="group flex items-start gap-3.5 p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-white/15 transition-all duration-300"
                >
                  <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-105 group-hover:bg-[#8ab4f8]/10 group-hover:border-[#8ab4f8]/30 transition-all duration-300">
                    <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#8ab4f8]" />
                  </div>
                  <div>
                    <h3 className="text-white text-[13px] md:text-sm font-semibold mb-0.5">{pillar.title}</h3>
                    <p className="text-gray-400 text-[11px] md:text-xs leading-relaxed">{pillar.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </div>
    </motion.section>
  );
};

export default About;