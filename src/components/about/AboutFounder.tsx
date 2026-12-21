import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, BadgeCheck, GraduationCap, Quote } from 'lucide-react';
import { SERVICES } from '../../data/services';
import { gsap } from '../../lib/scrollTrigger';
import { playOnEnter } from '../../lib/reveal';
import imgFounder from '../../assets/srv-founder.webp';
import imgFounderAvif from '../../assets/srv-founder.avif';
import Picture from '../Picture';
import imgCones from '../../assets/construction-cones.webp';
import imgHelmet from '../../assets/construction-helmet.webp';
import imgVest from '../../assets/construction-vest.webp';
import imgTape from '../../assets/construction-measuring-tape.webp';
import AboutScrollObjects, { type ScrollObject } from './AboutScrollObjects';
import '../../styles/AboutFounder.css';

const CONTACT_HREF = '/contact';
const SERVICES_HREF = '/services';


/* Scroll-driven props, same motion as the home page's "Who we are" section. */
const OBJECTS: ScrollObject[] = [
  { src: imgCones, className: 'aso-founder-cones', y: '-70vh', rotation: 45 },
  { src: imgHelmet, className: 'aso-founder-helmet', y: '90vh', rotation: -40 },
  { src: imgVest, className: 'aso-founder-vest', y: '-80vh', rotation: 30 },
  { src: imgTape, className: 'aso-founder-tape', y: '60vh', rotation: -45 },
];

const STATS = [
  { value: '10+', label: 'Years of excellence' },
  { value: '50+', label: 'Projects delivered' },
  { value: '100%', label: 'Client satisfaction' },
];

const AboutFounder: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const stops: Array<() => void> = [];
        // portrait opens upward like a revealed drawing
        stops.push(playOnEnter(el.querySelector('.af-portrait'), gsap.from('.af-portrait', {
          clipPath: 'inset(100% 0 0 0 round 1.25rem)',
          duration: 1.2,
          ease: 'power4.inOut',
          paused: true,
        }), 82));
        // settles onto the CSS zoom (1.32)
        stops.push(playOnEnter(el.querySelector('.af-portrait'), gsap.from('.af-portrait img', {
          scale: 1.5,
          duration: 1.6,
          ease: 'power3.out',
          paused: true,
        }), 82));

        gsap.utils.toArray<HTMLElement>('.af-reveal').forEach((node) => {
          stops.push(playOnEnter(node, gsap.from(node, {
            y: 28,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            paused: true,
          }), 88));
        });

        stops.push(playOnEnter(el.querySelector('.af-disciplines'), gsap.from('.af-discipline', {
          y: 14,
          opacity: 0,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          paused: true,
        }), 85));
        return () => stops.forEach((stop) => stop());
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="founder" className="af" aria-labelledby="af-title">
      <AboutScrollObjects items={OBJECTS} />
      <div className="ap-container">
        {/* ---------- heading ---------- */}
        <header className="af-head af-reveal">
          <div className="ap-index">
            <span className="ap-index-num">01</span>
            <span className="ap-index-sep" aria-hidden="true" />
            <span>Meet the founder</span>
          </div>
          <h2 id="af-title" className="af-title">
            The engineer behind <em>every structure.</em>
          </h2>
        </header>

        <div className="af-grid">
          {/* ---------- portrait ---------- */}
          <aside className="af-side">
            <figure className="af-portrait">
              <Picture
                src={imgFounder}
                avifSrcSet={imgFounderAvif}
                alt="P. Narasimha Murthy at his desk in the SRV Associates office"
                width={800}
                height={800}
                loading="lazy"
                decoding="async"
              />
              <span className="af-portrait-tag">Founder</span>
              <figcaption className="af-portrait-cap">
                <span className="af-name">P. Narasimha Murthy</span>
                <span className="af-role">Principal Structural Engineer &amp; Founder</span>
                <ul className="af-creds" aria-label="Credentials">
                  <li><GraduationCap size={15} strokeWidth={2} aria-hidden="true" /> M.Tech (Structures)</li>
                  <li><BadgeCheck size={15} strokeWidth={2} aria-hidden="true" /> Licensed Engineer</li>
                </ul>
              </figcaption>
            </figure>

            <div className="af-actions">
              <Link to={CONTACT_HREF} className="ap-btn ap-btn-primary">
                Hire us <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </Link>
              <Link to={SERVICES_HREF} className="ap-btn ap-btn-ghost">
                View services
              </Link>
            </div>
          </aside>

          {/* ---------- story ---------- */}
          <div className="af-body">
            <p className="af-lead af-reveal">
              With over 20 years of distinguished experience in structural engineering, P. Narasimha Murthy has been the
              driving force behind SRV Associates&rsquo; success in the Visakhapatnam region.
            </p>

            <div className="af-text af-reveal">
              <p>
                His expertise spans across residential, commercial, and infrastructure projects, bringing innovative
                solutions and unwavering commitment to quality.
              </p>
              <p>
                As a licensed structural engineer with an M.Tech specialization, he combines technical excellence with a
                deep understanding of client needs, ensuring every project is delivered with precision, safety, and
                aesthetic appeal.
              </p>
            </div>

            <figure className="af-quote af-reveal">
              <Quote className="af-quote-mark" size={36} strokeWidth={1.5} aria-hidden="true" />
              <blockquote>
                Engineering safe, efficient, and elegant structures — balancing innovation with practical execution for
                every project.
              </blockquote>
              <figcaption>
                <span className="af-quote-line" aria-hidden="true" />
                P. Narasimha Murthy
              </figcaption>
            </figure>

            <dl className="af-stats af-reveal">
              {STATS.map((s) => (
                <div key={s.label} className="af-stat">
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>

            {/* All 11 services from the shared data; each row opens that service on /services */}
            <div className="af-disciplines">
              <h3 className="af-disciplines-label af-reveal">Our service portfolio across Visakhapatnam</h3>
              <ul className="af-discipline-list">
                {SERVICES.map((svc) => (
                  <li key={svc.slug} className="af-discipline">
                    <Link to={`${SERVICES_HREF}#${svc.slug}`} className="af-row">
                      <span className="af-row-num">{svc.id}</span>
                      <span className="af-row-title">{svc.title}</span>
                      <ArrowUpRight className="af-row-arrow" size={16} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
                <li className="af-discipline">
                  <Link to={SERVICES_HREF} className="af-row af-row--all">
                    <span className="af-row-title">All services</span>
                    <ArrowRight className="af-row-arrow" size={16} strokeWidth={2.25} aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutFounder;
