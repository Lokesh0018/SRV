import React, { useRef } from 'react';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import { Link } from 'react-router';
import { gsap } from '../../lib/scrollTrigger';
import { playOnEnter } from '../../lib/reveal';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CONTACT, MAPS_DIRECTIONS_URL } from '../../data/contact';
import { useOfficeStatus } from '../../hooks/useOfficeStatus';
import { useMotionScene } from '../../hooks/useMotionScene';
import './HomeContact.css';

/*
 * Home "Have a project in mind?" section, editorial layout:
 *   1. a full-width headline, with the lede and actions beside it
 *   2. a four-column contact ledger (office, telephone, email, hours) on ruled lines
 * On phones the "or call" line becomes Call / WhatsApp buttons, and the ledger
 * becomes one card of rows that are tappable end to end (see HomeContact.css).
 */
const HomeContact: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  useOffscreenPause(root);
  const status = useOfficeStatus();

  useMotionScene(root, (el) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    const stopReveal = playOnEnter(el, tl, 75);

    tl.from('.contact-bg', { opacity: 0, duration: 0.9, ease: 'power2.out', clearProps: 'opacity' }, 0)
      .from('.contact-eyebrow', { opacity: 0, y: 14, duration: 0.5, clearProps: 'transform,opacity' }, 0.05)
      // headline lines rise out of their own masks
      .from('.contact-line-inner', { yPercent: 105, duration: 1, stagger: 0.1, ease: 'expo.out', clearProps: 'transform' }, 0.1)
      .from('.contact-aside > *', { opacity: 0, y: 18, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, 0.35)
      .from('.contact-rule', { scaleX: 0, duration: 1.1, ease: 'expo.inOut', clearProps: 'transform' }, 0.45)
      .from('.contact-col', { opacity: 0, y: 22, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, 0.6);
    return stopReveal;
  });

  return (
    <section ref={root} id="contact" className="contact-section" aria-labelledby="contact-heading">
      {/* Decorative background: faded site photo + blueprint grid */}
      <div className="contact-bg" aria-hidden="true">
        <div className="contact-bg-photo" />
        <div className="contact-bg-grid" />
      </div>

      <div className="contact-container">
        <div className="contact-top">
          <div className="contact-head">
            <span className="contact-eyebrow">Have a project in mind?</span>
            <h2 id="contact-heading" className="contact-heading">
              <span className="contact-line">
                <span className="contact-line-inner">Let&rsquo;s Build</span>
              </span>
              <span className="contact-line">
                <span className="contact-line-inner">
                  Something <em>Real.</em>
                </span>
              </span>
            </h2>
          </div>

          <div className="contact-aside">
            <p className="contact-text">
              From conceptual architecture to structural execution, partner with SRV Associates to bring your next
              vision to life.
            </p>
            <Link to="/contact" className="contact-cta">
              <span>Tell us about your project</span>
              <span className="contact-cta-icon" aria-hidden="true">
                <ArrowUpRight size={18} strokeWidth={2.4} />
              </span>
            </Link>
            <p className="contact-or">
              or call the engineer on{' '}
              <a href={CONTACT.phoneHref} className="contact-or-link">
                {CONTACT.phoneDisplay}
              </a>
            </p>
            {/* phones: the same, as two thumb-sized actions */}
            <div className="contact-quick">
              <a href={CONTACT.phoneHref} className="contact-quick-btn">
                <Phone size={17} strokeWidth={2.2} aria-hidden="true" />
                Call now
              </a>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="contact-quick-btn">
                <MessageCircle size={17} strokeWidth={2.2} aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* contact ledger */}
        <div className="contact-ledger">
          <span className="contact-rule" aria-hidden="true" />

          <div className="contact-col">
            <span className="contact-col-icon" aria-hidden="true">
              <MapPin size={18} strokeWidth={2} />
            </span>
            <h3 className="contact-label">
              <span className="contact-label-no">01</span> Office · Arilova
            </h3>
            <address className="contact-value">
              {CONTACT.addressLines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
            <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="contact-link">
              Get directions <ArrowUpRight size={15} strokeWidth={2.3} aria-hidden="true" />
            </a>
          </div>

          <div className="contact-col">
            <span className="contact-col-icon" aria-hidden="true">
              <Phone size={18} strokeWidth={2} />
            </span>
            <h3 className="contact-label">
              <span className="contact-label-no">02</span> Telephone
            </h3>
            <a href={CONTACT.phoneHref} className="contact-big">
              {CONTACT.phoneDisplay}
              <ArrowUpRight className="contact-big-arrow" size={20} strokeWidth={2.1} aria-hidden="true" />
            </a>
            <p className="contact-note">
              Call or{' '}
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="contact-note-link">
                WhatsApp
              </a>
            </p>
          </div>

          <div className="contact-col">
            <span className="contact-col-icon" aria-hidden="true">
              <Mail size={18} strokeWidth={2} />
            </span>
            <h3 className="contact-label">
              <span className="contact-label-no">03</span> Email Address
            </h3>
            <a href={`mailto:${CONTACT.email}`} className="contact-big contact-big--email">
              <span>
                {CONTACT.email.split('@')[0]}
                <wbr />@{CONTACT.email.split('@')[1]}
              </span>
              <ArrowUpRight className="contact-big-arrow" size={20} strokeWidth={2.1} aria-hidden="true" />
            </a>
            <p className="contact-note">For drawings, plans and documents</p>
          </div>

          <div className="contact-col">
            <span className="contact-col-icon" aria-hidden="true">
              <Clock size={18} strokeWidth={2} />
            </span>
            <h3 className="contact-label">
              <span className="contact-label-no">04</span> Business Hours
            </h3>
            <p className="contact-value">
              <span>{CONTACT.hours[0].days}</span>
              <span>{CONTACT.hours[0].time}</span>
            </p>
            <p className={`contact-status${status.open ? ' is-open' : ''}`}>
              <span className="contact-status-dot" aria-hidden="true" />
              {status.label}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeContact;
