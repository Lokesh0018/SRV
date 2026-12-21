import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { usePageEntry } from '../hooks/usePageEntry';
import './NotFoundPage.css';

/** Any address that isn't a page. The server also answers these with a real 404 (public/.htaccess). */
const NotFoundPage: React.FC = () => {
  usePageEntry();
  return (
    <section className="nf" aria-labelledby="nf-title">
      <p className="nf-code">Error 404</p>
      <h1 id="nf-title" className="nf-title">This page isn&rsquo;t on the plans.</h1>
      <p className="nf-text">The address may be mistyped, or the page has moved.</p>
      <div className="nf-actions">
        <Link to="/" className="nf-btn nf-btn--primary">
          Go to the home page <ArrowRight size={16} strokeWidth={2.25} aria-hidden="true" />
        </Link>
        <Link to="/services" className="nf-btn">Our services</Link>
        <Link to="/contact" className="nf-btn">Contact us</Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
