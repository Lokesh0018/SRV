import React, { useEffect, useRef, useState } from 'react';
import HeroVideo from './HeroVideo';
import HeroContent from './HeroContent';
import { useHeroAnimations } from './useHeroAnimations';
import { revealHero } from './heroLoader';
import { isSlowConnection } from '../../lib/network';
import '../../styles/SRVHero.css';

const SRVHero: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  // true once the visitor pauses/plays themselves — we stop auto-managing then
  const userChoice = useRef(false);

  // Timeline removed per user request
  // the intro waits until the loader lifts off a fully ready hero
  const [revealed, setRevealed] = useState(false);
  useEffect(() => revealHero(video.current, () => setRevealed(true)), []);
  useHeroAnimations(root, revealed);

  // the nav switches to its light treatment while it sits over the footage
  useEffect(() => {
    document.body.dataset.heroDark = '';
    return () => { delete document.body.dataset.heroDark; };
  }, []);

  // The footage is the heaviest file on the site, so it waits: the poster (its
  // first frame) carries the hero until the page has finished loading and the
  // intro has lifted, and only then are the video's sources attached. Fonts,
  // scripts and the poster get the connection to themselves first.
  const [videoOn, setVideoOn] = useState(false);
  useEffect(() => {
    if (!revealed) return;
    const start = () => setVideoOn(true);
    if (document.readyState === 'complete') {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, [revealed]);

  // Plays only while the hero is on screen and the tab is visible. The footage
  // also plays under prefers-reduced-motion: it's a slow, decorative loop.
  const inView = useRef(true);
  useEffect(() => {
    const el = root.current;
    const v = video.current;
    if (!el || !v) return;
    // React sets `muted` only as a property, never the attribute; Safari/iOS
    // refuse autoplay without it, so set both and start playback explicitly.
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    // On a slow connection a paused video keeps buffering, several MB that
    // compete with the images the visitor has scrolled down to. So once the
    // hero leaves the screen there, the video is "parked": reloaded without
    // autoplay, which stops the download (only metadata is kept). Back on
    // screen it plays again from the start; the poster is the first frame, so
    // the restart doesn't show, and the opening bytes are already cached.
    let parked = false;
    const park = () => {
      if (parked || !v.currentSrc || !isSlowConnection()) return;
      parked = true;
      v.autoplay = false;
      v.load();
    };
    const sync = () => {
      if (userChoice.current) return;
      if (inView.current && !document.hidden) {
        parked = false;
        v.play().catch(() => {});
      } else {
        v.pause();
        if (!inView.current) park();
      }
    };
    // Coming back from another page, the window is still scrolled down for a moment, so one batch
    // can hold a stale "off-screen" entry and the fresh "on-screen" one: act on the latest.
    const io = new IntersectionObserver((entries) => {
      inView.current = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: 0.05 });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    // the sources were just attached: make the element pick one, then play
    if (videoOn && v.networkState !== HTMLMediaElement.NETWORK_LOADING && !v.currentSrc) v.load();
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [videoOn]);



  return (
    <section ref={root} id="home" className="srv-hero" aria-labelledby="srv-hero-title">
      <div className="srv-hero-frame">
        <HeroVideo videoRef={video} load={videoOn} />
        <HeroContent />

      </div>
    </section>
  );
};

export default SRVHero;
