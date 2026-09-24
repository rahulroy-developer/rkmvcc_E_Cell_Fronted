import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Send, User, MessageSquare } from 'lucide-react';
import Footer from './Footer';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  },
  exit: { opacity: 0, transition: { duration: 0.3 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  }
};

const Contact = ({ onNavClick }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Dummy submit action
    alert("Thanks for reaching out! We will get back to you soon.");
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      // Internal scroll for safety
      className="relative z-20 flex flex-col justify-between w-full min-h-screen h-screen overflow-y-auto overflow-x-hidden bg-[#050505] text-zinc-50 pt-32 hide-scrollbar"
    >
      {/* Vercel-style Faded Grid Background */}
      <div
        className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none -z-10"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000 30%, transparent 100%)'
        }}
      />
      
      {/* Subtle background glow */}
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#8ab4f8]/5 blur-[150px] pointer-events-none -z-10 rounded-full" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 shrink-0 pb-20 w-full">
        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center gap-6 mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center rounded-full border border-[#8ab4f8]/30 bg-[#8ab4f8]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#8ab4f8] backdrop-blur-md mb-2 shadow-[0_0_20px_rgba(138,180,248,0.2)]"
          >
            <Mail className="w-3.5 h-3.5 mr-2 inline" />
            Contact Us
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter text-white"
          >
            Get In <span className="text-transparent bg-clip-text bg-gradient-to-br from-[#8ab4f8] via-white to-zinc-500">Touch</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-400 text-lg md:text-xl max-w-2xl font-medium"
          >
            Have a question, an idea, or want to partner with us? Drop us a line and let's build the future together.
          </motion.p>
        </div>

        {/* --- CONTENT LAYOUT --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start"
        >
          {/* Left Column: Contact Info Cards */}
          <div className="w-full lg:w-5/12 flex flex-col gap-6">
            {/* Email Card */}
            <motion.div variants={itemVariants} className="group relative flex items-start gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 shadow-xl backdrop-blur-xl transition-all duration-500 hover:bg-[#8ab4f8]/[0.02] hover:border-[#8ab4f8]/40 hover:shadow-[0_20px_40px_rgba(138,180,248,0.1)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#8ab4f8]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-[#8ab4f8]/20 group-hover:border-[#8ab4f8]/50 transition-colors duration-500 shadow-inner">
                <Mail className="w-6 h-6 text-zinc-300 group-hover:text-[#8ab4f8] transition-colors" />
              </div>
              <div className="relative z-10 flex flex-col pt-1">
                <h3 className="text-xl font-bold tracking-tight text-white mb-2">Email Us</h3>
                <p className="text-zinc-400 text-sm mb-1">General Inquiries & Partnerships</p>
                <a href="mailto:ecell@rkmvcc.in" className="text-lg font-semibold text-[#8ab4f8] hover:text-white transition-colors duration-300">
                  ecell@rkmvcc.in
                </a>
              </div>
            </motion.div>

            {/* Location Card */}
            <motion.div variants={itemVariants} className="group relative flex items-start gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 shadow-xl backdrop-blur-xl transition-all duration-500 hover:bg-emerald-500/[0.02] hover:border-emerald-500/40 hover:shadow-[0_20px_40px_rgba(16,185,129,0.1)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:border-emerald-500/50 transition-colors duration-500 shadow-inner">
                <MapPin className="w-6 h-6 text-zinc-300 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div className="relative z-10 flex flex-col pt-1">
                <h3 className="text-xl font-bold tracking-tight text-white mb-2">Visit Us</h3>
                <p className="text-zinc-400 text-sm mb-1">RKMVCC Innovation Lab</p>
                <p className="text-emerald-400 font-semibold">Rahara, Kolkata, WB 700118</p>
              </div>
            </motion.div>

            {/* Phone Card */}
            <motion.div variants={itemVariants} className="group relative flex items-start gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 shadow-xl backdrop-blur-xl transition-all duration-500 hover:bg-purple-500/[0.02] hover:border-purple-500/40 hover:shadow-[0_20px_40px_rgba(168,85,247,0.1)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-purple-500/20 group-hover:border-purple-500/50 transition-colors duration-500 shadow-inner">
                <Phone className="w-6 h-6 text-zinc-300 group-hover:text-purple-400 transition-colors" />
              </div>
              <div className="relative z-10 flex flex-col pt-1">
                <h3 className="text-xl font-bold tracking-tight text-white mb-2">Call Us</h3>
                <p className="text-zinc-400 text-sm mb-1">Mon-Fri from 10am to 5pm</p>
                <a href="tel:+911234567890" className="text-purple-400 font-semibold hover:text-white transition-colors duration-300">
                  +91 123 456 7890
                </a>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Contact Form */}
          <motion.div variants={itemVariants} className="w-full lg:w-7/12">
            <div className="relative rounded-[2.5rem] border border-white/10 bg-zinc-950/50 p-8 md:p-12 shadow-2xl backdrop-blur-xl overflow-hidden">
              {/* Form Ambient Glow */}
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#8ab4f8]/5 blur-[100px] pointer-events-none -z-10 rounded-full" />
              
              <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Send a Message</h2>
              <p className="text-zinc-400 text-sm mb-10">Fill out the form below and we'll get back to you within 24 hours.</p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                
                {/* Name Input */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-2">Full Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="w-5 h-5 text-zinc-500 group-focus-within:text-[#8ab4f8] transition-colors duration-300" />
                    </div>
                    <input
                      type="text"
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-zinc-500 focus:outline-none focus:border-[#8ab4f8]/50 focus:bg-[#8ab4f8]/[0.02] transition-all duration-300"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                {/* Email Input */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-2">Email Address</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="w-5 h-5 text-zinc-500 group-focus-within:text-[#8ab4f8] transition-colors duration-300" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-zinc-500 focus:outline-none focus:border-[#8ab4f8]/50 focus:bg-[#8ab4f8]/[0.02] transition-all duration-300"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                {/* Message Input */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-2">Your Message</label>
                  <div className="relative group">
                    <div className="absolute top-4 left-0 pl-4 pointer-events-none">
                      <MessageSquare className="w-5 h-5 text-zinc-500 group-focus-within:text-[#8ab4f8] transition-colors duration-300" />
                    </div>
                    <textarea
                      id="message"
                      required
                      rows="4"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-zinc-500 focus:outline-none focus:border-[#8ab4f8]/50 focus:bg-[#8ab4f8]/[0.02] transition-all duration-300 resize-none"
                      placeholder="How can we help you?"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  className="relative flex items-center justify-center gap-3 w-full py-4 mt-4 rounded-2xl bg-[#8ab4f8]/10 border border-[#8ab4f8]/30 text-[#8ab4f8] font-bold tracking-wide hover:bg-[#8ab4f8] hover:text-black transition-all duration-500 overflow-hidden group"
                >
                  <span className="relative z-10">Send Message</span>
                  <motion.div
                    animate={{ x: isHovered ? 5 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="relative z-10"
                  >
                    <Send className="w-5 h-5" />
                  </motion.div>
                </button>
              </form>
            </div>
          </motion.div>

        </motion.div>
      </div>
      
      <Footer onNavClick={onNavClick} />
    </motion.section>
  );
};

export default Contact;
