import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Calendar, ArrowRight, FileText, Zap } from 'lucide-react';
import Footer from './Footer';

const notices = [
  {
    id: 1,
    title: "E-Summit 2026 Registration Now Open",
    date: "Aug 20, 2026",
    tag: "Urgent",
    tagColor: "bg-red-500/20 text-red-400 border-red-500/30",
    description: "The flagship event of RKMVCC E-Cell is back! Early bird registrations close in 5 days. Grab your passes to interact with industry leaders, pitch your ideas, and win from a prize pool of $50k.",
    isLarge: true, // Will span multiple columns
    icon: <Zap className="w-6 h-6 text-red-400" />
  },
  {
    id: 2,
    title: "Incubatee Applications",
    date: "Aug 15, 2026",
    tag: "Incubation",
    tagColor: "bg-[#8ab4f8]/20 text-[#8ab4f8] border-[#8ab4f8]/30",
    description: "Apply for the Fall 2026 Cohort to receive mentorship, workspace, and up to $5k in equity-free grants.",
    icon: <FileText className="w-5 h-5 text-[#8ab4f8]" />
  },
  {
    id: 3,
    title: "Building Scalable MVPs",
    date: "Aug 10, 2026",
    tag: "Workshop",
    tagColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    description: "Join us this Friday at the Innovation Lab for a hands-on technical workshop on rapidly prototyping.",
    icon: <Calendar className="w-5 h-5 text-emerald-400" />
  },
  {
    id: 4,
    title: "Alumni Mixer Postponed",
    date: "Aug 05, 2026",
    tag: "Update",
    tagColor: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
    description: "The Q3 Alumni Networking Mixer has been postponed to next month. Updated schedules will be emailed.",
    icon: <Bell className="w-5 h-5 text-zinc-300" />
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  },
  exit: { opacity: 0, transition: { duration: 0.3 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  }
};

const Notice = ({ onNavClick }) => {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      // Full screen internal scroll area
      className="relative z-20 flex flex-col justify-between w-full h-screen overflow-y-auto overflow-x-hidden bg-[#050505] text-zinc-50 pt-32 hide-scrollbar"
    >
      {/* Vercel-style Faded Grid Background */}
      <div
        className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none -z-10"
        style={{
          maskImage: 'radial-gradient(circle at 50% 30%, #000 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 30%, #000 20%, transparent 80%)'
        }}
      />
      
      {/* Subtle top glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[#8ab4f8]/10 blur-[120px] pointer-events-none -z-10 rounded-full" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 shrink-0 pb-20">
        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center gap-6 mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center rounded-full border border-[#8ab4f8]/30 bg-[#8ab4f8]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#8ab4f8] backdrop-blur-md mb-2 shadow-[0_0_20px_rgba(138,180,248,0.2)]"
          >
            <Bell className="w-3.5 h-3.5 mr-2 inline animate-pulse" />
            Official Updates
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter text-white"
          >
            Notice <span className="text-transparent bg-clip-text bg-gradient-to-br from-[#8ab4f8] via-white to-zinc-500">Board</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-400 text-lg md:text-xl max-w-2xl font-medium"
          >
            Stay updated with the latest announcements, deadlines, and crucial news from the Entrepreneurship Cell.
          </motion.p>
        </div>

        {/* --- BENTO GRID --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 grid-flow-dense"
        >
          {notices.map((notice, i) => {
            // Mobile pattern: 1st full width, 2nd & 3rd half width, 4th full width...
            const mobileSpan = i % 3 === 0 ? 'col-span-2' : 'col-span-1';
            const desktopSpan = notice.isLarge ? 'md:col-span-2 lg:col-span-2' : 'md:col-span-1 lg:col-span-1';

            return (
              <motion.div
                key={notice.id}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                className={`group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.02] p-5 md:p-8 shadow-xl backdrop-blur-xl transition-all duration-500 hover:bg-[#8ab4f8]/[0.02] hover:border-[#8ab4f8]/40 hover:shadow-[0_20px_40px_rgba(138,180,248,0.1)] overflow-hidden ${mobileSpan} ${desktopSpan}`}
              >
                {/* Glowing Top Border Accent */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#8ab4f8]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Subtle Inner Glow on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#8ab4f8]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                <div className="relative z-10 flex-1">
                  {/* Header Row: Icon & Tag */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-[#8ab4f8]/20 group-hover:border-[#8ab4f8]/50 transition-colors duration-500 shadow-inner">
                      {notice.icon}
                    </div>
                    <span className={`self-start sm:self-auto px-2.5 py-1 md:px-3 md:py-1 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider border ${notice.tagColor}`}>
                      {notice.tag}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className={`${mobileSpan === 'col-span-1' ? 'text-lg' : 'text-xl sm:text-2xl'} md:text-3xl font-bold tracking-tight text-white mb-3 md:mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#8ab4f8] transition-all duration-300 leading-snug line-clamp-3 md:line-clamp-none`}>
                    {notice.title}
                  </h3>
                  
                  <p className={`text-zinc-400 text-xs sm:text-sm md:text-base leading-relaxed mb-6 md:mb-8 ${mobileSpan === 'col-span-1' ? 'hidden md:block' : 'line-clamp-2 md:line-clamp-none'}`}>
                    {notice.description}
                  </p>
                </div>

                {/* Footer: Date & CTA */}
                <div className="relative z-10 flex items-center justify-between pt-4 md:pt-6 border-t border-white/5 group-hover:border-white/10 transition-colors duration-500 mt-auto">
                  <div className={`flex items-center gap-1.5 md:gap-2 text-zinc-500 font-medium text-[10px] sm:text-xs md:text-sm group-hover:text-zinc-300 transition-colors ${mobileSpan === 'col-span-1' ? 'flex-col items-start gap-0.5' : ''}`}>
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <Calendar className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{notice.date}</span>
                    </div>
                  </div>
                  
                  <button className="flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 text-zinc-400 group-hover:bg-[#8ab4f8] group-hover:text-black transition-all duration-500 shrink-0">
                    <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
      
      <Footer onNavClick={onNavClick} />
    </motion.section>
  );
};

export default Notice;
