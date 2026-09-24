import React from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Building2, ArrowRight } from 'lucide-react';
import { FiFacebook, FiTwitter, FiLinkedin, FiInstagram } from 'react-icons/fi';

const navLinks = [
  { name: 'Home', section: 'hero' },
  { name: 'About', section: 'about' },
  { name: 'Notice', section: 'notice' },
  { name: 'Events', section: 'events' },
  { name: 'Team', section: 'team' },
  { name: 'Gallery', section: 'gallery' },
  { name: 'Contact', section: 'contact' },
];

const socialLinks = [
  { name: 'LinkedIn', url: '#', Icon: FiLinkedin },
  { name: 'Instagram', url: '#', Icon: FiInstagram },
  { name: 'Twitter', url: '#', Icon: FiTwitter },
  { name: 'Facebook', url: '#', Icon: FiFacebook },
];

const contactInfo = {
  name: "Entrepreneurship Cell",
  address: "RKMVCC, Rahara, Kolkata, WB 700118",
  email: "ecell@rkmvcc.in"
};

// ==========================================
// 1. STATIC 3D CSS GLOBE (Bug-free & Instant)
// ==========================================
const StaticGlobe = ({ className }) => {
  return (
    <div className={`relative rounded-full overflow-hidden ${className}`}>

      {/* Deep inner shadow to create the illusion of a 3D sphere */}
      <div className="absolute inset-0 rounded-full shadow-[inset_-40px_-30px_60px_rgba(0,0,0,0.9),inset_10px_10px_40px_rgba(255,255,255,0.15)] z-10 pointer-events-none" />

      {/* Earth Texture (Using your existing local image, perfectly framed on India) */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: "url('/earth_atmos_2048.jpg')",
          backgroundSize: '240%',
          backgroundPosition: '72% 38%', // Coordinates centered on South Asia
          backgroundRepeat: 'no-repeat',
          filter: 'contrast(1.2) brightness(0.8)' // Makes it moody and premium
        }}
      />

      {/* Custom Radar Ping for Kolkata */}
      {/* Adjusted coordinates to match Kolkata's actual position on this specific map projection */}
      <div className="absolute top-[37%] left-[72%] z-30 flex flex-col items-center group">
        {/* Animated Ping Marker */}
        <div className="relative flex items-center justify-center">
          <span className="absolute w-12 h-12 bg-[#8ab4f8] rounded-full animate-ping opacity-20 group-hover:opacity-40 transition-opacity" />
          <span className="absolute w-6 h-6 bg-[#8ab4f8]/40 rounded-full animate-pulse" />
          <span className="relative w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_15px_2px_#8ab4f8]" />
        </div>
        {/* HUD Label */}
        <div className="mt-2 bg-[#050505]/90 backdrop-blur-md border border-[#8ab4f8]/30 px-3 py-1.5 rounded-md text-[10px] font-mono tracking-[0.2em] text-[#8ab4f8] uppercase shadow-[0_0_20px_rgba(138,180,248,0.2)] pointer-events-none translate-x-4">
          Kolkata
        </div>
      </div>

    </div>
  );
};

// ==========================================
// 2. MAIN FOOTER COMPONENT
// ==========================================
const Footer = ({ onNavClick }) => {
  const currentYear = new Date().getFullYear();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <footer className="relative w-full bg-[#020202] text-white overflow-hidden mt-auto border-t border-white/5 z-50 shrink-0">

      {/* Massive Background Typography */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center items-end pointer-events-none overflow-hidden h-full z-0 select-none">
        <h1 className="text-[15vw] font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white/[0.03] to-transparent translate-y-[25%]">
          E-CELL
        </h1>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto pt-20 pb-8 px-6 md:px-12">

        {/* --- PREMIUM CTA SECTION (Skipmatrix Style) --- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-start justify-center gap-4 md:gap-6 mb-16 md:mb-24 p-8 md:p-16 rounded-3xl bg-gradient-to-r from-[#180a2b] via-[#0a0a0f] to-[#050505] border border-white/10 shadow-2xl relative overflow-hidden text-left"
        >

          {/* THE STATIC GLOBE CONTAINER */}
          <div className="absolute right-[-80%] sm:right-[-40%] lg:right-[-10%] top-1/2 -translate-y-1/2 w-[500px] h-[500px] md:w-[800px] md:h-[800px] pointer-events-none z-0 opacity-50 md:opacity-100">

            {/* The multi-color Aura behind the globe */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-gradient-to-tr from-emerald-500 via-purple-500 to-indigo-500 rounded-full blur-[80px] opacity-30 mix-blend-screen z-0" />

            {/* The Static Globe */}
            <StaticGlobe className="absolute inset-0 w-full h-full z-10 opacity-90 border border-white/5" />

            {/* Fade out the left edge (Sits ON TOP of the globe to blend into background) */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0f] via-[#0a0a0f]/80 to-transparent z-20" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#050505_100%)] z-20 opacity-60" />
          </div>

          {/* CTA TEXT CONTENT */}
          <div className="max-w-xl text-center md:text-left relative z-30 space-y-5">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              Ready to build the future?
            </h2>
            <p className="text-zinc-400 text-lg md:text-xl font-medium max-w-md">
              Join the ecosystem. Connect with innovators, investors, and visionaries shaping the next generation.
            </p>

            <button
              onClick={() => onNavClick('contact')}
              className="mt-4 flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-white text-black font-bold tracking-wide hover:bg-zinc-200 active:scale-95 transition-all duration-300 w-fit mx-auto md:mx-0 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              Get started
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </motion.div>

        {/* --- MAIN FOOTER COLUMNS --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 mb-16 relative z-10 text-left"
        >
          {/* 1. Brand & Socials */}
          <motion.div variants={itemVariants} className="md:col-span-5 space-y-6 md:space-y-8 pr-0 md:pr-4 flex flex-col items-start">
            <div
              className="flex items-center gap-4 group cursor-pointer w-fit"
              onClick={() => onNavClick('hero')}
            >
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-white/10 to-white/0 border border-white/10 group-hover:border-[#8ab4f8]/50 group-hover:shadow-[0_0_30px_rgba(138,180,248,0.2)] transition-all duration-500 shadow-inner group-hover:rotate-6">
                <img src="/logo.jpg" alt="Logo" className="w-10 h-10 rounded-xl" />
              </div>
              <span className="font-bold text-3xl tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#8ab4f8] transition-all duration-500">
                RKMVCC E-Cell
              </span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm font-medium">
              Shaping future innovators through excellence in entrepreneurship, mentorship, and industry collaboration. We don't just dream; we build.
            </p>
            <div className="flex gap-4 pt-4">
              {socialLinks.map((social) => {
                const Icon = social.Icon;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-zinc-400 hover:bg-gradient-to-br hover:from-[#8ab4f8] hover:to-blue-600 hover:border-transparent hover:text-white hover:-translate-y-1.5 transition-all duration-300 shadow-lg hover:shadow-[0_10px_20px_rgba(138,180,248,0.3)]"
                    aria-label={social.name}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </motion.div>

          {/* 2. Quick Links */}
          <motion.div variants={itemVariants} className="md:col-span-3 lg:pl-8 flex flex-col items-start">
            <h3 className="font-bold text-sm mb-8 text-white tracking-widest uppercase">
              Quick links
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <button
                    onClick={() => onNavClick(link.section)}
                    className="group flex items-center text-zinc-400 hover:text-white transition-all text-sm font-medium"
                  >
                    <span className="w-0 h-px bg-[#8ab4f8] mr-0 group-hover:w-3 group-hover:mr-2 transition-all duration-300 ease-out opacity-0 group-hover:opacity-100" />
                    <span className="group-hover:translate-x-1 transition-transform duration-300">{link.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* 3. Contact Info */}
          <motion.div variants={itemVariants} className="md:col-span-4 flex flex-col items-start">
            <h3 className="font-bold text-sm mb-8 text-white tracking-widest uppercase">
              Reach Out
            </h3>
            <ul className="space-y-6 w-full">
              <li className="flex flex-row items-start gap-4 md:gap-5 group w-full">
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/10 group-hover:bg-[#8ab4f8]/10 group-hover:border-[#8ab4f8]/30 transition-all duration-300 shrink-0">
                  <Building2 className="w-5 h-5 text-zinc-500 group-hover:text-[#8ab4f8] transition-colors" />
                </div>
                <div className="pt-1 flex flex-col items-start">
                  <span className="text-white text-sm font-bold block mb-1">Headquarters</span>
                  <span className="text-zinc-400 text-sm block group-hover:text-zinc-300 transition-colors text-left">
                    {contactInfo.name}
                  </span>
                </div>
              </li>
              <li className="flex flex-row items-start gap-4 md:gap-5 group w-full">
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/10 group-hover:bg-[#8ab4f8]/10 group-hover:border-[#8ab4f8]/30 transition-all duration-300 shrink-0">
                  <MapPin className="w-5 h-5 text-zinc-500 group-hover:text-[#8ab4f8] transition-colors" />
                </div>
                <div className="pt-1 flex flex-col items-start">
                  <span className="text-white text-sm font-bold block mb-1">Location</span>
                  <span className="text-zinc-400 text-sm block group-hover:text-zinc-300 transition-colors text-left">
                    {contactInfo.address}
                  </span>
                </div>
              </li>
              <li className="flex flex-row items-start gap-4 md:gap-5 group w-full">
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/10 group-hover:bg-[#8ab4f8]/10 group-hover:border-[#8ab4f8]/30 transition-all duration-300 shrink-0">
                  <Mail className="w-5 h-5 text-zinc-500 group-hover:text-[#8ab4f8] transition-colors" />
                </div>
                <div className="pt-1 flex flex-col items-start w-full min-w-0">
                  <span className="text-white text-sm font-bold block mb-1">Email</span>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="text-zinc-400 text-sm hover:text-[#8ab4f8] transition-colors truncate block w-full text-left"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              </li>
            </ul>
          </motion.div>
        </motion.div>

        {/* --- BOTTOM BAR --- */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left relative z-10"
        >
          <p className="text-zinc-600 text-xs font-medium">
            © {currentYear} RKMVCC Entrepreneurship Cell. All rights reserved.
          </p>
          <div className="flex gap-8 text-xs font-medium">
            <a href="#" className="text-zinc-600 hover:text-zinc-300 transition-colors">Privacy policy</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-300 transition-colors">Terms of service</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;