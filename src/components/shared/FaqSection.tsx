import { useLayoutEffect, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { requestRefresh } from '../../lib/scrollTrigger';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { CONTACT } from '../../data/contact';
import imgTape from '../../assets/props/measuring-tape.webp';
import imgHammer from '../../assets/props/hammer.webp';
import imgHelmet from '../../assets/props/helmet.webp';
import imgCones from '../../assets/props/cones.webp';
import FloatingProps, { type FloatingProp } from './FloatingProps';
import { prefersReducedMotion } from '../../lib/motion';
import './FaqSection.css';
import { FAQ_QUESTIONS as questions, FAQ_TOPICS as topics } from '../../data/faq';

/* Floating site props behind the questions, like the Home "Who we are"
   section. On Home the Services section above carries the other three. */
const floaters: FloatingProp[] = [
  { src: imgTape, className: 'faq-obj-tape', travel: 50, turn: 35 },
  { src: imgHammer, className: 'faq-obj-hammer', travel: -55, turn: -40 },
  { src: imgHelmet, className: 'faq-obj-helmet', travel: 60, turn: 20 },
  { src: imgCones, className: 'faq-obj-cones', travel: -45, turn: -30 },
];
// Home leaves out the tape; its helmet moves to the bottom-left corner (CSS)
const homeFloaters = floaters.filter(({ className }) => className !== 'faq-obj-tape');

const OPEN_MS = 420;
const CLOSE_MS = 320;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'; // --ease-quiet

const running = new WeakMap<HTMLDetailsElement, Animation>();
const partsOf = (details: HTMLDetailsElement) => {
  const answer = details.querySelector<HTMLElement>(':scope > .srv-faq-answer')!;
  return { answer, inner: answer.firstElementChild as HTMLElement };
};

/*
 * Opens or closes one native <details> (keyboard, screen readers and
 * find-in-page keep working) with its answer sliding open and shut. Closing
 * animates first and only then closes the element; a call mid-animation
 * reverses from the current height.
 */
function setOpen(details: HTMLDetailsElement, opening: boolean, instant: boolean) {
  if ((details.dataset.state === 'open') === opening) return;
  const { answer, inner } = partsOf(details);
  details.dataset.state = opening ? 'open' : 'closed';
  const previous = running.get(details);

  if (instant || typeof answer.animate !== 'function') {
    previous?.cancel();
    running.delete(details);
    answer.style.overflow = '';
    details.open = opening;
    return;
  }

  // start from wherever the answer is now, including mid-animation
  const fromHeight = details.open ? answer.getBoundingClientRect().height : 0;
  const fromOpacity = details.open ? Number(getComputedStyle(answer).opacity) : 0;
  previous?.cancel();

  if (opening) details.open = true;
  const fullHeight = inner.offsetHeight;
  const toHeight = opening ? fullHeight : 0;
  const share = fullHeight ? Math.min(1, Math.abs(toHeight - fromHeight) / fullHeight) : 1;

  const anim = answer.animate(
    [
      { height: `${fromHeight}px`, opacity: fromOpacity },
      { height: `${toHeight}px`, opacity: opening ? 1 : 0 },
    ],
    // hold the last frame until <details> has really closed, or the answer
    // flashes back to full height for a frame before disappearing
    { duration: Math.max(120, (opening ? OPEN_MS : CLOSE_MS) * share), easing: EASE, fill: 'forwards' },
  );
  answer.style.overflow = 'hidden';
  running.set(details, anim);
  anim.onfinish = () => {
    if (!opening) details.open = false;
    anim.cancel();
    running.delete(details);
    answer.style.overflow = '';
  };
}

type FaqItemProps = {
  index: number;
  question: string;
  children: ReactNode;
  onSummaryClick: (event: MouseEvent<HTMLElement>) => void;
  onToggle: (event: SyntheticEvent<HTMLDetailsElement>) => void;
};

function FaqItem({ index, question, children, onSummaryClick, onToggle }: FaqItemProps) {
  return (
    <details onToggle={onToggle}>
      <summary onClick={onSummaryClick}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        {question}
        <Plus size={19} aria-hidden="true" />
      </summary>
      <div className="srv-faq-answer">
        <div className="srv-faq-answer-inner">{children}</div>
      </div>
    </details>
  );
}

export default function FaqSection({ page }: { page: keyof typeof topics }) {
  const root = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const allDetails = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLDetailsElement>(':scope > details') ?? []);

  // Accordion: opening one answer closes whichever other one is open.
  const onSummaryClick = (event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
    const details = event.currentTarget.parentElement as HTMLDetailsElement;
    const opening = details.dataset.state !== 'open';
    const instant = prefersReducedMotion();
    if (opening) allDetails().forEach((other) => other !== details && setOpen(other, false, instant));
    setOpen(details, opening, instant);
  };

  // Toggles that bypass the click (find-in-page opening a match) stay in sync
  // and still leave only one answer open.
  const onToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    const details = event.currentTarget;
    if (running.has(details)) return;
    const marked = details.dataset.state === 'open';
    if (details.open && !marked) {
      details.dataset.state = 'open';
      allDetails().forEach((other) => other !== details && setOpen(other, false, true));
    } else if (!details.open && marked) {
      details.dataset.state = 'closed';
    }
  };

  /*
   * Fixed size: the list is given room for every question plus the tallest
   * answer. With only one answer open at a time, opening and closing never
   * change the section's height, so nothing below it moves and the page's
   * scroll animations keep their positions. Re-measured only when the width
   * or the fonts change.
   */
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let lastHeight = -1;
    let frame = 0;

    const measure = () => {
      const items = allDetails();
      // open the closed ones together so all answers lay out in one pass
      const closed = items.filter((details) => !details.open);
      closed.forEach((details) => { details.open = true; });
      let questionsHeight = 0;
      let tallestAnswer = 0;
      for (const details of items) {
        const style = getComputedStyle(details);
        questionsHeight += details.querySelector('summary')!.offsetHeight
          + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        tallestAnswer = Math.max(tallestAnswer, partsOf(details).inner.offsetHeight);
      }
      closed.forEach((details) => { details.open = false; });

      const height = Math.ceil(questionsHeight + tallestAnswer);
      if (height !== lastHeight) {
        lastHeight = height;
        list.style.height = `${height}px`;
        requestRefresh();
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    list.querySelectorAll('summary').forEach((summary) => observer.observe(summary));
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      Array.from(list.querySelectorAll<HTMLDetailsElement>(':scope > details')).forEach((details) => running.get(details)?.cancel());
    };
  }, [page]);


  return (
    <section ref={root} className={`srv-faq srv-faq--blend srv-faq--${page}`} id="faq" aria-labelledby="faq-title">
      {/* Contact has no props of its own: the page-wide layer shows through */}
      {page !== 'contact' && <FloatingProps props={page === 'home' ? homeFloaters : floaters} />}
      <div className="srv-faq-inner">
        <div>
          <h2 id="faq-title">Frequently asked <em>questions</em></h2>
          <p>What to know before starting your project.</p>
          {page === 'contact' ? (
            <a href="#cp-enquiry">Get a free consultation <ArrowUpRight size={18} /></a>
          ) : (
            <Link to="/contact">Get a free consultation <ArrowUpRight size={18} /></Link>
          )}
        </div>
        <div ref={listRef} className="srv-faq-list">
          {topics[page].map((topic, index) => {
            const [question, answer] = questions[topic];
            return (
              <FaqItem key={topic} index={index} question={question} onSummaryClick={onSummaryClick} onToggle={onToggle}>
                <p>{answer}{topic === 'start' && (
                  <> Call <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a> or email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</>
                )}</p>
              </FaqItem>
            );
          })}
        </div>
      </div>
    </section>
  );
}
