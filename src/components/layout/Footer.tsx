import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import { Link } from 'react-router';
import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT, MAPS_DIRECTIONS_URL } from '../../data/contact';
import { prefersReducedMotion } from '../../lib/motion';
import './Footer.css';

// The animated landscape is a large SVG scene at the very bottom of every page:
// fetch and mount it only when the footer gets near the viewport.
const FooterScene = lazy(() => import('./FooterScene'));

const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const [showScene, setShowScene] = useState(false);
  const [dividerDrawn, setDividerDrawn] = useState(() =>
    typeof window !== 'undefined' &&
    prefersReducedMotion(),
  );

  useEffect(() => {
    const el = dividerRef.current;
    if (!el || dividerDrawn || !('IntersectionObserver' in window)) {
      setDividerDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        // one element observed: the last entry is its latest state
        if (!entries[entries.length - 1].isIntersecting) return;
        setDividerDrawn(true);
        io.disconnect();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [dividerDrawn]);

  useEffect(() => {
    const el = mainRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setShowScene(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) return;
      setShowScene(true);
      io.disconnect();
    }, { rootMargin: '800px 0px' });
    // While a lazy route is still loading the page is empty and the footer sits
    // in view, so only start watching once the visitor scrolls (or, for pages
    // too short to scroll, a few seconds after load).
    let fallback = 0;
    const start = () => {
      window.removeEventListener('scroll', start);
      window.clearTimeout(fallback);
      io.observe(el);
    };
    const arm = () => { fallback = window.setTimeout(start, 3000); };
    window.addEventListener('scroll', start, { once: true, passive: true });
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
    return () => {
      window.removeEventListener('scroll', start);
      window.removeEventListener('load', arm);
      window.clearTimeout(fallback);
      io.disconnect();
    };
  }, []);

  // Looping animations pause while they can't be seen. The footer as a whole
  // pauses when it is off-screen; the divider is watched on its own too,
  // because on tall footers (phones) it scrolls out of view while the rest of
  // the footer is still on screen. The seam sweep along the top edge follows
  // the divider (Footer.css). The scene runs its own clock (FooterScene).
  useOffscreenPause(footerRef);
  useOffscreenPause(dividerRef);

  const toTop = () => {
    const reduce = prefersReducedMotion();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className="footer" ref={footerRef}>
      <div className="footer-main" ref={mainRef}>
        {/* Decorative panoramic construction landscape along the bottom of footer-main */}
        {showScene && (
          <Suspense fallback={null}>
            <FooterScene />
          </Suspense>
        )}

        {/* Top divider: an architect's dimension line spanning the content width */}
        <div
          ref={dividerRef}
          className={`footer-divider${dividerDrawn ? ' is-drawn' : ''}`}
          aria-hidden="true"
        >
          <div className="footer-divider-line">
            <span className="footer-divider-glow footer-divider-glow--start" />
            <span className="footer-divider-glow footer-divider-glow--end" />
            <span className="footer-divider-run footer-divider-run--start">
              <span className="footer-divider-tracer" />
            </span>
            <span className="footer-divider-label" data-label="From ground to sky">From ground to sky</span>
            <span className="footer-divider-run footer-divider-run--end">
              <span className="footer-divider-tracer" />
            </span>
          </div>
        </div>

        <div className="footer-inner footer-grid">
          <div className="footer-col brand-col">
            <Link to="/" className="footer-logo" aria-label="SRV Associates home">
              <img src="/media/srv-logo-light-nav.webp" alt="SRV Associates" width={194} height={170} loading="lazy" decoding="async" />
            </Link>
            <p className="footer-desc">
              Architectural planning, structural design and construction, from first sketch to handover.
            </p>
            <div className="footer-social">
              <a href="#" aria-label="SRV Associates on LinkedIn">
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="#" aria-label="SRV Associates on Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="#" aria-label="SRV Associates on X">
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
              </a>
            </div>
          </div>

          <div className="footer-col" role="navigation" aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="footer-heading">Explore</h2>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/#idea">Our Process</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Contact</h2>
            <ul className="footer-contact">
              <li>
                <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
                <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
                  <address>
                    {CONTACT.addressLines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </address>
                </a>
              </li>
              <li>
                <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
                <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>
              </li>
              <li>
                <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>
                <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="footer-hours">
                  {CONTACT.hours.map((h) => (
                    <React.Fragment key={h.days}>
                      <span>{h.days}</span>
                      <span className="footer-hours-time">{h.time}</span>
                    </React.Fragment>
                  ))}
                </span>
              </li>
            </ul>
          </div>

          <section className="footer-cta" aria-labelledby="footer-cta-title">
            <p className="footer-eyebrow">Start a project</p>
            <h2 id="footer-cta-title" className="footer-cta-title">
              Have a site in mind? <em>Let&rsquo;s build it.</em>
            </h2>
            <Link to="/contact" className="footer-btn">
              Get in touch
              <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p className="footer-meta">
            <span>&copy; {new Date().getFullYear()} SRV Associates. All rights reserved.</span>
            <span className="footer-credit">
              <span>
                Developed by{' '}
                <a href="https://shmtechnologies.com" target="_blank" rel="noopener">
                  SHM Technologies
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </span>
            </span>
          </p>
          <div className="footer-legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <button type="button" className="footer-top" onClick={toTop}>
              Back to top
              <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
