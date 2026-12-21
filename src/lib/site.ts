export const SITE = {
  name: 'ADSoft Technology Pvt. Ltd.',
  shortName: 'ADSoft Technology',
  tagline: 'Technology That Builds Tomorrow — Your Growth, Our Technology.',
  phone: '9264997389',
  whatsapp: '919264997389',
  email: 'adsofttechnology.org@gmail.com',
  address: {
    street: 'Vibhuti Khand, Gomti Nagar',
    city: 'Lucknow',
    region: 'Uttar Pradesh',
    postalCode: '226010',
    country: 'IN',
  },
  instagram: 'https://www.instagram.com/adsoftofficial',
  linkedin: 'https://www.linkedin.com/company/adsoft-technology',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
}

export const fullAddress = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} – ${SITE.address.postalCode}`

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/internship', label: 'Internship' },
  { href: '/placement', label: 'Placement' },
  { href: '/verify', label: 'Verify Certificate' },
  { href: '/contact', label: 'Contact Us' },
]

// Edit these to match the services the company actually offers.
export const SERVICES = [
  { title: 'Web Development', text: 'Business websites and web applications built to load fast and work on every screen.' },
  { title: 'Custom Software', text: 'Software tailored to how your business works, from internal tools to customer portals.' },
  { title: 'Mobile Apps', text: 'Apps for Android and iOS that connect with your website and systems.' },
  { title: 'UI/UX Design', text: 'Clear, usable interfaces designed around the people who will use them.' },
  { title: 'Training & Internships', text: 'Fee-based, skill-focused programs for students, with verifiable certificates.' },
]
