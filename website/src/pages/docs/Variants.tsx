import { CodeBlock } from '../../components/CodeBlock'
import { DocPage, Section, H3, P, C, List, Table, Note } from '../../components/Prose'

export function Variants() {
  return (
    <DocPage
      title="Variants"
      lead={
        <>
          <code className="prose-code">variants()</code> turns a description of a component's styles into a
          typed function that returns a class string.
        </>
      }
    >
      <Section title="Defining Variants">
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

export const button = variants({
  base: 'inline-flex items-center justify-center rounded-md font-medium',
  variants: {
    intent: {
      primary: 'bg-blue-500 text-white hover:bg-blue-600',
      secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
      danger: 'bg-red-500 text-white hover:bg-red-600',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
      lg: ['h-12', 'px-6', 'text-lg'],
    },
  },
  compounds: [{ intent: 'primary', size: 'lg', class: 'shadow-lg' }],
  defaults: { intent: 'primary', size: 'md' },
})

button()
// => 'inline-flex items-center justify-center rounded-md font-medium bg-blue-500 text-white hover:bg-blue-600 h-10 px-4'

button({ intent: 'danger', size: 'sm' })
// => 'inline-flex items-center justify-center rounded-md font-medium bg-red-500 text-white hover:bg-red-600 h-8 px-3 text-sm'

button({ size: 'lg', class: 'w-full' })
// => 'inline-flex items-center justify-center rounded-md font-medium bg-blue-500 text-white hover:bg-blue-600 h-12 px-6 text-lg shadow-lg w-full'`}
          language="typescript"
          filename="button.ts"
        />
        <Table
          head={['Option', 'Type', 'Description']}
          rows={[
            ['base', 'string | string[]', 'Classes always applied first.'],
            ['variants', 'Record<string, Record<string, string | string[]>>', 'Variant name → value → classes. Required.'],
            ['compounds', 'CompoundVariant[]', 'Extra classes when several variant values match.'],
            ['defaults', 'DefaultVariants', 'Values used when a prop is omitted.'],
            ['responsive', 'boolean', <>Accept <C>{'{ base, sm, md, ... }'}</C> objects as values.</>],
          ]}
        />
        <P>
          Classes are emitted in this order: <C>base</C>, the selected variants, matching compounds,
          then <C>class</C> and <C>className</C> from the props (both are appended when both are
          given). Variants listed in <C>defaults</C> come before the others.
        </P>
      </Section>

      <Section title="Typed Props">
        <P>
          The props type is inferred from the config, so passing a value you did not declare is a
          compile-time error. <C>VariantProps</C> extracts that type for your component props.
        </P>
        <CodeBlock
          code={`import { variants, type VariantProps } from '@oxog/classix/variants'

const alert = variants({
  variants: {
    tone: { info: 'bg-blue-50', warning: 'bg-amber-50' },
  },
})

type AlertProps = VariantProps<typeof alert>
// { tone?: 'info' | 'warning' | null; class?: string; className?: string }

const props: AlertProps = { tone: 'warning' }
alert(props) // => 'bg-amber-50'

// @ts-expect-error - 'error' is not a declared tone
alert({ tone: 'error' })`}
          language="typescript"
        />
      </Section>

      <Section title="Boolean Variants">
        <P>
          A variant with <C>true</C> / <C>false</C> keys also accepts real booleans.
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

const input = variants({
  base: 'rounded border px-3 py-2',
  variants: {
    invalid: { true: 'border-red-500', false: 'border-gray-300' },
    disabled: { true: 'opacity-50 cursor-not-allowed' },
  },
  defaults: { invalid: false },
})

input() // => 'rounded border px-3 py-2 border-gray-300'
input({ invalid: true, disabled: true }) // => 'rounded border px-3 py-2 border-red-500 opacity-50 cursor-not-allowed'`}
          language="typescript"
        />
      </Section>

      <Section title="Compound Variants">
        <P>
          A compound applies its <C>class</C> / <C>className</C> when every listed variant matches
          the effective props (defaults included). An array matches any of its values.
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

const chip = variants({
  variants: {
    color: { gray: 'bg-gray-100', red: 'bg-red-100', green: 'bg-green-100' },
    size: { sm: 'text-xs', md: 'text-sm' },
  },
  compounds: [
    { color: ['red', 'green'], size: 'sm', class: 'font-semibold' },
    { color: 'gray', className: 'text-gray-600' },
  ],
  defaults: { color: 'gray', size: 'md' },
})

chip() // => 'bg-gray-100 text-sm text-gray-600'
chip({ color: 'red', size: 'sm' }) // => 'bg-red-100 text-xs font-semibold'`}
          language="typescript"
        />
      </Section>

      <Section title="Defaults, null and undefined">
        <P>
          Defaults apply when a key is <em>omitted</em>. <C>null</C> overrides the default and applies
          no classes for that variant. An explicit <C>undefined</C> currently does the same as{' '}
          <C>null</C> (it does not fall back to the default), which differs from cva.
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

const text = variants({
  variants: { size: { sm: 'text-sm', lg: 'text-lg' } },
  defaults: { size: 'sm' },
})

text() // => 'text-sm'
text({}) // => 'text-sm'
text({ size: null }) // => ''
text({ size: undefined }) // => ''`}
          language="typescript"
        />
        <Note>
          When forwarding component props that may be <C>undefined</C>, give them a default in the
          destructuring pattern (<C>{"{ size = 'sm' }"}</C>) or leave the key out, so the default
          still applies.
        </Note>
      </Section>

      <Section title="Responsive Variants">
        <P>
          With <C>responsive: true</C>, a variant value can be an object keyed by breakpoint. The{' '}
          <C>base</C> value is applied without a prefix; every class of a breakpoint value gets the
          breakpoint prefix. Supported keys: <C>base</C>, <C>sm</C>, <C>md</C>, <C>lg</C>, <C>xl</C>,{' '}
          <C>2xl</C>, <C>xxl</C>.
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'

const box = variants({
  base: 'inline-flex',
  variants: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
      lg: 'h-12 px-6',
    },
  },
  responsive: true,
})

box({ size: 'md' }) // => 'inline-flex h-10 px-4'
box({ size: { base: 'sm', md: 'md', lg: 'lg' } }) // => 'inline-flex h-8 px-3 text-sm md:h-10 md:px-4 lg:h-12 lg:px-6'`}
          language="typescript"
        />
        <Note>
          The prefixes are plain class names, so Tailwind must see them in your source to generate
          them. Breakpoint classes such as <C>md:h-10</C> are built at runtime; add them to your
          safelist (or write them out somewhere Tailwind scans) when you rely on responsive variants.
        </Note>
      </Section>

      <Section id="merging" title="Combining with cn">
        <P>
          <C>variants</C> joins classes with <C>cx</C>; it does not resolve Tailwind conflicts. When
          callers can pass overrides, wrap the result in <C>cn</C>:
        </P>
        <CodeBlock
          code={`import { variants } from '@oxog/classix/variants'
import { cn } from '@oxog/classix/tailwind'

const card = variants({
  base: 'rounded-lg p-4',
  variants: { tone: { plain: 'bg-white', muted: 'bg-gray-50' } },
  defaults: { tone: 'plain' },
})

card({ class: 'p-8' }) // => 'rounded-lg p-4 bg-white p-8'
cn(card({ class: 'p-8' })) // => 'rounded-lg bg-white p-8'`}
          language="typescript"
        />
      </Section>

      <H3>Related</H3>
      <List>
        <li>Multi-part components: see <C>slots()</C> on the Slots page.</li>
        <li>All variant types are listed in the API Reference.</li>
      </List>
    </DocPage>
  )
}
