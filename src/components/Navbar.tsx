import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { prefetchRoute } from '../routes';
import '../styles/Navbar.css';

const LINKS = [
  { label: 'HOME', href: '/' },
  { label: 'SERVICES', href: '/services' },
  { label: 'ABOUT', href: '/about' },
  { label: 'GALLERY', href: '/gallery' },
];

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

  const close = () => setOpen(false);
  /* routes whose hero is a dark photo/video: keep the light-on-dark nav there */
  const hasDarkHero = pathname === '/' || pathname === '/about';
  const isLightHeader = !hasDarkHero && !scrolled && !open;

  return (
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
            {LINKS.map((l) => {
              const isActive = pathname === l.href;
              const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
                close();
                if (isActive) {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              };
              return (
                <li key={l.label}>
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
            <li className="nav-links-cta">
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
  );
};

export default Navbar;
