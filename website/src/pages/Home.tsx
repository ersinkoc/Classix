import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Feather, Boxes, Braces, GitMerge, Layers, MonitorSmartphone, ArrowRight, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { CodeBlock } from '../components/CodeBlock'
import { Table } from '../components/Prose'
import { GITHUB_URL } from '../components/nav'

const features = [
  {
    icon: Feather,
    title: 'Zero Dependencies',
    description: 'No runtime dependencies. Ships ESM and CommonJS builds with type declarations.',
  },
  {
    icon: Boxes,
    title: 'Modular Entry Points',
    description: 'Import only what you use: cx, merge, cn and variants live in separate subpaths.',
  },
  {
    icon: Braces,
    title: 'Conditional Classes',
    description: 'cx() joins strings, numbers, arrays and { class: condition } objects, like clsx.',
  },
  {
    icon: GitMerge,
    title: 'Tailwind Merge',
    description: 'merge() and cn() resolve conflicting Tailwind utilities: the last class of a group wins.',
  },
  {
    icon: Layers,
    title: 'Type-Safe Variants',
    description: 'variants() with compound variants and defaults; props are inferred from the config.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Responsive Variants & Slots',
    description: 'Pick variant values per breakpoint and style multi-part components with slots().',
  },
]

const quickStartCode = `import { cx } from '@oxog/classix'
import { cn } from '@oxog/classix/tailwind'

const isActive = true

// Conditional classes
cx('btn', isActive && 'btn-active', { 'btn-disabled': false }) // => 'btn btn-active'

// Conditional classes + Tailwind conflict resolution
cn('px-4 py-2 bg-blue-500', isActive && 'bg-blue-700') // => 'px-4 py-2 bg-blue-700'
cn('px-4 py-2', 'p-8') // => 'p-8'
cn('p-4', 'px-2') // => 'p-4 px-2'`

const variantsCode = `import { variants, type VariantProps } from '@oxog/classix/variants'

const button = variants({
  base: 'inline-flex items-center rounded-md font-medium',
  variants: {
    intent: {
      primary: 'bg-blue-500 text-white',
      secondary: 'bg-gray-100 text-gray-900',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
    },
  },
  compounds: [{ intent: 'primary', size: 'md', class: 'shadow' }],
  defaults: { intent: 'primary', size: 'md' },
})

type ButtonProps = VariantProps<typeof button>
// { intent?: 'primary' | 'secondary' | null; size?: 'sm' | 'md' | null; class?: string; className?: string }

const props: ButtonProps = { intent: 'secondary', size: 'sm' }

button() // => 'inline-flex items-center rounded-md font-medium bg-blue-500 text-white h-10 px-4 shadow'
button(props) // => 'inline-flex items-center rounded-md font-medium bg-gray-100 text-gray-900 h-8 px-3 text-sm'`

const sizes: [string, string, string][] = [
  ['@oxog/classix', 'cx', '0.24 KB'],
  ['@oxog/classix/variants', 'variants, slots', '0.82 KB'],
  ['@oxog/classix/tailwind', 'cn', '3.3 KB'],
  ['@oxog/classix/merge', 'merge, createMerge', '3.3 KB'],
  ['@oxog/classix/full', 'everything above', '3.9 KB'],
]

export function Home() {
  const [installCopied, setInstallCopied] = useState(false)

  const handleCopyInstall = async () => {
    await navigator.clipboard.writeText('npm install @oxog/classix')
    setInstallCopied(true)
    setTimeout(() => setInstallCopied(false), 2000)
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-purple-500/10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6">
              Class Names,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-purple-400">
                Sorted
              </span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8">
              A tiny, modular className utility: conditional classes, Tailwind conflict merging and
              type-safe variants in one zero-dependency package.
            </p>

            {/* Install command */}
            <div className="flex justify-center mb-8">
              <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                <code className="px-4 py-3 text-slate-300">npm install @oxog/classix</code>
                <button
                  onClick={handleCopyInstall}
                  aria-label="Copy install command"
                  className="px-4 py-3 bg-slate-700 hover:bg-slate-600 transition-colors text-slate-300"
                >
                  {installCopied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/docs/getting-started"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-400 text-white font-medium rounded-lg transition-colors"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/examples"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors"
              >
                See Examples
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              One Package, Three Jobs
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              classix covers the ground of clsx, tailwind-merge and class-variance-authority with a
              single API and shared implementation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-sky-500/50 transition-colors"
              >
                <feature.icon className="w-10 h-10 text-sky-500 dark:text-sky-400 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Quick Start</h2>
              <p className="text-slate-600 dark:text-slate-300 mb-6">
                Use <code className="prose-code">cx</code> for plain conditional classes and{' '}
                <code className="prose-code">cn</code> when Tailwind utilities can conflict.
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Falsy values are skipped',
                  'Last class of a Tailwind group wins',
                  'Non-conflicting longhands are kept',
                  'Non-Tailwind classes keep their order',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Check className="w-5 h-5 text-green-500 dark:text-green-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/docs/merge"
                className="inline-flex items-center gap-2 text-sky-600 dark:text-sky-400 hover:text-sky-500 dark:hover:text-sky-300 font-medium"
              >
                How merging works
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="min-w-0"
            >
              <CodeBlock code={quickStartCode} language="typescript" filename="classes.ts" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Variants Section */}
      <section className="py-24 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="order-2 lg:order-1 min-w-0"
            >
              <CodeBlock code={variantsCode} language="typescript" filename="button.ts" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="order-1 lg:order-2"
            >
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Type-Safe Variants</h2>
              <p className="text-slate-600 dark:text-slate-300 mb-6">
                Describe a component's styles once. The returned function only accepts the variant
                values you declared, and <code className="prose-code">VariantProps</code> turns it into a props type.
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Defaults and compound variants',
                  'Boolean variants with true / false keys',
                  'Responsive values per breakpoint',
                  'Slots for multi-part components',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Check className="w-5 h-5 text-green-500 dark:text-green-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/docs/variants"
                className="inline-flex items-center gap-2 text-sky-600 dark:text-sky-400 hover:text-sky-500 dark:hover:text-sky-300 font-medium"
              >
                Explore variants
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Bundle sizes */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 text-center">Pay for What You Import</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-6 text-center">
            Each entry point bundles only the code it needs. Sizes of version 1.1.1, bundled and
            minified with esbuild, then gzipped.
          </p>
          <Table head={['Import', 'Exports', 'Min + gzip']} rows={sizes} />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Ready to Get Started?</h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8">
              Install classix and replace your className helpers in a few minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/docs/getting-started"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-400 text-white font-medium rounded-lg transition-colors"
              >
                Read the Docs
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors"
              >
                View on GitHub
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
