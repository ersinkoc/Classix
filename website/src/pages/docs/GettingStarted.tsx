import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CodeBlock } from '../../components/CodeBlock'
import { DocPage, Section, H3, P, C, Table, Note } from '../../components/Prose'

export function GettingStarted() {
  return (
    <DocPage title="Getting Started" lead="Install classix and learn the three building blocks: cx, cn and variants.">
      <Section title="Installation">
        <CodeBlock code="npm install @oxog/classix" language="bash" showLineNumbers={false} />
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
          Or with pnpm: <C>pnpm add @oxog/classix</C>
        </p>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Or with yarn: <C>yarn add @oxog/classix</C>
        </p>
        <P>
          The package has no runtime dependencies and ships ESM and CommonJS builds with type
          declarations. It requires Node.js 18 or newer; full type inference needs TypeScript 5.0+.
        </P>
      </Section>

      <Section title="Entry Points">
        <P>
          Every feature lives in its own subpath, so bundlers only include what you import. All
          subpaths share one implementation: <C>cx</C> from <C>@oxog/classix</C> is the same function
          as <C>cx</C> from <C>@oxog/classix/full</C>.
        </P>
        <Table
          head={['Import', 'Exports']}
          rows={[
            ['@oxog/classix', <><C>cx</C>, type <C>ClassValue</C></>],
            ['@oxog/classix/merge', <><C>merge</C>, <C>createMerge</C>, types <C>ClassValue</C>, <C>MergeConfig</C></>],
            ['@oxog/classix/tailwind', <><C>cn</C>, type <C>ClassValue</C></>],
            ['@oxog/classix/variants', <><C>variants</C>, <C>slots</C> and their types</>],
            ['@oxog/classix/full', 'everything above'],
          ]}
        />
      </Section>

      <Section title="Conditional Classes with cx">
        <P>
          <C>cx</C> joins its arguments into one class string. Strings, numbers and bigints are
          added as-is, arrays are flattened, and objects contribute each own key whose value is
          truthy. Falsy values (<C>false</C>, <C>null</C>, <C>undefined</C>, <C>0</C>, <C>''</C>) are
          skipped.
        </P>
        <CodeBlock
          code={`import { cx } from '@oxog/classix'

cx('foo', 'bar') // => 'foo bar'
cx('foo', true && 'bar', false && 'baz') // => 'foo bar'
cx({ foo: true, bar: false, baz: 1 }) // => 'foo baz'
cx(['foo', ['bar', ['baz']]]) // => 'foo bar baz'
cx('a', { b: true }, ['c', 'd'], null) // => 'a b c d'
cx('a', 0, '', undefined, 1) // => 'a 1'`}
          language="typescript"
          filename="cx.ts"
        />
        <Note>
          <C>cx</C> does not de-duplicate or resolve conflicts: <C>cx('p-4', 'p-8')</C> returns{' '}
          <C>'p-4 p-8'</C>. Use <C>cn</C> for Tailwind classes.
        </Note>
      </Section>

      <Section title="Tailwind Classes with cn">
        <P>
          <C>cn</C> accepts the same inputs as <C>cx</C> and then resolves Tailwind conflicts: within
          a class group (padding, background color, display, ...) the last class wins, and a
          shorthand removes earlier longhands.
        </P>
        <CodeBlock
          code={`import { cn } from '@oxog/classix/tailwind'

cn('p-4 text-red-500', 'p-8') // => 'text-red-500 p-8'
cn('px-4 py-2', 'p-8') // => 'p-8'
cn('p-4', 'px-2') // => 'p-4 px-2'
cn('border border-red-500 bg-cover') // => 'border border-red-500 bg-cover'
cn('hover:bg-red-500', 'bg-blue-500') // => 'hover:bg-red-500 bg-blue-500'`}
          language="typescript"
          filename="cn.ts"
        />
        <P>
          A typical use is letting callers override a component's default classes:
        </P>
        <CodeBlock
          code={`import type { ReactNode } from 'react'
import { cn } from '@oxog/classix/tailwind'

interface ButtonProps {
  className?: string
  children?: ReactNode
}

export function Button({ className, children }: ButtonProps) {
  return <button className={cn('rounded bg-blue-500 px-4 py-2 font-medium', className)}>{children}</button>
}

// <Button className="bg-red-500 px-6" /> renders class="rounded py-2 font-medium bg-red-500 px-6"`}
          language="tsx"
          filename="Button.tsx"
        />
      </Section>

      <Section title="Variants">
        <P>
          <C>variants</C> builds a class function from a config of named options. Unknown variant
          values are type errors.
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

const badge = variants({
  base: 'inline-flex rounded-full px-2 text-xs',
  variants: {
    tone: {
      neutral: 'bg-gray-100 text-gray-700',
      success: 'bg-green-100 text-green-700',
    },
  },
  defaults: { tone: 'neutral' },
})

badge() // => 'inline-flex rounded-full px-2 text-xs bg-gray-100 text-gray-700'
badge({ tone: 'success' }) // => 'inline-flex rounded-full px-2 text-xs bg-green-100 text-green-700'`}
          language="typescript"
          filename="badge.ts"
        />
        <H3>CommonJS</H3>
        <P>The same entry points work with <C>require</C>:</P>
        <CodeBlock
          code={`const { cn } = require('@oxog/classix/tailwind')

console.log(cn('p-2', 'p-4')) // prints: p-4`}
          language="javascript"
          filename="index.cjs"
        />
      </Section>

      <Section title="Next Steps">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { to: '/docs/merge', title: 'Tailwind Merge', text: 'Conflict rules, modifiers and createMerge.' },
            { to: '/docs/variants', title: 'Variants', text: 'Compounds, booleans and responsive values.' },
            { to: '/docs/api', title: 'API Reference', text: 'Every export and type.' },
          ].map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-sky-500/50 transition-colors"
            >
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-1">
                {card.title}
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">{card.text}</div>
            </Link>
          ))}
        </div>
      </Section>
    </DocPage>
  )
}
