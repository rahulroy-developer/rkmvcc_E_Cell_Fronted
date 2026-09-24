import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, MapPin, ArrowUpRight, Sparkles, User,
  Lightbulb, Rocket, TrendingUp, BarChart3, DollarSign, Settings, Users, Award
} from 'lucide-react';
import Footer from './Footer';

// ==========================================
// 1. DATA CONSTANTS
// ==========================================
const events = [
  {
    id: 1, title: "Global Ideathon 2026", date: "Aug 24, 2026", time: "10:00 AM - 4:00 PM",
    location: "RKMVCC Main Campus", tag: "Upcoming",
    description: "Pitch your most innovative ideas to a panel of top venture capitalists and industry leaders. Over $10k in incubation grants available."
  },
  {
    id: 2, title: "Founders' Fireside Chat", date: "Sep 05, 2026", time: "6:00 PM - 8:00 PM",
    location: "Virtual (Zoom)", tag: "Registration Open",
    description: "An exclusive, unfiltered Q&A session with alumni founders who successfully scaled their startups from dorm rooms to Series A."
  },
  {
    id: 3, title: "Web3 & AI Hackathon", date: "Sep 15-17, 2026", time: "48 Hours",
    location: "Innovation Lab", tag: "Trending",
    description: "Build the future of decentralized AI. Mentorship from leading engineers and exclusive access to bleeding-edge APIs."
  },
  {
    id: 4, title: "Venture Capital Mixer", date: "Oct 12, 2026", time: "7:00 PM - 10:00 PM",
    location: "Downtown Tech Hub", tag: "Networking",
    description: "Connect with angel investors and seed-stage funds looking for the next unicorn. Bring your pitch deck and business cards."
  }
];

const speakers = [
  {
    id: 1, name: "Dr. Ananya Sharma", role: "Chief AI Architect", company: "NeuralScale",
    description: "Pioneered enterprise-level natural language processing and deep learning frameworks.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop"
  },
  {
    id: 2, name: "Rahul Verma", role: "Founder & CEO", company: "TechVentures",
    description: "Scaled a dorm-room SaaS startup to a $50M valuation in under three years.",
    image: "https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=400&auto=format&fit=crop"
  },
  {
    id: 3, name: "Priya Das", role: "Managing Partner", company: "Apex Capital",
    description: "Early-stage investor focusing on Web3 infrastructure and disruptive collegiate startups.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop"
  }
];

// ==========================================
// 2. ORBITAL ANIMATION COMPONENT
// ==========================================
const OrbitalEcosystem = () => {
  const icons = [BarChart3, Clock, Lightbulb, Settings, Users, DollarSign];
  const duration = 25; // Seconds for one full slow rotation

  return (
    <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center mt-10 lg:mt-0">
      <div className="absolute inset-0 rounded-full border border-dashed border-[#8ab4f8]/30 animate-[spin_40s_linear_infinite]" />
      <div className="absolute inset-10 rounded-full border border-white/5" />

      <div className="relative z-20 w-28 h-28 rounded-full bg-gradient-to-tr from-[#8ab4f8] to-blue-400 p-[1px] shadow-[0_0_50px_rgba(138,180,248,0.3)]">
        <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center">
          <span className="text-[#8ab4f8] font-bold tracking-widest uppercase text-sm">Startup</span>
        </div>
      </div>

      {icons.map((Icon, index) => {
        const angle = (360 / icons.length) * index;
        return (
          <motion.div
            key={index}
            animate={{ rotate: [angle, angle + 360] }}
            transition={{ duration, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 z-10"
          >
            <motion.div
              animate={{ rotate: [-angle, -(angle + 360)] }}
              transition={{ duration, repeat: Infinity, ease: "linear" }}
              className="absolute -top-6 left-1/2 -ml-6 w-12 h-12 bg-[#050505] border border-[#8ab4f8]/40 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(138,180,248,0.15)] text-[#8ab4f8]"
            >
              <Icon size={20} />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

// ==========================================
// 4. HELPER COMPONENTS FOR CARDS
// ==========================================
const EventCard = ({ event, isMobile }) => (
  <div
    className={`group relative flex flex-col justify-between rounded-2xl border border-white/5 bg-white/[0.02] p-6 md:p-8 shadow-sm backdrop-blur-sm transition-all duration-500 hover:bg-[#8ab4f8]/[0.02] hover:border-[#8ab4f8]/50 hover:shadow-[0_0_30px_rgba(138,180,248,0.15)] ${isMobile ? 'shrink-0 w-[85vw]' : 'w-full'}`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-[#8ab4f8]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none" />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-6">
        <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-300 transition-colors group-hover:border-[#8ab4f8]/40 group-hover:text-[#8ab4f8]">
          {event.tag}
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-zinc-400 group-hover:bg-[#8ab4f8]/10 group-hover:border-[#8ab4f8]/30 group-hover:text-[#8ab4f8] transition-all duration-300">
          <Calendar className="w-4 h-4" />
        </div>
      </div>
      <h3 className="text-2xl font-bold tracking-tight text-white mb-3">{event.title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed mb-8 group-hover:text-zinc-300 transition-colors duration-300">{event.description}</p>
    </div>
    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 pt-6 border-t border-white/5 group-hover:border-[#8ab4f8]/20 transition-colors duration-300 mt-auto">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-400 group-hover:text-zinc-300 transition-colors duration-300">
          <Clock className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#8ab4f8]" />
          <span>{event.date} • {event.time}</span>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-400 group-hover:text-zinc-300 transition-colors duration-300">
          <MapPin className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#8ab4f8]" />
          <span>{event.location}</span>
        </div>
      </div>
      <button className="inline-flex items-center justify-center rounded-lg text-sm font-semibold transition-all bg-white text-black hover:bg-[#8ab4f8] hover:scale-[1.02] active:scale-95 h-10 px-5 group/btn shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(138,180,248,0.4)] shrink-0">
        Register
        <ArrowUpRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
      </button>
    </div>
  </div>
);

const SpeakerCard = ({ speaker, isMobile }) => (
  <div
    className={`group relative rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden transition-all duration-500 hover:bg-[#8ab4f8]/[0.02] hover:border-[#8ab4f8]/50 hover:shadow-[0_0_30px_rgba(138,180,248,0.15)] ${isMobile ? 'shrink-0 w-[75vw] sm:w-[50vw]' : 'w-full'}`}
  >
    <div className="aspect-[4/3] overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent z-10 opacity-90 group-hover:opacity-60 transition-opacity duration-500" />
      <img src={speaker.image} alt={speaker.name} className="w-full h-full object-cover grayscale opacity-60 transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100" />
    </div>
    <div className="relative z-20 p-6 md:p-8 -mt-12">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-zinc-400 group-hover:text-[#8ab4f8] transition-colors duration-500" />
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 group-hover:text-white transition-colors duration-500">{speaker.company}</span>
      </div>
      <h3 className="text-xl font-bold text-white mb-1 transition-colors duration-300">{speaker.name}</h3>
      <p className="text-sm font-medium text-zinc-500 mb-5 group-hover:text-[#8ab4f8] transition-colors duration-500">{speaker.role}</p>
      <p className="text-sm text-zinc-400 leading-relaxed line-clamp-3 group-hover:text-zinc-300 transition-colors duration-500">"{speaker.description}"</p>
    </div>
    <div className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center opacity-0 -translate-y-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0 group-hover:border-[#8ab4f8]/40 group-hover:bg-[#8ab4f8]/20">
      <User className="w-4 h-4 text-white group-hover:text-[#8ab4f8] transition-colors" />
    </div>
  </div>
);

// ==========================================
// 5. MAIN PAGE COMPONENT
// ==========================================
const Events = ({ onNavClick }) => {
  const [activeTab, setActiveTab] = useState('events');

  // Scroll Animation Configurations
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.1 } }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-20 w-full min-h-screen bg-[#050505] text-zinc-50 pt-32 pb-24 overflow-x-hidden"
    >
      {/* Background Grid */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none fixed"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)'
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 space-y-32">

        {/* ================= SECTION 1: WHO ARE WE? ================= */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="flex flex-col lg:flex-row items-center justify-between gap-16"
        >
          <div className="w-full lg:w-1/2">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Who are <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8ab4f8] to-zinc-400">we?</span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed mb-10">
              E-Cell RKMVCC is an institute body run by students, devoted to acting as a symbiotic link between young entrepreneurs and the existing ecosystem. We are the hub where startups meet, collaborate, and innovate.
            </p>
            <div className="flex flex-wrap items-center gap-10">
              <div>
                <h3 className="text-4xl font-bold text-white mb-1">50K+</h3>
                <p className="text-[#8ab4f8] text-xs uppercase tracking-widest font-semibold">Social Reach</p>
              </div>
              <div className="hidden sm:block w-px h-12 bg-white/10" />
              <div>
                <h3 className="text-4xl font-bold text-white mb-1">108</h3>
                <p className="text-[#8ab4f8] text-xs uppercase tracking-widest font-semibold">Startups Supported</p>
              </div>
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <OrbitalEcosystem />
          </div>
        </motion.div>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* ================= SECTION 2: WHAT WE DO? ================= */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="flex flex-col items-center"
        >
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">What we do?</h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Through our core philosophy of "Learn, Build, and Scale", we foster entrepreneurial minds and cultivate a culture bound for success.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {[
              { title: "Learn", icon: Lightbulb, desc: "Master the fundamentals of the entrepreneurial journey through 'E-Mentorship' and immersive workshops.", btn: "Start Learning" },
              { title: "Build", icon: Rocket, desc: "Deep dive into creating solutions for tomorrow with initiatives like 'Build With Us' and hands-on hackathons.", btn: "Build With Us" },
              { title: "Scale", icon: TrendingUp, desc: "Network with alumni, get incubated, and seize the opportunity to pitch your product to Angel Investors.", btn: "Scale Up" }
            ].map((pillar, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="group relative flex flex-col items-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-8 transition-all duration-500 hover:bg-[#8ab4f8]/[0.02] hover:border-[#8ab4f8]/50 hover:shadow-[0_0_30px_rgba(138,180,248,0.15)]"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-[#8ab4f8]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none" />
                <div className="relative z-10 w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 group-hover:bg-[#8ab4f8]/20 group-hover:border-[#8ab4f8]/50">
                  <pillar.icon className="w-8 h-8 text-white group-hover:text-[#8ab4f8] transition-colors" />
                </div>
                <h3 className="relative z-10 text-2xl font-bold text-white mb-3">{pillar.title}</h3>
                <p className="relative z-10 text-sm text-zinc-400 leading-relaxed mb-8 flex-1">{pillar.desc}</p>
                <button className="relative z-10 w-full py-2.5 rounded-lg border border-white/10 bg-black text-zinc-300 text-sm font-semibold hover:bg-white hover:text-black transition-all">
                  {pillar.btn}
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* ================= SECTION 3: EVENTS & INITIATIVES ================= */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeUp} className="flex flex-col items-start gap-8 mb-12">
            <div className="max-w-3xl">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
                Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-400 to-zinc-600">Initiatives</span>
              </h2>
              <p className="text-zinc-400 text-lg leading-relaxed">
                Join our high-impact events and interact with industry titans.
              </p>
            </div>

            {/* IMPACT STATS FOR EVENTS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              {[
                { icon: Calendar, value: "12+", label: "Events Hosted" },
                { icon: Users, value: "500+", label: "Participants" },
                { icon: Award, value: "₹1 Lakh+", label: "Total Prize Pool" }
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-4 p-5 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-lg bg-[#8ab4f8]/10 border border-[#8ab4f8]/20 flex items-center justify-center shrink-0">
                    <stat.icon className="w-5 h-5 text-[#8ab4f8]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white leading-none mb-1">{stat.value}</h3>
                    <p className="text-zinc-500 text-xs uppercase tracking-wider font-semibold">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* SHADCN TABS */}
            <div className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-900/80 p-1.5 border border-zinc-800/80 backdrop-blur-md w-full sm:w-auto mt-4">
              {['events', 'speakers'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative inline-flex w-full sm:w-auto items-center justify-center whitespace-nowrap rounded-lg px-8 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none z-10 ${activeTab === tab ? 'text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                >
                  {tab === 'events' ? 'Schedule' : 'Hall of Fame'}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="shadcn-tab-indicator"
                      className="absolute inset-0 bg-white rounded-lg shadow-sm -z-10"
                      initial={false}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>

          {/* DYNAMIC GRIDS */}
          <AnimatePresence mode="wait">

            {/* EVENTS LIST */}
            {activeTab === 'events' && (
              <motion.div
                key="events"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="w-full relative"
              >
                {/* --- DESKTOP PREMIUM GRID --- */}
                <div className="hidden md:grid grid-cols-2 gap-6 w-full">
                  {events.map((event) => (
                    <EventCard key={`desktop-${event.id}`} event={event} />
                  ))}
                </div>

                {/* --- MOBILE MARQUEE --- */}
                <div className="md:hidden w-[calc(100%+3rem)] -mx-6 overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
                  <motion.div
                    className="flex w-max"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ duration: 40, ease: "linear", repeat: Infinity }}
                  >
                    <div className="flex gap-4 pr-4 w-max items-stretch">
                      {events.map((event) => (
                        <EventCard key={`mobile-set1-${event.id}`} event={event} isMobile />
                      ))}
                    </div>
                    <div className="flex gap-4 pr-4 w-max items-stretch">
                      {events.map((event) => (
                        <EventCard key={`mobile-set2-${event.id}`} event={event} isMobile />
                      ))}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* SPEAKERS LIST */}
            {activeTab === 'speakers' && (
              <motion.div
                key="speakers"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="w-full relative"
              >
                {/* --- DESKTOP PREMIUM GRID --- */}
                <div className="hidden md:grid grid-cols-3 gap-6 w-full">
                  {speakers.map((speaker) => (
                    <SpeakerCard key={`desktop-${speaker.id}`} speaker={speaker} />
                  ))}
                </div>

                {/* --- MOBILE MARQUEE --- */}
                <div className="md:hidden w-[calc(100%+3rem)] -mx-6 overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
                  <motion.div
                    className="flex w-max"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ duration: 40, ease: "linear", repeat: Infinity }}
                  >
                    <div className="flex gap-4 pr-4 w-max items-stretch">
                      {speakers.map((speaker) => (
                        <SpeakerCard key={`mobile-set1-${speaker.id}`} speaker={speaker} isMobile />
                      ))}
                    </div>
                    <div className="flex gap-4 pr-4 w-max items-stretch">
                      {speakers.map((speaker) => (
                        <SpeakerCard key={`mobile-set2-${speaker.id}`} speaker={speaker} isMobile />
                      ))}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>

      </div>
      <Footer onNavClick={onNavClick} />
    </motion.section>
  );
};

export default Events;