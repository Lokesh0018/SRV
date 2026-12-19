import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Crosshair,
  HelpCircle,
  Mail,
  MapPin,
  Navigation,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { SERVICES } from '../data/services';
import { CONTACT, MAPS_DIRECTIONS_URL, MAPS_EMBED_URL } from '../data/contact';
import ParallaxIcons from '../components/ParallaxIcons';
import iconGlasses from '../assets/construction-glasses.webp';
import iconHammer from '../assets/construction-hammer.webp';
import iconMegaphone from '../assets/construction-megaphone.webp';
import '../styles/ContactPage.css';

/*
 * Contact page: "site office".
 *  1. Hero: headline + a live site-office board (open / closed now, call, email, directions, week strip).
 *  2. Enquiry: a three-step form (you / project / site) beside a "what happens next" rail.
 *  3. Visit: map of the Arilova office with its address and the hours table.
 * The site has no backend: submitting opens WhatsApp to SRV's number with the enquiry typed out.
 */

type Fields = {
  name: string;
  phone: string;
  email: string;
  service: string;
  timeline: string;
  location: string;
  message: string;
};
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: '', phone: '', email: '', service: '', timeline: '', location: '', message: '' };
const OTHER = 'Other / not sure yet';
const TIMELINES = ['As soon as possible', 'Within 3 months', '3 – 6 months', 'Just exploring'];

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const LAT_LNG = '17.7664° N · 83.3150° E';

const NEXT_STEPS = [
  { title: 'We read your brief', text: 'Every enquiry is read in full, with your plot and service noted.' },
  { title: 'A call back', text: 'We call to understand the plot, the budget and what you want to build.' },
  { title: 'Free consultation', text: 'Meet at our office or on your site to walk through options and approvals.' },
  { title: 'Proposal & drawings', text: 'A clear scope, fee and timeline before any work begins.' },
];

/* ---------- office hours (IST) ---------- */

type OfficeStatus = { open: boolean; day: number; label: string };

function minutesLabel(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(min).padStart(2, '0')} ${suffix}`;
}

function officeStatus(now: Date): OfficeStatus {
  const { days, open, close, timeZone } = CONTACT.schedule;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const mins = Number(get('hour')) * 60 + Number(get('minute'));

  if (days.includes(day) && mins >= open && mins < close) {
    return { open: true, day, label: `Open now · until ${minutesLabel(close)}` };
  }
  // next opening: later today, or the next working day
  if (days.includes(day) && mins < open) return { open: false, day, label: `Closed · opens ${minutesLabel(open)} today` };
  let next = (day + 1) % 7;
  while (!days.includes(next)) next = (next + 1) % 7;
  const when = next === (day + 1) % 7 ? 'tomorrow' : DAY_NAMES[next];
  return { open: false, day, label: `Closed · opens ${when} ${minutesLabel(open)}` };
}

/** Office status, refreshed every minute. */
function useOfficeStatus() {
  const [status, setStatus] = useState<OfficeStatus>(() => officeStatus(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setStatus(officeStatus(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}

/* ---------- form ---------- */

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Please enter your name.';
  const digits = f.phone.replace(/\D/g, '');
  if (!digits) e.phone = 'Please enter a phone number so we can call you back.';
  else if (digits.length < 10) e.phone = 'Please enter a valid phone number (at least 10 digits).';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (!f.message.trim()) e.message = 'Please tell us a little about your project.';
  return e;
}

/** Builds a WhatsApp link to SRV with the enquiry typed out. The site has no backend, so the visitor sends it from WhatsApp. */
function buildWhatsApp(f: Fields) {
  const text = [
    '*New project enquiry · SRV Associates website*',
    '',
    `*Name:* ${f.name.trim()}`,
    `*Phone:* ${f.phone.trim()}`,
    f.email.trim() ? `*Email:* ${f.email.trim()}` : null,
    f.service ? `*Service:* ${f.service}` : null,
    f.timeline ? `*Timeline:* ${f.timeline}` : null,
    f.location.trim() ? `*Project location:* ${f.location.trim()}` : null,
    '',
    f.message.trim(),
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(text)}`;
}

const StepHead: React.FC<{ no: string; title: string; hint: string; done: boolean; id: string }> = ({
  no,
  title,
  hint,
  done,
  id,
}) => (
  <div className="cp-step-head">
    <span className={`cp-step-no${done ? ' is-done' : ''}`} aria-hidden="true">
      {done ? <Check size={15} strokeWidth={3} /> : no}
    </span>
    <div>
      <h3 id={id} className="cp-step-title">
        {title}
        {done && <span className="cp-sr"> (complete)</span>}
      </h3>
      <p className="cp-step-hint">{hint}</p>
    </div>
  </div>
);

const Contact: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const [params] = useSearchParams();
  const preset = SERVICES.find((s) => s.slug === params.get('service'))?.title ?? '';

  const [fields, setFields] = useState<Fields>({ ...EMPTY, service: preset });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const status = useOfficeStatus();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = 'Contact | SRV Associates';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const set = (key: keyof Fields, value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    // clear a field's error as soon as it becomes valid
    if (errors[key]) setErrors((e) => ({ ...e, [key]: validate({ ...fields, [key]: value })[key] }));
  };
  const update =
    (key: keyof Fields) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, ev.target.value);

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const found = validate(fields);
    setErrors(found);
    const first = (Object.keys(found) as (keyof Fields)[])[0];
    if (first) {
      document.getElementById(`cp-${first}`)?.focus();
      return;
    }
    // new tab keeps the form here; if a pop-up blocker stops it, go to WhatsApp in this tab
    const url = buildWhatsApp(fields);
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) window.location.href = url;
    setSent(true);
  };

  const fieldProps = (key: keyof Fields) => ({
    id: `cp-${key}`,
    name: key,
    value: fields[key],
    onChange: update(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `cp-${key}-error` : undefined,
  });

  const errorText = (key: keyof Fields) =>
    errors[key] ? (
      <p id={`cp-${key}-error`} className="cp-error">
        {errors[key]}
      </p>
    ) : null;

  const check = validate(fields);
  const step1Done = !check.name && !check.phone && !check.email;
  const step2Done = Boolean(fields.service);
  const step3Done = Boolean(fields.message.trim());
  const doneCount = [step1Done, step2Done, step3Done].filter(Boolean).length;

  const serviceOptions = [
    ...SERVICES.map((s) => ({ value: s.title, label: s.short, Icon: s.icon })),
    { value: OTHER, label: 'Not sure yet', Icon: HelpCircle },
  ];

  return (
    <main ref={root} className="contact-page">
      <ParallaxIcons
        containerRef={root}
        icons={[
          { src: iconGlasses, className: 'px-icon-contact-1' },
          { src: iconHammer, className: 'px-icon-contact-2' },
          { src: iconMegaphone, className: 'px-icon-contact-3' },
        ]}
      />

      {/* ---------- 1. hero: headline + site office board ---------- */}
      <section className="cp-hero" aria-labelledby="cp-title">
        <div className="cp-hero-grid" aria-hidden="true" />
        <div className="cp-container cp-hero-wrap">
          <div className="cp-ruler cp-rise" aria-hidden="true">
            <span className="cp-ruler-ticks" />
            <div className="cp-ruler-labels">
              <span>Site office // Contact</span>
              <span>{LAT_LNG}</span>
              <span>SRV Associates · Visakhapatnam</span>
            </div>
          </div>

          <div className="cp-hero-grid-2">
            <div className="cp-hero-copy">
              <p className="cp-eyebrow cp-rise">Free consultation</p>
              <h1 id="cp-title" className="cp-title cp-rise">
                Let&rsquo;s build
                <em>something real.</em>
              </h1>
              <p className="cp-lede cp-rise">
                From conceptual architecture to structural execution, partner with SRV Associates to bring your next
                vision to life. Tell us about your project and we&rsquo;ll get back to you.
              </p>
              <div className="cp-hero-actions cp-rise">
                <a href="#cp-enquiry" className="cp-btn">
                  Start your enquiry <ArrowDown size={17} strokeWidth={2.25} aria-hidden="true" />
                </a>
                <a href={CONTACT.phoneHref} className="cp-btn-ghost">
                  <Phone size={16} strokeWidth={2.2} aria-hidden="true" /> {CONTACT.phoneDisplay}
                </a>
              </div>
              <dl className="cp-specs cp-rise">
                <div>
                  <dt>Consultation</dt>
                  <dd>Free</dd>
                </div>
                <div>
                  <dt>Engineer</dt>
                  <dd>Licensed</dd>
                </div>
                <div>
                  <dt>Office</dt>
                  <dd>Arilova, Vizag</dd>
                </div>
                <div>
                  <dt>Hours</dt>
                  <dd>Mon – Sat</dd>
                </div>
              </dl>
            </div>

            {/* site office board */}
            <aside className="cp-board cp-rise" aria-label="Contact the site office">
              <span className="cp-board-hazard" aria-hidden="true" />
              <span className="cp-board-mark cp-board-mark--tl" aria-hidden="true" />
              <span className="cp-board-mark cp-board-mark--tr" aria-hidden="true" />
              <span className="cp-board-mark cp-board-mark--bl" aria-hidden="true" />
              <span className="cp-board-mark cp-board-mark--br" aria-hidden="true" />

              <div className="cp-board-top">
                <span className="cp-board-tag">Site office · VSKP</span>
                <span className={`cp-status${status.open ? ' is-open' : ''}`}>
                  <span className="cp-status-dot" aria-hidden="true" />
                  {status.label}
                </span>
              </div>

              <div className="cp-board-engineer">
                <span className="cp-board-avatar" aria-hidden="true">
                  PN
                </span>
                <div>
                  <p className="cp-board-name">{CONTACT.founder}</p>
                  <p className="cp-board-cred">{CONTACT.credentials}</p>
                </div>
              </div>

              <ul className="cp-board-links">
                <li>
                  <a href={CONTACT.phoneHref} className="cp-board-link is-primary">
                    <span className="cp-board-icon" aria-hidden="true">
                      <Phone size={19} strokeWidth={2} />
                    </span>
                    <span className="cp-board-text">
                      <span className="cp-board-label">Call the engineer</span>
                      <span className="cp-board-value">{CONTACT.phoneDisplay}</span>
                    </span>
                    <ArrowUpRight className="cp-board-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="cp-board-link">
                    <span className="cp-board-icon" aria-hidden="true">
                      <Mail size={19} strokeWidth={2} />
                    </span>
                    <span className="cp-board-text">
                      <span className="cp-board-label">Email</span>
                      <span className="cp-board-value cp-break">
                        {/* on narrow screens, wrap after the @ rather than mid-word */}
                        {CONTACT.email.split('@')[0]}@<wbr />
                        {CONTACT.email.split('@')[1]}
                      </span>
                    </span>
                    <ArrowUpRight className="cp-board-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="cp-board-link">
                    <span className="cp-board-icon" aria-hidden="true">
                      <Navigation size={19} strokeWidth={2} />
                    </span>
                    <span className="cp-board-text">
                      <span className="cp-board-label">Visit · Arilova</span>
                      <span className="cp-board-value">Get directions</span>
                    </span>
                    <ArrowUpRight className="cp-board-arrow" size={18} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                </li>
              </ul>

              <div className="cp-week" aria-label={`Open ${CONTACT.hours[0].days}, ${CONTACT.hours[0].time}. Sunday closed.`}>
                <ol className="cp-week-days" aria-hidden="true">
                  {DAY_LETTERS.map((_, i) => {
                    const i2 = (i + 1) % 7; // start the week on Monday
                    const isOpenDay = CONTACT.schedule.days.includes(i2);
                    return (
                      <li
                        key={i2}
                        className={`cp-week-day${isOpenDay ? ' is-open' : ''}${i2 === status.day ? ' is-today' : ''}`}
                      >
                        {DAY_LETTERS[i2]}
                      </li>
                    );
                  })}
                </ol>
                <span className="cp-week-time">
                  <Clock size={14} strokeWidth={2.2} aria-hidden="true" />
                  {CONTACT.hours[0].time}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- 2. enquiry ---------- */}
      <section id="cp-enquiry" className="cp-enquiry" aria-labelledby="cp-enquiry-title">
        <div className="cp-container">
          <header className="cp-head">
            <p className="cp-eyebrow">
              <span className="cp-eyebrow-no">01</span> Enquiry
            </p>
            <h2 id="cp-enquiry-title" className="cp-h2">
              Tell us about your <em>project.</em>
            </h2>
            <p className="cp-head-text">Three short steps. Only your name, phone and a few words about the project are required.</p>
          </header>

          <div className="cp-enquiry-grid">
            <div className="cp-form-card">
              <div className="cp-progress" aria-hidden="true">
                <span className="cp-progress-bar" style={{ transform: `scaleX(${doneCount / 3})` }} />
              </div>

              {sent ? (
                <div className="cp-sent" role="status">
                  <span className="cp-sent-icon" aria-hidden="true">
                    <CheckCircle2 size={34} strokeWidth={1.75} />
                  </span>
                  <h3 className="cp-sent-title">Your enquiry is ready on WhatsApp</h3>
                  <p>
                    We&rsquo;ve opened WhatsApp with your enquiry typed out. Just press send. If it didn&rsquo;t open,{' '}
                    <a href={buildWhatsApp(fields)} target="_blank" rel="noopener noreferrer">
                      open WhatsApp again
                    </a>{' '}
                    or call <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>.
                  </p>
                  <button type="button" className="cp-btn-ghost" onClick={() => setSent(false)}>
                    Edit enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate>
                  <p className="cp-form-note">
                    {doneCount} of 3 steps complete · fields marked <span aria-hidden="true">*</span>
                    <span className="cp-sr">with an asterisk</span> are required
                  </p>

                  {/* step 1 */}
                  <fieldset className="cp-step" aria-labelledby="cp-step-1">
                    <StepHead id="cp-step-1" no="01" title="About you" hint="So we know who to call back." done={step1Done} />
                    <div className="cp-fields">
                      <div className="cp-field">
                        <label htmlFor="cp-name">
                          Name <span aria-hidden="true">*</span>
                        </label>
                        <input type="text" autoComplete="name" required placeholder="Your full name" {...fieldProps('name')} />
                        {errorText('name')}
                      </div>
                      <div className="cp-field">
                        <label htmlFor="cp-phone">
                          Phone <span aria-hidden="true">*</span>
                        </label>
                        <input
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          required
                          placeholder="+91"
                          {...fieldProps('phone')}
                        />
                        {errorText('phone')}
                      </div>
                      <div className="cp-field cp-field-wide">
                        <label htmlFor="cp-email">
                          Email <span className="cp-optional">optional</span>
                        </label>
                        <input type="email" autoComplete="email" placeholder="you@example.com" {...fieldProps('email')} />
                        {errorText('email')}
                      </div>
                    </div>
                  </fieldset>

                  {/* step 2 */}
                  <fieldset className="cp-step" aria-labelledby="cp-step-2">
                    <StepHead
                      id="cp-step-2"
                      no="02"
                      title="Your project"
                      hint="Pick the closest service. We will advise if you need more than one."
                      done={step2Done}
                    />
                    <div className="cp-choice-group" role="radiogroup" aria-label="Service">
                      {serviceOptions.map(({ value, label, Icon }) => {
                        const on = fields.service === value;
                        return (
                          <label key={value} className={`cp-chip${on ? ' is-on' : ''}`}>
                            <input
                              type="radio"
                              name="service"
                              value={value}
                              checked={on}
                              onChange={() => set('service', value)}
                              className="cp-chip-input"
                            />
                            <Icon className="cp-chip-icon" size={17} strokeWidth={1.9} aria-hidden="true" />
                            <span>{label}</span>
                          </label>
                        );
                      })}
                    </div>

                    <p className="cp-sub-label" id="cp-timeline-label">
                      When would you like to start? <span className="cp-optional">optional</span>
                    </p>
                    <div className="cp-choice-group cp-choice-group--pills" role="radiogroup" aria-labelledby="cp-timeline-label">
                      {TIMELINES.map((t) => {
                        const on = fields.timeline === t;
                        return (
                          <label key={t} className={`cp-pill${on ? ' is-on' : ''}`}>
                            <input
                              type="radio"
                              name="timeline"
                              value={t}
                              checked={on}
                              onChange={() => set('timeline', t)}
                              className="cp-chip-input"
                            />
                            {t}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* step 3 */}
                  <fieldset className="cp-step" aria-labelledby="cp-step-3">
                    <StepHead
                      id="cp-step-3"
                      no="03"
                      title="Site & brief"
                      hint="Plot size, type of building, floors, budget: anything that helps."
                      done={step3Done}
                    />
                    <div className="cp-fields">
                      <div className="cp-field cp-field-wide">
                        <label htmlFor="cp-location">
                          Project location <span className="cp-optional">optional</span>
                        </label>
                        <div className="cp-input-icon">
                          <MapPin size={17} strokeWidth={1.9} aria-hidden="true" />
                          <input
                            type="text"
                            autoComplete="address-level2"
                            placeholder="e.g. Madhurawada, Visakhapatnam"
                            {...fieldProps('location')}
                          />
                        </div>
                      </div>
                      <div className="cp-field cp-field-wide">
                        <label htmlFor="cp-message">
                          Project details <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          rows={5}
                          required
                          placeholder="e.g. G+2 house on a 200 sq. yd plot, need structural design and construction."
                          {...fieldProps('message')}
                        />
                        {errorText('message')}
                      </div>
                    </div>
                  </fieldset>

                  <div className="cp-submit-row">
                    <button type="submit" className="cp-btn cp-btn--whatsapp">
                      <MessageCircle size={18} strokeWidth={2.25} aria-hidden="true" /> Continue on WhatsApp
                    </button>
                  </div>
                </form>
              )}
            </div>

            <aside className="cp-next" aria-labelledby="cp-next-title">
              <div className="cp-next-card">
                <p className="cp-next-kicker">After you send</p>
                <h3 id="cp-next-title" className="cp-next-title">
                  What happens <em>next</em>
                </h3>
                <ol className="cp-timeline">
                  {NEXT_STEPS.map((s, i) => (
                    <li key={s.title} className="cp-timeline-item">
                      <span className="cp-timeline-no" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="cp-timeline-title">{s.title}</p>
                        <p className="cp-timeline-text">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <a href={CONTACT.phoneHref} className="cp-call-card">
                <span className="cp-call-hazard" aria-hidden="true" />
                <span className="cp-call-kicker">Prefer to talk?</span>
                <span className="cp-call-number">
                  <Phone size={20} strokeWidth={2.2} aria-hidden="true" />
                  {CONTACT.phoneDisplay}
                </span>
                <span className="cp-call-meta">
                  {CONTACT.hours[0].days} · {CONTACT.hours[0].time}
                </span>
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- 3. visit ---------- */}
      <section className="cp-visit" aria-labelledby="cp-visit-title">
        <div className="cp-container">
          <header className="cp-head cp-head--row">
            <div>
              <p className="cp-eyebrow">
                <span className="cp-eyebrow-no">02</span> Visit
              </p>
              <h2 id="cp-visit-title" className="cp-h2">
                Find us in <em>Visakhapatnam.</em>
              </h2>
            </div>
            <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="cp-btn-ghost">
              Open in Google Maps <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </header>

          <div className="cp-visit-grid">
            <div className="cp-map">
              <iframe
                title="Map showing the SRV Associates office in Arilova, Visakhapatnam"
                src={MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <span className="cp-map-mark cp-map-mark--tl" aria-hidden="true" />
              <span className="cp-map-mark cp-map-mark--tr" aria-hidden="true" />
              <span className="cp-map-mark cp-map-mark--bl" aria-hidden="true" />
              <span className="cp-map-mark cp-map-mark--br" aria-hidden="true" />
              <span className="cp-map-coords" aria-hidden="true">
                <Crosshair size={13} strokeWidth={2.2} /> {LAT_LNG}
              </span>
            </div>

            <div className="cp-offices">
              <article className="cp-office is-pinned">
                <span className="cp-office-tag">
                  <MapPin size={13} strokeWidth={2.4} aria-hidden="true" /> Our office
                </span>
                <h3 className="cp-office-name">Arilova</h3>
                <address className="cp-office-address">
                  {CONTACT.addressLines.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </address>
                <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="cp-inline-link">
                  Get directions <ArrowUpRight size={14} strokeWidth={2.25} aria-hidden="true" />
                </a>
              </article>

              <div className="cp-hours-card">
                <div className="cp-hours-head">
                  <h3 className="cp-office-name">Business hours</h3>
                  <span className={`cp-status cp-status--light${status.open ? ' is-open' : ''}`}>
                    <span className="cp-status-dot" aria-hidden="true" />
                    {status.open ? 'Open now' : 'Closed now'}
                  </span>
                </div>
                <dl className="cp-hours">
                  {CONTACT.hours.map((h) => {
                    // hours[0] is the working-day row, the last row is the closed day
                    const today = (h === CONTACT.hours[0]) === CONTACT.schedule.days.includes(status.day);
                    return (
                      <div key={h.days} className={today ? 'is-today' : undefined}>
                        <dt>
                          {h.days}
                          {today && <span className="cp-today">Today</span>}
                        </dt>
                        <dd>{h.time}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
