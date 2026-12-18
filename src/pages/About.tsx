import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Handshake,
  Lightbulb,
  Trophy,
} from 'lucide-react';
import '../styles/AboutPage.css';
import AboutHero from '../components/about/AboutHero';
import AboutFounder from '../components/about/AboutFounder';
import CautionTapeSection from '../components/sections/CautionTapeSection';
import AboutServices from '../components/about/AboutServices';
import AboutScrollObjects, { type ScrollObject } from '../components/about/AboutScrollObjects';


import imgCones from '../assets/construction-cones.webp';
import imgHelmet from '../assets/construction-helmet.webp';

/* Scroll-driven props, same motion as the home page's "Who we are" section. */
const CTA_OBJECTS: ScrollObject[] = [
  { src: imgCones, className: 'aso-cta-cones', y: '35vh', rotation: 30 },
  { src: imgHelmet, className: 'aso-cta-helmet', y: '-40vh', rotation: -25 },
];

/* Where the CTAs point. */
const CONTACT_HREF = '/contact';
const SERVICES_HREF = '/services';

const REASONS = [
  { title: 'Proven Expertise', text: 'Two decades of successful project delivery across diverse sectors' },
  { title: 'Quality Assurance', text: 'Unwavering commitment to safety standards and quality control' },
  { title: 'Client-Centric', text: 'Your vision is our priority—personalized solutions for every need' },
  { title: 'Innovation', text: 'Cutting-edge technology combined with time-tested engineering principles' },
];

const PILLARS = [
  { title: 'Industry Leader', text: 'Recognized as one of the leading structural engineering consultants in Visakhapatnam with a proven track record of excellence.', icon: Trophy },
  { title: 'Innovative Solutions', text: 'Leveraging latest technology and engineering methodologies to deliver optimal, cost-effective solutions.', icon: Lightbulb },
  { title: 'Trust & Integrity', text: 'Built on foundations of transparency, ethical practices, and long-lasting client relationships.', icon: Handshake },
];

const SectionIndex: React.FC<{ num: string; label: string }> = ({ num, label }) => (
  <div className="ap-index ap-reveal">
    <span className="ap-index-num">{num}</span>
    <span className="ap-index-sep" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

const About: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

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

      {/* same scroll-driven caution tape divider as the home page */}
      <CautionTapeSection />

      {/* ---------- 02 what we do: service explorer ---------- */}
      <AboutServices />

      {/* ---------- why choose us ---------- */}
      <section className="ap-why" aria-labelledby="ap-why-title">
        <div className="ap-container ap-why-grid">
          <div className="ap-why-copy">
            <SectionIndex num="03" label="Why choose us" />
            <h2 id="ap-why-title" className="ap-h2 ap-reveal">
              Excellence in <em>Every Project</em>
            </h2>
            <p className="ap-lede ap-reveal">
              At SRV Associates, we don't just build structures—we create lasting legacies. Our commitment to quality,
              innovation, and client satisfaction sets us apart in the industry.
            </p>
            <ul className="ap-reasons">
              {REASONS.map((r) => (
                <li key={r.title} className="ap-reason ap-reveal">
                  <span className="ap-check" aria-hidden="true"><Check size={16} strokeWidth={2.5} /></span>
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <ul className="ap-pillars">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <li key={p.title} className="ap-pillar ap-reveal">
                  <span className="ap-pillar-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.75} /></span>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section ref={ctaRef} className="ap-cta" aria-labelledby="ap-cta-title">
        <AboutScrollObjects items={CTA_OBJECTS} />
        <div className="ap-container">
          <div className="ap-cta-card ap-reveal">
            <div>
              <h2 id="ap-cta-title" className="ap-cta-title">Ready to Start Your Next Project?</h2>
              <p className="ap-cta-text">Let's transform your vision into reality with expert engineering and design solutions</p>
            </div>
            <div className="ap-actions">
              <Link to={CONTACT_HREF} className="ap-btn ap-btn-light">
                Get Free Consultation <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </Link>
              <Link to={SERVICES_HREF} className="ap-btn ap-btn-outline-light">
                View All Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
