import { useEffect, useState } from 'react';
import { CONTACT } from '../data/contact';

/* Office open / closed status in IST, from CONTACT.schedule. Shared by the home contact section and the contact page. */

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];


export type OfficeStatus = { open: boolean; day: number; label: string };

function minutesLabel(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(min).padStart(2, '0')} ${suffix}`;
}

export function officeStatus(now: Date): OfficeStatus {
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
export function useOfficeStatus() {
  const [status, setStatus] = useState<OfficeStatus>(() => officeStatus(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setStatus(officeStatus(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}
