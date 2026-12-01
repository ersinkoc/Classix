import { BookOpen, Combine, Layers, LayoutTemplate, FileCode } from 'lucide-react'

export const GITHUB_URL = 'https://github.com/ersinkoc/Classix'
export const NPM_URL = 'https://www.npmjs.com/package/@oxog/classix'
export const VERSION = '1.1.0'

export const docsNav = [
  {
    title: 'Introduction',
    items: [{ label: 'Getting Started', href: '/docs/getting-started', icon: BookOpen }],
  },
  {
    title: 'Guides',
    items: [
      { label: 'Tailwind Merge', href: '/docs/merge', icon: Combine },
      { label: 'Variants', href: '/docs/variants', icon: Layers },
      { label: 'Slots', href: '/docs/slots', icon: LayoutTemplate },
    ],
  },
  {
    title: 'Reference',
    items: [{ label: 'API Reference', href: '/docs/api', icon: FileCode }],
  },
]
