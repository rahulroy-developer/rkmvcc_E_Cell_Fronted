import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Tag } from 'lucide-react';
import Footer from './Footer';

// Dummy data for gallery (Can be replaced with API data later)
const galleryItems = [
  {
    id: 1,
    title: "E-Summit 2025",
    description: "Our annual flagship entrepreneurship summit featuring keynote speakers, startup pitches, and deep networking sessions.",
    tags: ["Summit", "Pitching", "Networking"],
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=2000",
    size: "large" // spans 2 cols/rows maybe?
  },
  {
    id: 2,
    title: "Startup Weekend",
    description: "A 54-hour intensive event where developers, designers, and business managers pitch ideas and launch startups.",
    tags: ["Hackathon", "Idea"],
    imageUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=1000",
    size: "small"
  },
  {
    id: 3,
    title: "Founder's Talk",
    description: "An interactive and insightful session with successful alumni entrepreneurs sharing their journey.",
    tags: ["Talk", "Alumni"],
    imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1000",
    size: "medium"
  },
  {
    id: 4,
    title: "Idea Pitching Competition",
    description: "Students pitch their innovative and disruptive ideas to a panel of angel investors and VCs.",
    tags: ["Pitch", "Competition"],
    imageUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=1000",
    size: "medium"
  },
  {
    id: 5,
    title: "Networking Mixer",
    description: "A casual evening connecting ambitious students with local startup founders and mentors.",
    tags: ["Networking", "Meetup"],
    imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000",
    size: "small"
  },
  {
    id: 6,
    title: "Tech Workshop",
    description: "Hands-on session building modern web applications for startups using the latest web technologies.",
    tags: ["Workshop", "Tech"],
    imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1000",
    size: "large"
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

const Gallery = ({ onNavClick }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <>
      <motion.section 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0, y: -50 }}
        className="absolute inset-0 w-full h-full bg-[#050505] overflow-y-auto flex flex-col z-20 pt-32 md:pt-40"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full flex-grow shrink-0 pb-20">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-16 md:mb-24 flex flex-col items-center md:items-start text-center md:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#8ab4f8] animate-pulse" />
              <span className="text-[#8ab4f8] text-xs font-semibold tracking-widest uppercase">Our Memories</span>
            </div>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-white mb-6 leading-tight">
              Captured <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8ab4f8] to-purple-500 font-serif italic pr-2">Moments</span>
            </h2>
            <p className="text-zinc-400 text-lg md:text-xl max-w-2xl leading-relaxed">
              A visual journey through our flagship events, workshops, and networking sessions. Witness the entrepreneurial spirit in action.
            </p>
          </motion.div>

          {/* Gallery Grid (Bento Box Mobile, Standard Grid Desktop) */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 auto-rows-[150px] md:auto-rows-[280px] grid-flow-dense"
          >
            {galleryItems.map((item, i) => {
              // Bento Box logic ONLY for mobile, reset to 1x1 on md and lg
              const bentoClasses = [
                "col-span-2 row-span-2 md:col-span-1 md:row-span-1", 
                "col-span-1 row-span-1 md:col-span-1 md:row-span-1", 
                "col-span-1 row-span-1 md:col-span-1 md:row-span-1", 
                "col-span-2 row-span-1 md:col-span-1 md:row-span-1", 
                "col-span-1 row-span-2 md:col-span-1 md:row-span-1", 
                "col-span-1 row-span-2 md:col-span-1 md:row-span-1", 
              ];
              const spanClass = bentoClasses[i % bentoClasses.length];

              return (
                <motion.div 
                  key={item.id}
                  variants={itemVariants}
                  onClick={() => setSelectedImage(item)}
                  className={`group relative rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer bg-zinc-900 border border-white/5 shadow-lg ${spanClass}`}
                >
                  {/* Background Image */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-[0.16,1,0.3,1] group-hover:scale-110"
                    style={{ backgroundImage: `url(${item.imageUrl})` }}
                  />
                  
                  {/* Subtle Gradient Overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent opacity-80 md:opacity-60 md:group-hover:opacity-90 transition-opacity duration-500" />
                  
                  {/* Expand Icon */}
                  <div className="absolute top-4 right-4 md:top-6 md:right-6 p-2 md:p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 md:-translate-y-4 md:group-hover:translate-y-0 transition-all duration-500 text-white z-20 hidden md:block">
                    <Maximize2 className="w-4 h-4 md:w-5 md:h-5" />
                  </div>

                  {/* Content on Hover / Minimal Mobile view */}
                  <div className="absolute inset-0 p-4 md:p-8 flex flex-col justify-end z-10">
                    {/* Tags - visible on desktop hover */}
                    <div className="hidden md:flex flex-wrap gap-2 mb-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out delay-75">
                      {item.tags.map(tag => (
                        <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#8ab4f8] bg-[#8ab4f8]/20 backdrop-blur-md rounded-full border border-[#8ab4f8]/30">
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-sm md:text-3xl font-bold text-white mb-1 md:mb-2 md:translate-y-4 md:group-hover:translate-y-0 transition-transform duration-500 ease-out line-clamp-2 shadow-black drop-shadow-md">
                      {item.title}
                    </h3>
                    
                    {/* Description - hidden on mobile entirely */}
                    <p className="hidden md:block text-zinc-300 text-sm md:text-base leading-relaxed opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100 line-clamp-2 drop-shadow-md">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
        
        <Footer onNavClick={onNavClick} />
      </motion.section>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-2xl p-4 md:p-12"
            onClick={() => setSelectedImage(null)}
          >
            <motion.button 
              className="absolute top-8 right-8 p-3 rounded-full bg-white/10 text-white hover:bg-white hover:text-black transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6" />
            </motion.button>
            
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-5xl w-full bg-[#0a0a0f] rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={selectedImage.imageUrl} 
                alt={selectedImage.title}
                className="w-full h-auto max-h-[60vh] object-cover"
              />
              <div className="p-8 md:p-10">
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedImage.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#8ab4f8] bg-[#8ab4f8]/10 rounded-full border border-[#8ab4f8]/20">
                      <Tag className="w-4 h-4" />
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  {selectedImage.title}
                </h3>
                <p className="text-zinc-400 text-lg leading-relaxed">
                  {selectedImage.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Gallery;
