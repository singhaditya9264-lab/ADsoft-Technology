import type { Metadata } from 'next'
import { SITE } from './site'

type Opts = {
  title: string | { absolute: string }
  description: string
  path?: string
  noindex?: boolean
}

export function buildMetadata({ title, description, path = '/', noindex = false }: Opts): Metadata {
  const t = typeof title === 'string' ? title : title.absolute
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: t,
      description,
      url: path,
      siteName: SITE.name,
      type: 'website',
      locale: 'en_IN',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SITE.name }],
    },
    twitter: { card: 'summary_large_image', title: t, description, images: ['/og-image.png'] },
    robots: noindex ? { index: false, follow: false } : undefined,
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE.url}${it.path}`,
    })),
  }
}

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo.png`,
  slogan: SITE.tagline,
  email: SITE.email,
  telephone: `+91${SITE.phone}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  sameAs: [SITE.instagram, SITE.linkedin],
}
