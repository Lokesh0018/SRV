import React, { useRef, useLayoutEffect } from 'react';
import { ScrollTrigger, requestRefresh } from '../lib/scrollTrigger';
import { useLocation } from 'react-router';
import HomeHero from '../components/home/hero/HomeHero';
import HomeMarquee from '../components/home/HomeMarquee';
import HomeIdea from '../components/home/HomeIdea';
import CautionTapeSection from '../components/shared/CautionTapeSection';
import HomeAbout from '../components/home/HomeAbout';
import HomeServices from '../components/home/HomeServices';
import MeasuringTapeDivider from '../components/shared/MeasuringTapeDivider';
import HomeContact from '../components/home/HomeContact';
import FaqSection from '../components/shared/FaqSection';
import { prefersReducedMotion } from '../lib/motion';

const HomePage: React.FC = () => {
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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // Each section reverts its own triggers on unmount, and trigger positions are
    // kept current as fonts/images settle by refreshOnLayoutChange (App.tsx).
  }, []);

  // In-app links such as /#services (from the nav or another page) should land on
  // that section. A fresh page load keeps the original behaviour of starting at the top.
  React.useEffect(() => {
    if (location.key === 'default' || !location.hash) return;
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return; // malformed hash such as "#%": nothing to scroll to
    }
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
      <HomeHero />
      <HomeMarquee />
      <HomeAbout />
      <HomeIdea />
      <CautionTapeSection />
      <HomeServices />
      <FaqSection page="home" />
      <MeasuringTapeDivider />
      <HomeContact />
    </main>
  );
};

export default HomePage;
