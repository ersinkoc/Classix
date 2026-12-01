import { useState } from 'react'
import { motion } from 'framer-motion'
import { CodeBlock } from '../components/CodeBlock'

const examples = [
  {
    id: 'conditional',
    title: 'Conditional Classes',
    description: 'Build a class string from state with cx.',
    filename: 'nav-link.ts',
    language: 'typescript',
    code: `import { cx } from '@oxog/classix'

interface LinkState {
  active: boolean
  disabled: boolean
  size?: 'sm' | 'lg'
}

function navLinkClass({ active, disabled, size }: LinkState): string {
  return cx(
    'nav-link',
    size && 'nav-link-' + size,
    { 'nav-link-active': active, 'nav-link-disabled': disabled },
  )
}

navLinkClass({ active: true, disabled: false }) // => 'nav-link nav-link-active'
navLinkClass({ active: false, disabled: true, size: 'lg' }) // => 'nav-link nav-link-lg nav-link-disabled'`,
  },
  {
    id: 'overrides',
    title: 'Overridable Component',
    description: 'Let callers override default Tailwind classes with cn.',
    filename: 'Panel.tsx',
    language: 'tsx',
    code: `import type { ReactNode } from 'react'
import { cn } from '@oxog/classix/tailwind'

interface PanelProps {
  highlighted?: boolean
  className?: string
  children?: ReactNode
}

export function Panel({ highlighted = false, className, children }: PanelProps) {
  return (
    <section
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4',
        highlighted && 'border-blue-500 bg-blue-50',
        className,
      )}
    >
      {children}
    </section>
  )
}

// <Panel highlighted className="p-6" />
// renders class="rounded-lg border border-blue-500 bg-blue-50 p-6"`,
  },
  {
    id: 'button',
    title: 'Button with Variants',
    description: 'A typed React button built with variants, VariantProps and cn.',
    filename: 'Button.tsx',
    language: 'tsx',
    code: `import type { ButtonHTMLAttributes } from 'react'
import { variants, type VariantProps } from '@oxog/classix/variants'
import { cn } from '@oxog/classix/tailwind'

const button = variants({
  base: 'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
  variants: {
    intent: {
      primary: 'bg-blue-600 text-white hover:bg-blue-700',
      secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
      ghost: 'bg-transparent hover:bg-gray-100',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
      lg: 'h-12 px-6 text-lg',
    },
    loading: { true: 'cursor-wait opacity-70' },
  },
  compounds: [{ intent: ['primary', 'secondary'], size: 'lg', class: 'shadow-md' }],
  defaults: { intent: 'primary', size: 'md' },
})

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> &
  Omit<VariantProps<typeof button>, 'class'>

// Destructuring defaults matter: an explicit \`undefined\` would replace the
// variants() default instead of falling back to it.
export function Button({ intent = 'primary', size = 'md', loading = false, className, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={cn(button({ intent, size, loading }), className)}
      disabled={loading === true || rest.disabled}
    />
  )
}

// <Button intent="ghost" size="sm">Cancel</Button>
// <Button size="lg" loading>Saving</Button>`,
  },
  {
    id: 'responsive',
    title: 'Responsive Variants',
    description: 'Choose variant values per breakpoint.',
    filename: 'grid.ts',
    language: 'typescript',
    code: `import { variants } from '@oxog/classix/variants'

const grid = variants({
  base: 'grid',
  variants: {
    cols: { 1: 'grid-cols-1', 2: 'grid-cols-2', 4: 'grid-cols-4' },
    gap: { sm: 'gap-2', lg: 'gap-8' },
  },
  defaults: { gap: 'sm' },
  responsive: true,
})

grid({ cols: { base: 1, md: 2, xl: 4 } }) // => 'grid gap-2 grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
grid({ cols: 2, gap: { base: 'sm', lg: 'lg' } }) // => 'grid gap-2 lg:gap-8 grid-cols-2'

// Tailwind only generates classes it finds in your sources, so safelist the
// breakpoint classes produced at runtime (md:grid-cols-2, xl:grid-cols-4, lg:gap-8).`,
  },
  {
    id: 'slots',
    title: 'Card with Slots',
    description: 'Style a multi-part component from one definition.',
    filename: 'card.ts',
    language: 'typescript',
    code: `import { slots } from '@oxog/classix/variants'

const card = slots({
  slots: {
    root: 'overflow-hidden rounded-xl border',
    media: 'aspect-video w-full object-cover',
    body: 'space-y-2 p-4',
    footer: 'flex justify-end gap-2 border-t p-4',
  },
  variants: {
    tone: {
      light: { root: 'bg-white', footer: 'bg-gray-50' },
      dark: { root: 'border-gray-800 bg-gray-900 text-white', footer: 'bg-gray-800' },
    },
    compact: { true: { body: 'p-2', footer: 'p-2' } },
  },
  defaults: { tone: 'light' },
})

const c = card({ tone: 'dark', compact: true })

c.root() // => 'overflow-hidden rounded-xl border border-gray-800 bg-gray-900 text-white'
c.body() // => 'space-y-2 p-4 p-2'
c.footer('items-center') // => 'flex justify-end gap-2 border-t p-4 bg-gray-800 p-2 items-center'`,
  },
  {
    id: 'custom-merge',
    title: 'Custom Merge',
    description: 'Prefixed Tailwind setups and custom utilities with createMerge.',
    filename: 'merge.ts',
    language: 'typescript',
    code: `import { createMerge } from '@oxog/classix/merge'

// Tailwind configured with prefix: 'tw-'
const twMerge = createMerge({ prefix: 'tw-' })

twMerge('tw-px-2 tw-py-1', 'tw-p-4') // => 'tw-p-4'
twMerge('card tw-bg-white', 'tw-bg-black') // => 'card tw-bg-black'

// A project-specific "elevation-*" utility that replaces shadows
const appMerge = createMerge({
  extend: {
    classGroups: { elevation: ['elevation-'] },
    conflictingClassGroups: { elevation: ['shadow'] },
  },
})

appMerge('shadow-md elevation-1', 'elevation-4') // => 'elevation-4'`,
  },
]

export function Examples() {
  const [activeExample, setActiveExample] = useState(examples[0].id)

  const currentExample = examples.find((e) => e.id === activeExample)!

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Examples</h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
          Practical patterns with classix. Every snippet is type-checked against @oxog/classix 1.1.0.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Example List */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {examples.map((example) => (
                <button
                  key={example.id}
                  onClick={() => setActiveExample(example.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeExample === example.id
                      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/50'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <div className="font-medium">{example.title}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{example.description}</div>
                </button>
              ))}
            </nav>
          </div>

          {/* Code Display */}
          <div className="lg:col-span-3 min-w-0">
            <motion.div
              key={activeExample}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{currentExample.title}</h2>
              <p className="text-slate-600 dark:text-slate-300 mb-4">{currentExample.description}</p>
              <CodeBlock
                code={currentExample.code}
                language={currentExample.language}
                filename={currentExample.filename}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
