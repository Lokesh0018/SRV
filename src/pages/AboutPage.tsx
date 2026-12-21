import React from 'react';
// shared About styles (.ap-*) first, so each section's own CSS can override them
import './AboutPage.css';
import AboutHero from '../components/about/AboutHero';
import AboutFounder from '../components/about/AboutFounder';
import MeasuringTapeDivider from '../components/shared/MeasuringTapeDivider';
import CautionTapeSection from '../components/shared/CautionTapeSection';
import AboutServices from '../components/about/AboutServices';
import AboutWhy from '../components/about/AboutWhy';
import ProjectCta from '../components/shared/ProjectCta';
import { usePageEntry } from '../hooks/usePageEntry';

const AboutPage: React.FC = () => {

  usePageEntry('About | SRV Associates – Structural Engineering Experts');

  return (
    <main className="about-page">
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
      <ProjectCta />
    </main>
  );
};

export default AboutPage;
