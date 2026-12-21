import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ['/', 1],
    ['/about', 0.7],
    ['/internship', 0.9],
    ['/placement', 0.6],
    ['/verify', 0.5],
    ['/contact', 0.7],
  ]
  return pages.map(([path, priority]) => ({ url: `${SITE.url}${path}`, lastModified: new Date(), changeFrequency: 'weekly', priority }))
}
