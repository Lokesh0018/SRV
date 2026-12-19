/* Single source for SRV Associates contact details (Home, Contact page, Footer). */

export const CONTACT = {
  /** Principal engineer & founder */
  founder: 'P. Narasimha Murthy',
  credentials: 'M.Tech (Structures) · Licensed Structural Engineer',
  /** Where website enquiries are sent. Also used by the home CTA and footer. */
  email: 'hr.srvassociates@gmail.com',
  phoneDisplay: '+91 95736 60701',
  phoneHref: 'tel:+919573660701',
  /** WhatsApp chat with the same number (wa.me takes the number without + or spaces). Used by the contact form. */
  whatsappHref: 'https://wa.me/919573660701',
  /** The office (the only one), in Arilova. Also the Google Maps pin location. */
  addressLines: [
    '13-460, Parvathinagar, Sector-2',
    'Arilova, Visakhapatnam, Andhra Pradesh',
  ],
  addressQuery: '13-460, Parvathinagar, Sector-2, Arilova, Visakhapatnam, Andhra Pradesh',
  hours: [
    { days: 'Monday – Saturday', time: '9:00 AM – 6:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  /** Same hours, machine-readable, for the contact page's open/closed status. Days: 0 = Sunday. Minutes from midnight, IST. */
  schedule: { days: [1, 2, 3, 4, 5, 6], open: 9 * 60, close: 18 * 60, timeZone: 'Asia/Kolkata' },
};

export const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/place/SRV+Associate/@17.7664009,83.3149972,17z/data=!3m1!4b1!4m6!3m5!1s0x3a395d1cfc021493:0xed03b34dfbf766b4!8m2!3d17.7664009!4d83.3149972!16s%2Fg%2F11yvb71ymx?entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D';

export const MAPS_EMBED_URL =
  'https://www.google.com/maps?output=embed&q=17.7664009,83.3149972';
