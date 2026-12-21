import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../lib/scrollTrigger';
import { ArrowDownRight, BadgeCheck, GraduationCap, MapPin } from 'lucide-react';
import imgFounder from '../../assets/srv-founder.webp';
import imgFounderAvif from '../../assets/srv-founder.avif';
import Picture from '../Picture';
import { serviceImage } from '../../data/services';
import '../../styles/AboutHero.css';

/* Engineers reviewing a plan on site, Visakhapatnam coastline behind. */
const PHOTO_SM = '/media/services/civil-consultant-640.webp';
const PHOTO_MD = '/media/services/civil-consultant-960.webp';
const PHOTO_LG = '/media/services/civil-consultant-1440.webp';
const PHOTO_AVIF = serviceImage('civil-consultant').avifSrcSet;

const CREDENTIALS = [
  { icon: GraduationCap, label: 'Qualification', value: 'M.Tech (Structures)' },
  { icon: BadgeCheck, label: 'Credential', value: 'Licensed Structural Engineer' },
  { icon: MapPin, label: 'Based in', value: 'Visakhapatnam, AP' },
];

const AboutHero: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.ah-photo', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 0)
          .from('.ah-shade', { opacity: 0.6, duration: 1.6 }, 0)
          .from('.ah-tag', { y: 16, opacity: 0, duration: 0.7 }, 0.25)
          .from('.ah-line-inner', { yPercent: 110, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, 0.35)
          .from('.ah-lede, .ah-actions', { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.75)
          .from('.ah-creds', { y: 24, opacity: 0, duration: 0.9 }, 1)
          .from('.ah-cred', { opacity: 0, x: -10, duration: 0.6, stagger: 0.08 }, 1.15);
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="ah" aria-labelledby="ah-title">
      {/* ---------- photograph ---------- */}
      <div className="ah-media" aria-hidden="true">
        <Picture
          className="ah-photo"
          src={PHOTO_LG}
          srcSet={`${PHOTO_SM} 640w, ${PHOTO_MD} 960w, ${PHOTO_LG} 1440w`}
          avifSrcSet={PHOTO_AVIF}
          sizes="(max-width: 1023px) 178vh, 100vw"
          alt=""
          width={1440}
          height={810}
          fetchPriority="high"
        />
        <div className="ah-shade" />
      </div>

      <div className="ap-container ah-inner">
        {/* ---------- copy ---------- */}
        <div className="ah-copy">
          <p className="ah-tag">
            <span className="ah-tag-dot" aria-hidden="true" />
            About SRV Associates
          </p>

          <h1 id="ah-title" className="ah-title">
            <span className="ah-line"><span className="ah-line-inner">Built on precision.</span></span>
            <span className="ah-line"><span className="ah-line-inner"><em>Rooted in Visakhapatnam.</em></span></span>
          </h1>

          <p className="ah-lede">
            A structural engineering and construction consultancy delivering thoughtful design, technical excellence
            and dependable project execution — from the first calculation to the final slab.
          </p>

          <div className="ah-actions">
            <a href="#founder" className="ap-btn ap-btn-primary">
              Meet our team <ArrowDownRight size={18} strokeWidth={2.25} aria-hidden="true" />
            </a>
            <a href="#expertise" className="ap-btn ah-btn-glass">
              Our expertise
            </a>
          </div>
        </div>

        {/* ---------- credentials bar ---------- */}
        <div className="ah-creds">
          <figure className="ah-cred ah-cred--founder">
            <span className="ah-avatar"><Picture src={imgFounder} avifSrcSet={imgFounderAvif} alt="" width={800} height={800} decoding="async" /></span>
            <figcaption>
              <span className="ah-cred-label">Founder &amp; Principal</span>
              <span className="ah-cred-value">P. Narasimha Murthy</span>
            </figcaption>
          </figure>

          {CREDENTIALS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="ah-cred">
              <span className="ah-cred-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.9} /></span>
              <span className="ah-cred-text">
                <span className="ah-cred-label">{label}</span>
                <span className="ah-cred-value">{value}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutHero;
