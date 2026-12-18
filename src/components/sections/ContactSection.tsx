import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT, MAPS_DIRECTIONS_URL } from '../../data/contact';
import '../../styles/ContactSection.css';

gsap.registerPlugin(ScrollTrigger);

const ContactSection: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            once: true,
          },
          defaults: { ease: 'power3.out' },
        });

        tl.from('.contact-bg', {
          opacity: 0,
          duration: 0.9,
          ease: 'power2.out',
          clearProps: 'opacity',
        }, 0)
          .from('.contact-eyebrow', {
            opacity: 0,
            y: 16,
            duration: 0.55,
            clearProps: 'transform,opacity',
          }, 0.05)
          .from('.contact-heading', {
            opacity: 0,
            y: 26,
            duration: 0.7,
            clearProps: 'transform,opacity',
          }, 0.14)
          .from('.contact-text', {
            opacity: 0,
            y: 18,
            duration: 0.6,
            clearProps: 'transform,opacity',
          }, 0.24)
          .from('.contact-cta', {
            opacity: 0,
            y: 14,
            scale: 0.97,
            duration: 0.55,
            clearProps: 'transform,opacity',
          }, 0.34)
          .from('.contact-card', {
            opacity: 0,
            y: 28,
            duration: 0.7,
            clearProps: 'transform,opacity',
          }, 0.18)
          .from('.contact-row', {
            opacity: 0,
            y: 14,
            duration: 0.5,
            stagger: 0.075,
            clearProps: 'transform,opacity',
          }, 0.32);
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="contact" className="contact-section" aria-labelledby="contact-heading">
      {/* Decorative background: faded site photo + blueprint grid */}
      <div className="contact-bg" aria-hidden="true">
        <div className="contact-bg-photo" />
        <div className="contact-bg-grid" />
      </div>

      <div className="container contact-container">
        {/* Left Column */}
        <div className="contact-left">
          <span className="contact-eyebrow">Have a project in mind?</span>
          <h2 id="contact-heading" className="contact-heading">
            Let's Build<br />
            Something <em>Real.</em>
          </h2>
          <p className="contact-text">
            From conceptual architecture to structural execution, partner with SRV Associates to bring your next vision to life.
          </p>
          <a href={`mailto:${CONTACT.email}`} className="contact-cta">
            Tell us about your project
            <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden="true" />
          </a>
        </div>

        {/* Right Column */}
        <div className="contact-card">
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true"><MapPin size={20} strokeWidth={1.75} /></span>
            <div className="contact-body">
              <h3 className="contact-label">Office &amp; Arilova Studio</h3>
              <address className="contact-value">
                <strong>Office:</strong> {CONTACT.officeLines.join(', ')}<br />
                <strong>Arilova:</strong> {CONTACT.addressLines.join(', ')}
              </address>
              <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="contact-inline-link">
                Get directions <ArrowUpRight size={14} strokeWidth={2.25} aria-hidden="true" />
              </a>
            </div>
          </div>

          <a href={CONTACT.phoneHref} className="contact-row contact-row-link">
            <span className="contact-icon" aria-hidden="true"><Phone size={20} strokeWidth={1.75} /></span>
            <span className="contact-body">
              <span className="contact-label">Telephone</span>
              <span className="contact-value">{CONTACT.phoneDisplay}</span>
            </span>
            <ArrowUpRight className="contact-row-arrow" size={18} strokeWidth={2} aria-hidden="true" />
          </a>

          <a href={`mailto:${CONTACT.email}`} className="contact-row contact-row-link">
            <span className="contact-icon" aria-hidden="true"><Mail size={20} strokeWidth={1.75} /></span>
            <span className="contact-body">
              <span className="contact-label">Email Address</span>
              <span className="contact-value contact-value-break">{CONTACT.email}</span>
            </span>
            <ArrowUpRight className="contact-row-arrow" size={18} strokeWidth={2} aria-hidden="true" />
          </a>

          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true"><Clock size={20} strokeWidth={1.75} /></span>
            <div className="contact-body">
              <h3 className="contact-label">Business Hours</h3>
              <p className="contact-value">
                Monday – Saturday<br />
                9:00 AM – 6:00 PM
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
