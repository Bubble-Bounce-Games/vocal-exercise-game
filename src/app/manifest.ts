import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vocalis — Daily Vocal Training',
    short_name: 'Vocalis',
    description:
      'A focused daily vocal training routine: Siren Technique, Lip Trills, and Soft Palate Yawns. Build vocal strength, placement, and resonance.',
    start_url: '/',
    display: 'standalone',
    background_color: '#161210',
    theme_color: '#161210',
    orientation: 'portrait',
    categories: ['health', 'fitness', 'music', 'lifestyle'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
