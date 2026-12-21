import FaqSection from '../components/sections/FaqSection';
import React, { useRef, useLayoutEffect } from 'react';
import { ScrollTrigger, requestRefresh } from '../lib/scrollTrigger';
import { useLocation } from 'react-router';
import SRVHero from '../components/hero/SRVHero';
import MarqueeSection from '../components/sections/MarqueeSection';
import IdeaSection from '../components/sections/IdeaSection';
import CautionTapeSection from '../components/sections/CautionTapeSection';
import AboutSection from '../components/sections/AboutSection';
import ServicesSection from '../components/sections/ServicesSection';
import MeasuringTapeDivider from '../components/sections/MeasuringTapeDivider';
import ContactSection from '../components/sections/ContactSection';
import { prefersReducedMotion } from '../lib/motion';

const Home: React.FC = () => {
  const mainRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const mountedAt = useRef(0);

  useLayoutEffect(() => {
    // Scroll restoration is switched to manual once per page load in index.html.
    // Clear URL hash without triggering a reload so it doesn't jump to #contact
    // (index.html covers a fresh load; this covers in-app navigation to /#section)
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    mountedAt.current = Date.now();

    // Attempt immediately
    window.scrollTo(0, 0);

    // Each section reverts its own triggers on unmount, and trigger positions are
    // kept current as fonts/images settle by refreshOnLayoutChange (App.tsx).
  }, []);

  // In-app links such as /#services (from the nav or another page) should land on
  // that section. A fresh page load keeps the original behaviour of starting at the top.
  React.useEffect(() => {
    if (location.key === 'default' || !location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const align = (smooth: boolean) => {
      const reduced = prefersReducedMotion();
      document.getElementById(id)?.scrollIntoView({ behavior: smooth && !reduced ? 'smooth' : 'auto', block: 'start' });
    };

    // Already on the page: just glide to the section.
    if (Date.now() - mountedAt.current > 600) {
      align(true);
      return;
    }

    // Arrived from another page: pinned sections and images are still settling and keep
    // moving the target, so jump after the initial refresh and re-align on each later refresh.
    const realign = () => align(false);
    const timer = setTimeout(() => {
      requestRefresh(0);
      realign();
      ScrollTrigger.addEventListener('refresh', realign);
    }, 650);
    const stop = setTimeout(() => ScrollTrigger.removeEventListener('refresh', realign), 2500);
    return () => {
      clearTimeout(timer);
      clearTimeout(stop);
      ScrollTrigger.removeEventListener('refresh', realign);
    };
  }, [location.key, location.hash]);

  return (
    <main ref={mainRef}>
      <SRVHero />
      <MarqueeSection />
      <AboutSection />
      <IdeaSection />
      <CautionTapeSection />
      <ServicesSection />
      <FaqSection page="home" />
      <MeasuringTapeDivider />
      <ContactSection />
    </main>
  );
};

export default Home;
