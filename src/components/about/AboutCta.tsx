import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, Phone } from 'lucide-react';
import { gsap } from '../../lib/scrollTrigger';
import { serviceImage } from '../../data/services';
import { CONTACT } from '../../data/contact';
import AboutScrollObjects, { type ScrollObject } from './AboutScrollObjects';
import imgCones from '../../assets/construction-cones.webp';
import imgHelmet from '../../assets/construction-helmet.webp';
import '../../styles/AboutCta.css';

const CONTACT_HREF = '/contact';
const SERVICES_HREF = '/services';

/* Scroll-driven props, same motion as the home page's "Who we are" section. */
const OBJECTS: ScrollObject[] = [
  { src: imgCones, className: 'aso-cta-cones', y: '35vh', rotation: 30 },
  { src: imgHelmet, className: 'aso-cta-helmet', y: '-40vh', rotation: -25 },
];

const weekdayHours = CONTACT.hours[0];

const AboutCta: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.ac-card', start: 'top 82%', once: true },
        });
        tl.from('.ac-card', { clipPath: 'inset(8% 6% 8% 6% round 1.75rem)', duration: 1.2, ease: 'power3.inOut' })
          .from('.ac-card-bg', { scale: 1.25, duration: 1.6, ease: 'power3.out' }, 0)
          .from('.ac-reveal', { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.45)
          .from('.ac-panel', { x: 30, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.6);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="ac" aria-labelledby="ac-title">
      <AboutScrollObjects items={OBJECTS} />
      <div className="ap-container">
        <div className="ac-card">
          <img
            {...serviceImage('constructions')}
            sizes="(min-width: 1024px) 75rem, 100vw"
            alt=""
            loading="lazy"
            decoding="async"
            className="ac-card-bg"
          />
          <span className="ac-card-shade" aria-hidden="true" />

          <div className="ac-copy">
            <span className="ac-kicker ac-reveal">
              <span className="ac-dot" aria-hidden="true" />
              Free consultation · Visakhapatnam
            </span>
            <h2 id="ac-title" className="ac-title ac-reveal">
              Ready to start your <em>next project?</em>
            </h2>
            <p className="ac-text ac-reveal">
              Let's transform your vision into reality with expert engineering and design solutions.
            </p>
            <div className="ac-actions ac-reveal">
              <Link to={CONTACT_HREF} className="ac-btn ac-btn--primary">
                Get free consultation
                <span className="ac-btn-arrow" aria-hidden="true"><ArrowRight size={16} strokeWidth={2.5} /></span>
              </Link>
              <Link to={SERVICES_HREF} className="ac-btn ac-btn--ghost">
                View all services
              </Link>
            </div>
          </div>

          <aside className="ac-panel" aria-label="Contact the engineer">
            <span className="ac-panel-label">Talk to the engineer</span>
            <p className="ac-panel-name">{CONTACT.founder}</p>
            <p className="ac-panel-cred">{CONTACT.credentials}</p>
            <ul className="ac-panel-list">
              <li>
                <a href={CONTACT.phoneHref} className="ac-panel-link">
                  <span className="ac-panel-icon" aria-hidden="true"><Phone size={16} strokeWidth={2} /></span>
                  {CONTACT.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="ac-panel-link">
                  <span className="ac-panel-icon" aria-hidden="true"><Mail size={16} strokeWidth={2} /></span>
                  <span className="ac-panel-email">{CONTACT.email}</span>
                </a>
              </li>
              <li className="ac-panel-hours">
                <span className="ac-panel-icon" aria-hidden="true"><Clock size={16} strokeWidth={2} /></span>
                <span>{weekdayHours.days.replace("Monday", "Mon").replace("Saturday", "Sat")} · <span className="ac-nowrap">{weekdayHours.time}</span></span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default AboutCta;
