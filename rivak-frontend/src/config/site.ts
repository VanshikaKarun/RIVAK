/**
 * Business details. These are placeholders for now (address, email, Instagram);
 * later they will come from the backend `site_settings` table so the owner can
 * edit them from the admin panel.
 */
export const SITE = {
  name: 'Rivak Enterprises',
  brand: 'Rivak',
  tagline: 'Women and kids clothing',
  phoneDisplay: '+91 82869 55631',
  phoneTel: '+918286955631',
  /** WhatsApp number in international format, digits only */
  whatsapp: '918286955631',
  email: 'hello@rivakenterprises.example',
  address: ['Shop No. 12, Fashion Street', 'Sample Nagar, Mumbai', 'Maharashtra 400001'],
  hours: [
    { days: 'Monday – Saturday', time: '10:30 AM – 8:30 PM' },
    { days: 'Sunday', time: '11:00 AM – 6:00 PM' },
  ],
  instagram: { handle: '@rivak', url: 'https://instagram.com/rivak' },
} as const
