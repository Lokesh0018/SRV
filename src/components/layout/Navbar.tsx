import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowUpRight, Mail, Menu, Phone, X } from 'lucide-react';
import { prefetchRoute } from '../../routes';
import { CONTACT } from '../../data/contact';
import './Navbar.css';

// (the desktop bar sets these in capitals with CSS; the phone menu shows them as written)
const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
];

const MENU_QUERY = '(max-width: 900px)';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);



  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // close the menu whenever the route changes (back/forward, links elsewhere)
  useEffect(() => setOpen(false), [pathname]);

  // While the phone menu is open the page behind it doesn't scroll, and
  // widening past the menu breakpoint closes it.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia(MENU_QUERY);
    if (!mq.matches) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const onChange = () => !mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => {
      root.style.overflow = prev;
      mq.removeEventListener('change', onChange);
    };
  }, [open]);

  const close = () => setOpen(false);
  /* routes whose hero is a dark photo/video: keep the light-on-dark nav there */
  const hasDarkHero = pathname === '/' || pathname === '/about';
  const isLightHeader = !hasDarkHero && !scrolled && !open;

  return (
    <>
    {/* dims the page behind the phone menu; a tap outside the menu closes it */}
    <div className={`nav-scrim${open ? ' is-open' : ''}`} aria-hidden="true" onClick={close} />
    <nav
      className={`site-nav${scrolled ? ' scrolled' : ''}${open ? ' is-open' : ''}${isLightHeader ? ' is-light' : ''}`}
      aria-label="Primary"
    >
      <div className="nav-content">
        <Link to="/" className="logo" onClick={(e) => {
          close();
          if (pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}>
          {/* dark lockup on light-canvas subpages before scroll; light lockup on dark/video */}
          <img
            src={isLightHeader ? '/media/srv-logo.webp' : '/media/srv-logo-light-nav.webp'}
            alt="SRV Associates — home"
            width={194}
            height={170}
          />
        </Link>

        <div className="nav-right">
          <ul className="nav-links" id="nav-links">
            {LINKS.map((l, idx) => {
              const isActive = pathname === l.href;
              const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
                close();
                if (isActive) {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              };
              return (
                <li key={l.label} style={{ '--i': idx } as React.CSSProperties}>
                  <Link
                    to={l.href}
                    className={`nav-link${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={handleClick}
                    onPointerEnter={() => prefetchRoute(l.href)}
                    onFocus={() => prefetchRoute(l.href)}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
            <li className="nav-links-cta" style={{ '--i': LINKS.length } as React.CSSProperties}>
              <Link
                to="/contact"
                className={`nav-cta${pathname === '/contact' ? ' is-active' : ''}`}
                aria-current={pathname === '/contact' ? 'page' : undefined}
                onPointerEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onClick={() => {
                  close();
                  if (pathname === '/contact') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                <span>START A PROJECT</span>
                <span className="nav-cta-icon" aria-hidden="true">
                  <ArrowUpRight size={15} strokeWidth={2.25} />
                </span>
              </Link>
            </li>
            {/* phone menu only: reach the office without leaving the page */}
            <li className="nav-menu-contact" style={{ '--i': LINKS.length + 1 } as React.CSSProperties}>
              <a href={CONTACT.phoneHref}>
                <Phone size={16} strokeWidth={2} aria-hidden="true" />
                {CONTACT.phoneDisplay}
              </a>
              <a href={`mailto:${CONTACT.email}`}>
                <Mail size={16} strokeWidth={2} aria-hidden="true" />
                Email us
              </a>
            </li>
          </ul>

          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </nav>
    </>
  );
};

export default Navbar;
