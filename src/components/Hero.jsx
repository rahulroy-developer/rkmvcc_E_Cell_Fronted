import React from 'react';
import { Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const Hero = ({ isZoomed }) => {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const badgeVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] } } 
  };

  const textVariants = {
    hidden: { opacity: 0, x: 30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };
  
  const h1Words = "Igniting Minds. Building Futures.".split(" ");

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-20"
    >
      {/* Radial Gradient Contrast Protection */}
      <div className="fixed inset-0 z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_center,_rgba(5,5,5,0.7)_0%,_rgba(5,5,5,0.2)_100%)]" />

      {/* Main Content */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate={isZoomed ? "visible" : "hidden"}
        className="flex flex-col items-center md:items-end text-center md:text-right z-10 w-full max-w-xl md:max-w-none md:w-2/3 lg:w-3/5 md:ml-auto md:mr-20 lg:mr-40 pointer-events-auto px-2"
      >
        {/* Badge */}
        <motion.div variants={badgeVariants} className="mb-4 sm:mb-6 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full border border-luminescent/50 bg-black/40 backdrop-blur-md shadow-[0_0_15px_rgba(226,232,240,0.2)]">
          <span className="text-luminescent text-[11px] sm:text-xs md:text-sm font-medium uppercase tracking-wider">Welcome to RKMVCC E-Cell</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-heading font-bold text-brilliant tracking-tight leading-tight mb-4 sm:mb-6 max-w-3xl drop-shadow-lg flex flex-wrap justify-center md:justify-end gap-x-2.5 sm:gap-x-3 md:gap-x-5"
          initial="hidden"
          animate={isZoomed ? "visible" : "hidden"}
          variants={{
            visible: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } } 
          }}
        >
          {h1Words.map((word, i) => (
            <motion.span key={i} variants={textVariants}>
              {word}{i === 1 ? <br className="hidden md:block" /> : null}
            </motion.span>
          ))}
        </motion.h1>

        {/* Subheadline and CTA */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={isZoomed ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }} 
          className="flex flex-col items-center md:items-end w-full"
        >
          <p className="text-gray-300 text-sm sm:text-lg md:text-xl max-w-xl mb-6 sm:mb-10 font-sans leading-relaxed drop-shadow-md">
            From dorm rooms to startups. We fuel the ideas that shape tomorrow.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
            <button className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-brilliant text-obsidian font-semibold hover:scale-105 active:scale-95 transition-transform duration-300 shadow-[0_0_20px_rgba(255,255,255,0.3)] pointer-events-auto min-h-[44px]">
              Join the Network
            </button>
            <button className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-white/50 bg-black/30 backdrop-blur-sm text-white font-medium hover:bg-white/10 hover:border-white active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 group pointer-events-auto min-h-[44px]">
              Explore Events
              <Calendar size={18} className="group-hover:text-ice transition-colors" />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Hero;
