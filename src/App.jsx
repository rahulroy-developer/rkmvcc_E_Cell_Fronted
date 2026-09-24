/**
 * @file App.jsx
 * @description The main entry point for the public-facing E-Cell Website.
 * Acts as a single-page scrolling application utilizing intersection observers
 * for scroll spy functionality and hosts the 3D Earth Canvas.
 */
import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import EarthCanvas from './components/EarthCanvas';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Events from './components/Events';
import Team from './components/Team';
import Notice from './components/Notice';
import Gallery from './components/Gallery';
import Contact from './components/Contact';
import ClickSpark from './components/animations/ClickSpark';

// Animation logic for the Initial Splash Screen
const splashVariants = {
  exit: {
    y: '-100%',
    transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] }
  }
};

function App() {
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [initialLoading, setInitialLoading] = useState(true);

  const isThrottled = useRef(false);
  const accumulatedScroll = useRef(0);
  const scrollTimeout = useRef(null);

  // 1. INITIAL SPLASH SCREEN TIMER
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  // 2. SCROLL NAVIGATION
  useEffect(() => {
    if (!isZoomed || initialLoading) return;

    const handleWheel = (e) => {
      if (isThrottled.current) return;

      // ==========================================
      // UX FIX: Natural Scrolling for Notice/Team/Events/Contact Pages
      // ==========================================
      if (['notice', 'team', 'events', 'gallery', 'contact'].includes(activeSection)) {
        // If scrolling down, OR scrolling up but not yet at the top of the page:
        if (e.deltaY > 0 || window.scrollY > 0) {
          accumulatedScroll.current = 0; // Prevent stored inertia
          return; // Let the browser handle the scroll normally
        }
      }

      accumulatedScroll.current += e.deltaY;
      clearTimeout(scrollTimeout.current);

      scrollTimeout.current = setTimeout(() => {
        accumulatedScroll.current = 0;
      }, 100);

      // Require a slightly harder swipe to leave scrollable pages
      const scrollThreshold = ['notice', 'team', 'events', 'gallery', 'contact'].includes(activeSection) ? 80 : 60;

      if (accumulatedScroll.current > scrollThreshold) {
        if (activeSection === 'hero') {
          setActiveSection('about');
          applyThrottle();
        }
        else if (activeSection === 'about') {
          window.scrollTo({ top: 0, behavior: 'instant' });
          setActiveSection('notice');
          applyThrottle();
        }
      } else if (accumulatedScroll.current < -scrollThreshold) {
        if (activeSection === 'notice') {
          setActiveSection('about');
          applyThrottle();
        }
        else if (activeSection === 'about') {
          setActiveSection('hero');
          applyThrottle();
        }
      }
    };

    const applyThrottle = () => {
      isThrottled.current = true;
      accumulatedScroll.current = 0;
      setTimeout(() => { isThrottled.current = false; }, 1800);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      clearTimeout(scrollTimeout.current);
    };
  }, [activeSection, isZoomed, initialLoading]);

  // 3. NAVBAR CLICK NAVIGATION
  const handleNavClick = (sectionId) => {
    if (sectionId !== activeSection) {
      if (sectionId === 'events') window.scrollTo({ top: 0, behavior: 'instant' });
      setActiveSection(sectionId);
    }
  };

  // 4. MOBILE TOUCH SWIPE NAVIGATION
  useEffect(() => {
    if (!isZoomed || initialLoading) return;

    let touchStartY = 0;

    const handleTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
      // Prevent default scrolling on fixed sections to make swipe feel like a page transition
      if (['hero', 'about'].includes(activeSection)) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      if (isThrottled.current) return;

      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartY - touchEndY; // Positive means swipe up

      // Allow natural scroll if inside a scrolling page
      if (['notice', 'team', 'events', 'gallery', 'contact'].includes(activeSection)) {
        if (deltaY > 0 || window.scrollY > 0) return;
      }

      if (Math.abs(deltaY) > 50) { // 50px swipe threshold
        if (deltaY > 0) { // Swiped UP -> Go next
          if (activeSection === 'hero') {
            setActiveSection('about');
            applyThrottle();
          } else if (activeSection === 'about') {
            window.scrollTo({ top: 0, behavior: 'instant' });
            setActiveSection('notice');
            applyThrottle();
          }
        } else { // Swiped DOWN -> Go previous
          if (activeSection === 'notice' && window.scrollY === 0) {
            setActiveSection('about');
            applyThrottle();
          } else if (activeSection === 'about') {
            setActiveSection('hero');
            applyThrottle();
          }
        }
      }
    };

    const applyThrottle = () => {
      isThrottled.current = true;
      setTimeout(() => { isThrottled.current = false; }, 1000);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    // passive: false is needed for preventDefault on touchmove
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [activeSection, isZoomed, initialLoading]);

  return (
    // We wrap your entire app structure inside his new ClickSpark component
    <ClickSpark sparkColor="#8ab4f8" sparkCount={8}>
      {/* FIX: Kept your 'overflow-x-hidden' to allow vertical scrolling */}
      <div className="relative min-h-screen w-full overflow-x-hidden selection:bg-[#8ab4f8]/30 selection:text-white text-white">

        <EarthCanvas onZoomComplete={() => setIsZoomed(true)} activeSection={activeSection} />

        <div className="relative z-10 min-h-screen">
          <Navbar isZoomed={isZoomed} activeSection={activeSection} onNavClick={handleNavClick} />

          <AnimatePresence mode="wait">
            {activeSection === 'hero' && <Hero key="hero" isZoomed={isZoomed} />}
            {activeSection === 'about' && <About key="about" />}
            {activeSection === 'notice' && <Notice key="notice" onNavClick={handleNavClick} />}
            {activeSection === 'events' && <Events key="events" onNavClick={handleNavClick} />}
            {activeSection === 'team' && <Team key="team" onNavClick={handleNavClick} />}
            {activeSection === 'gallery' && <Gallery key="gallery" onNavClick={handleNavClick} />}
            {activeSection === 'contact' && <Contact key="contact" onNavClick={handleNavClick} />}
          </AnimatePresence>
        </div>

        {/* THE INITIAL SPLASH SCREEN OVERLAY */}
        <AnimatePresence>
          {initialLoading && (
            <motion.div
              variants={splashVariants}
              exit="exit"
              className="fixed inset-0 z-[999] bg-[#050505] flex flex-col items-center justify-center pointer-events-auto"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="relative flex flex-col items-center"
              >
                <div className="absolute inset-0 bg-[#8ab4f8] rounded-full blur-[80px] opacity-20 animate-pulse" />

                <img
                  src="/logo.jpg"
                  alt="RKMVCC E-Cell Loading"
                  className="w-40 h-40 md:w-56 md:h-56 rounded-full border border-[#8ab4f8]/30 shadow-[0_0_40px_rgba(138,180,248,0.2)] relative z-10"
                />

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-8 text-[#8ab4f8] font-mono text-sm tracking-[0.4em] font-semibold uppercase"
                >
                  Loading...
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </ClickSpark>
  );
}

export default App;