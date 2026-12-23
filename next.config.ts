import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Payment screenshots are limited to 4 MB (Vercel's request body limit is 4.5 MB)
    serverActions: { bodySizeLimit: '4.5mb' },
  },
    async redirects() {
    return [{ source: '/internship', destination: '/career', permanent: true }]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default config
