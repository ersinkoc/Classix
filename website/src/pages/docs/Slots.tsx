import { CodeBlock } from '../../components/CodeBlock'
import { DocPage, Section, P, C, Table } from '../../components/Prose'

export function Slots() {
  return (
    <DocPage
      title="Slots"
      lead={
        <>
          <code className="prose-code">slots()</code> styles components made of several elements. One call
          returns a class function per slot.
        </>
      }
    >
      <Section title="Defining Slots">
        <CodeBlock
          code={`import { slots } from '@oxog/classix/variants'

const card = slots({
  slots: {
    root: 'rounded-xl border bg-white',
    header: 'border-b px-6 py-4',
    title: 'text-lg font-semibold',
    body: 'px-6 py-4',
  },
  variants: {
    variant: {
      elevated: { root: 'shadow-lg border-0' },
      bordered: { root: 'border-2' },
    },
    size: {
      sm: { title: 'text-base', body: 'text-sm' },
      lg: { title: 'text-xl' },
    },
  },
  defaults: { variant: 'bordered' },
})

const { root, header, title, body } = card({ size: 'sm' })

root() // => 'rounded-xl border bg-white border-2'
header() // => 'border-b px-6 py-4'
title() // => 'text-lg font-semibold text-base'
body('text-gray-600') // => 'px-6 py-4 text-sm text-gray-600'`}
          language="typescript"
          filename="card.ts"
        />
        <Table
          head={['Option', 'Type', 'Description']}
          rows={[
            ['slots', 'Record<string, string | string[]>', 'Slot name → base classes. Required.'],
            ['variants', 'Record<string, Record<string, Partial<Record<slot, string | string[]>>>>', 'Variant name → value → classes per slot.'],
            ['defaults', 'object', 'Values used when a prop is omitted.'],
          ]}
        />
        <P>
          Each slot function takes an optional extra class string that is appended last. Slots do
          not support compound variants.
        </P>
      </Section>

      <Section title="In a React Component">
        <CodeBlock
          code={`import { slots, type SlotProps } from '@oxog/classix/variants'

const card = slots({
  slots: {
    root: 'rounded-xl border bg-white',
    title: 'text-lg font-semibold',
    body: 'px-6 py-4',
  },
  variants: {
    variant: {
      elevated: { root: 'shadow-lg border-0' },
      bordered: { root: 'border-2' },
    },
  },
  defaults: { variant: 'bordered' },
})

type CardProps = SlotProps<typeof card> & { title: string; text: string }

export function Card({ title, text, ...variantProps }: CardProps) {
  const s = card(variantProps)
  return (
    <div className={s.root()}>
      <h3 className={s.title()}>{title}</h3>
      <p className={s.body('text-gray-600')}>{text}</p>
    </div>
  )
}`}
          language="tsx"
          filename="Card.tsx"
        />
      </Section>

      <Section title="Responsive Values and Booleans">
        <P>
          Slot variants always accept breakpoint objects (no <C>responsive</C> flag needed), and{' '}
          <C>true</C> / <C>false</C> keys accept booleans, just like <C>variants()</C>.
        </P>
        <CodeBlock
          code={`import { slots } from '@oxog/classix/variants'

const nav = slots({
  slots: { root: 'flex', item: 'px-2' },
  variants: {
    direction: {
      row: { root: 'flex-row' },
      column: { root: 'flex-col' },
    },
    compact: { true: { item: 'py-1' }, false: { item: 'py-3' } },
  },
})

const s = nav({ direction: { base: 'column', md: 'row' }, compact: true })

s.root() // => 'flex flex-col md:flex-row'
s.item() // => 'px-2 py-1'`}
          language="typescript"
        />
      </Section>
    </DocPage>
  )
}
