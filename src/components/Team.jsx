import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLinkedin, FiGithub, FiInstagram } from 'react-icons/fi';
import { teamData } from '../data/teamData';
import Footer from './Footer';

// --- ANIMATION VARIANTS ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  },
  exit: { opacity: 0, transition: { duration: 0.2 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  }
};

// --- REUSABLE ORBITAL AVATAR CARD ---
const ProfileCard = ({ person, sizeClass = "w-32 h-32 md:w-36 md:h-36" }) => {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center text-center group cursor-pointer"
    >
      {/* 
        Circular Avatar Container 
        Added 'mt-8' to ensure there is physical space above the avatar for the icons to pop into!
      */}
      <div className={`relative ${sizeClass} mb-6 mt-8`}>

        {/* Base Image Ring (z-20: Sits ON TOP to hide the resting icons) */}
        <div className="absolute inset-0 rounded-full overflow-hidden ring-2 ring-white/10 group-hover:ring-[#8ab4f8]/50 transition-all duration-500 shadow-xl group-hover:shadow-[0_0_30px_rgba(138,180,248,0.3)] z-20 bg-[#050505]">
          <img
            src={person.image}
            alt={person.name}
            // Colorful by default, smoothly scales up on hover
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
          />
        </div>

        {/* --- ORBITAL SOCIAL ICONS (z-10: Hidden behind the image initially) --- */}

        {/* Left Icon (LinkedIn) : -45 Degrees */}
        <div className="absolute inset-0 z-10 -rotate-45 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-500 delay-[50ms] translate-y-6 scale-50 opacity-0 group-hover:-translate-y-[85%] group-hover:scale-100 group-hover:opacity-100 pointer-events-auto">
            <a
              href={person.linkedin || "#"}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-zinc-400 hover:bg-[#8ab4f8] hover:text-black hover:border-[#8ab4f8] hover:shadow-[0_0_15px_rgba(138,180,248,0.5)] transition-all duration-300 rotate-45"
            >
              <FiLinkedin className="w-4 h-4 md:w-5 md:h-5" />
            </a>
          </div>
        </div>

        {/* Center Icon (GitHub) : Top Dead Center */}
        <div className="absolute inset-0 z-10 rotate-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-500 translate-y-6 scale-50 opacity-0 group-hover:-translate-y-[85%] group-hover:scale-100 group-hover:opacity-100 pointer-events-auto">
            <a
              href={person.github || "#"}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-zinc-400 hover:bg-[#8ab4f8] hover:text-black hover:border-[#8ab4f8] hover:shadow-[0_0_15px_rgba(138,180,248,0.5)] transition-all duration-300"
            >
              <FiGithub className="w-4 h-4 md:w-5 md:h-5" />
            </a>
          </div>
        </div>

        {/* Right Icon (Instagram) : +45 Degrees */}
        <div className="absolute inset-0 z-10 rotate-45 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-500 delay-[100ms] translate-y-6 scale-50 opacity-0 group-hover:-translate-y-[85%] group-hover:scale-100 group-hover:opacity-100 pointer-events-auto">
            <a
              href={person.instagram || "#"}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-zinc-400 hover:bg-[#8ab4f8] hover:text-black hover:border-[#8ab4f8] hover:shadow-[0_0_15px_rgba(138,180,248,0.5)] transition-all duration-300 -rotate-45"
            >
              <FiInstagram className="w-4 h-4 md:w-5 md:h-5" />
            </a>
          </div>
        </div>

      </div>

      {/* Elegant Typography Details */}
      <h3 className="text-xl font-bold tracking-tight text-white group-hover:text-[#8ab4f8] transition-colors duration-300">
        {person.name}
      </h3>
      <p className="text-sm font-medium text-zinc-400 mt-1">
        {person.role}
      </p>
    </motion.div>
  );
};

const Team = ({ onNavClick }) => {
  const departments = Object.keys(teamData.departments);
  const [activeTab, setActiveTab] = useState(departments[0]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-20 flex flex-col justify-between w-full min-h-screen bg-[#050505] text-zinc-50 pt-24 md:pt-32 overflow-x-hidden"
    >
      {/* Vercel-style Faded Grid Background */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none fixed"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)'
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 shrink-0 pb-20">

        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center gap-4 md:gap-6 mb-20 md:mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center rounded-full border border-[#8ab4f8]/30 bg-[#8ab4f8]/10 px-3 py-1 md:px-4 md:py-1.5 text-[10px] md:text-xs font-semibold text-[#8ab4f8] backdrop-blur-md uppercase tracking-widest"
          >
            The Roster
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-white leading-tight"
          >
            Meet the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8ab4f8] to-zinc-400">Visionaries</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-400 text-sm sm:text-base md:text-xl max-w-2xl px-4"
          >
            The elite minds architecting the future of entrepreneurship and innovation at RKMVCC.
          </motion.p>
        </div>

        {/* --- TIER 1: THE HELM (Executives) --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="relative mb-24 md:mb-32"
        >
          {/* Massive Ambient Background Glow behind leaders */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[700px] h-[200px] md:h-[400px] bg-[#8ab4f8]/10 rounded-full blur-[80px] md:blur-[120px] pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-32 relative z-10">
            {teamData.executives.map(exec => (
              <ProfileCard key={exec.id} person={exec} sizeClass="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64" />
            ))}
          </div>
        </motion.div>

        {/* --- TIER 2: CORE DIRECTORS (Heads) --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="mb-24 md:mb-40"
        >
          <div className="flex items-center justify-center gap-4 md:gap-6 mb-12 md:mb-16">
            <div className="h-px w-full max-w-[40px] md:max-w-[100px] bg-gradient-to-r from-transparent to-white/20" />
            <h2 className="text-xl sm:text-2xl md:text-4xl font-bold text-white tracking-tight shrink-0 uppercase font-heading text-center">Core Directors</h2>
            <div className="h-px w-full max-w-[40px] md:max-w-[100px] bg-gradient-to-l from-transparent to-white/20" />
          </div>

          {/* Adjusted gap and flex-wrap for mobile */}
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 md:gap-24">
            {teamData.heads.map(head => (
              <ProfileCard key={head.id} person={head} sizeClass="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48" />
            ))}
          </div>
        </motion.div>

        {/* --- TIER 3: THE SQUADS (Split Pane Layout) --- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row gap-8 lg:gap-24"
        >
          {/* LEFT PANE: Sticky Department Menu */}
          <div className="w-full lg:w-1/3 lg:sticky lg:top-32 h-fit mb-4 lg:mb-0">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 md:mb-6 tracking-tight text-center lg:text-left">The Squads</h2>
            <p className="text-zinc-400 mb-8 md:mb-10 leading-relaxed text-sm sm:text-base md:text-lg text-center lg:text-left">
              The specialized task forces and creative minds executing our vision behind the scenes.
            </p>

            {/* Desktop Vertical Menu */}
            <div className="hidden lg:flex flex-col gap-3">
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setActiveTab(dept)}
                  className={`text-left px-6 py-4 rounded-xl transition-all duration-300 relative text-sm font-semibold tracking-wide ${activeTab === dept ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  {activeTab === dept && (
                    <motion.div
                      layoutId="desktopActiveDept"
                      className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  {dept}
                </button>
              ))}
            </div>

            {/* Mobile Horizontal Menu */}
            <div className="flex lg:hidden overflow-x-auto hide-scrollbar gap-2 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setActiveTab(dept)}
                  className={`shrink-0 px-4 py-2 sm:px-6 sm:py-3 rounded-full transition-all duration-300 relative text-[11px] sm:text-xs font-semibold tracking-wide border ${activeTab === dept ? 'text-white border-[#8ab4f8]/30 bg-[#8ab4f8]/10' : 'text-zinc-500 border-white/5 bg-white/5 hover:text-zinc-300'
                    }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT PANE: Avatars Grid */}
          <div className="w-full lg:w-2/3 min-h-[400px] md:min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-8"
              >
                {teamData.departments[activeTab].map((member) => (
                  <ProfileCard key={member.id} person={member} sizeClass="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

        </motion.div>
      </div>

      <Footer onNavClick={onNavClick} />
    </motion.section>
  );
};

export default Team;