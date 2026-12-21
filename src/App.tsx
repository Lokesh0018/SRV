import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router';
import { Suspense, lazy, useEffect } from 'react';
import Navbar from './components/layout/Navbar';

import Footer from './components/layout/Footer';
import { loadRoute, prefetchAllWhenIdle } from './routes';
import { refreshOnLayoutChange } from './lib/scrollTrigger';
import RouteMeta from './seo/RouteMeta';

// Lazy load pages for performance; the other pages are prefetched once idle
const HomePage = lazy(loadRoute['/']);
const AboutPage = lazy(loadRoute['/about']);
const ServicesPage = lazy(loadRoute['/services']);
const GalleryPage = lazy(loadRoute['/gallery']);
const ContactPage = lazy(loadRoute['/contact']);
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    // A small timeout ensures that the DOM has been updated and any Suspense fallbacks have resolved
    // before we force the scroll position to the top.
    const t = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 10);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return null;
}

function App() {
  useEffect(prefetchAllWhenIdle, []);
  useEffect(() => refreshOnLayoutChange(), []);

  return (
    <Router>
      <ScrollToTop />
      <RouteMeta />
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <Suspense fallback={<div className="page-loading-skeleton" aria-hidden="true" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
