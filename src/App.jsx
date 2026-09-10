import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import EarthCanvas from './components/EarthCanvas';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import ClickSpark from './components/animations/ClickSpark';

function App() {
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const isThrottled = useRef(false);
  // NEW: Keep track of total scroll amount for smooth trackpads
  const accumulatedScroll = useRef(0);
  const scrollTimeout = useRef(null);

  useEffect(() => {
    if (!isZoomed) return;

    const handleWheel = (e) => {
      if (isThrottled.current) return;

      // Accumulate the tiny trackpad movements
      accumulatedScroll.current += e.deltaY;

      // Reset the accumulator if the user stops scrolling for a split second (100ms)
      clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        accumulatedScroll.current = 0;
      }, 100);

      // Total accumulated scroll needed. (Lower = more sensitive. 60 is the sweet spot)
      const scrollThreshold = 60;

      if (accumulatedScroll.current > scrollThreshold && activeSection === 'hero') {
        setActiveSection('about');
        applyThrottle();
      } else if (accumulatedScroll.current < -scrollThreshold && activeSection === 'about') {
        setActiveSection('hero');
        applyThrottle();
      }
    };

    const applyThrottle = () => {
      isThrottled.current = true;
      accumulatedScroll.current = 0; // Reset accumulator immediately on trigger

      // 1.8s cooldown prevents trackpad "inertia" from bouncing you right back
      setTimeout(() => {
        isThrottled.current = false;
      }, 1800);
    };

    // Use passive: false to ensure smooth listener performance
    window.addEventListener('wheel', handleWheel, { passive: false });

    // Cleanup listeners
    return () => {
      window.removeEventListener('wheel', handleWheel);
      clearTimeout(scrollTimeout.current);
    };
  }, [activeSection, isZoomed]);

  return (
    <ClickSpark sparkColor="#8ab4f8" sparkCount={8}>
      <div className="relative min-h-screen w-full overflow-hidden selection:bg-[#8ab4f8]/30 selection:text-white text-white">
        <EarthCanvas onZoomComplete={() => setIsZoomed(true)} activeSection={activeSection} />

        <div className="relative z-10 min-h-screen">
          <Navbar isZoomed={isZoomed} activeSection={activeSection} setActiveSection={setActiveSection} />

          {/* Smooth transitions for sections */}
          <AnimatePresence mode="wait">
            {activeSection === 'hero' && <Hero key="hero" isZoomed={isZoomed} />}
            {activeSection === 'about' && <About key="about" />}
          </AnimatePresence>
        </div>
      </div>
    </ClickSpark>
  );
}

export default App;