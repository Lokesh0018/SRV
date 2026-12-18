import React, { useLayoutEffect, useRef } from 'react';
import '../styles/AboutPage.css';
import AboutHero from '../components/about/AboutHero';
import AboutFounder from '../components/about/AboutFounder';
import MeasuringTapeDivider from '../components/sections/MeasuringTapeDivider';
import CautionTapeSection from '../components/sections/CautionTapeSection';
import AboutServices from '../components/about/AboutServices';
import AboutWhy from '../components/about/AboutWhy';
import AboutCta from '../components/about/AboutCta';

const About: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = 'About | SRV Associates – Structural Engineering Experts';

    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <main ref={root} className="about-page">
      <AboutHero />

      <AboutFounder />

      {/* same scroll-driven measuring tape divider as the home page */}
      <MeasuringTapeDivider />

      {/* ---------- 02 why choose us ---------- */}
      <AboutWhy />

      {/* measuring tape divider, mirrored: unrolls right -> left into 03 */}
      <MeasuringTapeDivider direction="rtl" />

      {/* ---------- 03 what we do ---------- */}
      <AboutServices />
      {/* second scroll-driven tape divider, on white to match 03 and the CTA */}
      <CautionTapeSection className="ap-tape--surface" />

      {/* ---------- closing CTA ---------- */}
      <AboutCta />
    </main>
  );
};

export default About;
