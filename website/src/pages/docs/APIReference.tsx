import { CodeBlock } from '../../components/CodeBlock'
import { DocPage, Section, Signature, P, C, Table } from '../../components/Prose'

export function APIReference() {
  return (
    <DocPage title="API Reference" lead="Every export of @oxog/classix 1.2.0, grouped by entry point.">
      {/* Core */}
      <Section title="@oxog/classix">
        <Signature>cx(...inputs: ClassValue[]): string</Signature>
        <P>
          Joins class values. Strings, numbers and bigints are added as-is, arrays are flattened
          recursively, and for objects every own enumerable key with a truthy value is added
          (inherited keys are ignored). Falsy inputs are skipped. Does not de-duplicate.
        </P>
        <CodeBlock
          code={`import { cx, type ClassValue } from '@oxog/classix'

const extra: ClassValue = ['shadow', { rounded: true }]
cx('card', extra) // => 'card shadow rounded'`}
          language="typescript"
        />
        <Signature>type ClassValue</Signature>
        <CodeBlock
          code={`type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [key: string]: unknown }`}
          language="typescript"
          showLineNumbers={false}
        />
      </Section>

      {/* Merge */}
      <Section title="@oxog/classix/merge">
        <Signature>merge(...inputs: ClassValue[]): string</Signature>
        <P>
          Joins inputs like <C>cx</C>, then removes Tailwind classes overridden by a later class of
          the same group and modifiers. A later shorthand removes earlier longhands. Non-Tailwind
          classes keep their order; duplicates keep the last occurrence.
        </P>
        <Signature>createMerge(config?: MergeConfig): typeof merge</Signature>
        <P>Creates a merge function with a custom prefix, separator and/or extra class groups.</P>
        <Signature>interface MergeConfig</Signature>
        <Table
          head={['Property', 'Type', 'Description']}
          rows={[
            ['prefix', 'string', <>Tailwind v3 <C>prefix</C> (e.g. <C>'tw-'</C>). Classes without it are left untouched.</>],
            ['separator', 'string', <>Tailwind v3 <C>separator</C>. Default <C>':'</C>.</>],
            ['extend.classGroups', 'Record<string, string[]>', <>Extra groups: entries ending in <C>-</C> are prefixes, others exact class names.</>],
            ['extend.conflictingClassGroups', 'Record<string, string[]>', 'Groups that a class of the key group overrides when it comes later.'],
          ]}
        />
        <P>
          Also re-exports the <C>ClassValue</C> type.
        </P>
      </Section>

      {/* Tailwind */}
      <Section title="@oxog/classix/tailwind">
        <Signature>cn(...inputs: ClassValue[]): string</Signature>
        <P>
          Conditional classes with Tailwind conflict resolution. Same behavior as <C>merge</C>.
          Also re-exports the <C>ClassValue</C> type.
        </P>
      </Section>

      {/* Variants */}
      <Section title="@oxog/classix/variants">
        <Signature>variants(config: VariantConfig): (props?: VariantFunctionProps) =&gt; string</Signature>
        <P>
          Creates a variant function. <C>config</C> takes <C>base</C>, <C>variants</C> (required),{' '}
          <C>compounds</C>, <C>defaults</C> and <C>responsive</C>. Props accept each variant's
          declared values (booleans for <C>true</C>/<C>false</C> keys, <C>null</C> to skip a
          variant, breakpoint objects when <C>responsive: true</C>) plus <C>class</C> and{' '}
          <C>className</C>.
        </P>
        <Signature>slots(config: SlotConfig): (props?: SlotSelection) =&gt; {'{ [slot]: (className?: string) => string }'}</Signature>
        <P>
          Creates a slot function. <C>config</C> takes <C>slots</C> (required), <C>variants</C> and{' '}
          <C>defaults</C>. Props always accept breakpoint objects.
        </P>

        <Signature>Types</Signature>
        <Table
          head={['Type', 'Description']}
          rows={[
            ['VariantProps<typeof fn>', <>Props accepted by a <C>variants()</C> or <C>slots()</C> function.</>],
            ['SlotProps<typeof fn>', <>Same as <C>VariantProps</C>, for slot functions.</>],
            ['VariantConfig<V, R>', <>The config object of <C>variants()</C>.</>],
            ['VariantFunctionProps<V, R>', <><C>VariantSelection</C> plus <C>class</C> / <C>className</C>.</>],
            ['VariantSelection<V, R>', 'Variant values accepted for schema V (responsive when R is true).'],
            ['VariantValue<V, K>', 'Values accepted for variant K of schema V.'],
            ['VariantSchema', 'Record<string, Record<string, string | string[]>>'],
            ['DefaultVariants<V>', <>Shape of the <C>defaults</C> option.</>],
            ['CompoundVariant<V>', <>One entry of <C>compounds</C>: variant values (or arrays of them) plus <C>class</C> / <C>className</C>.</>],
            ['SlotConfig<S, SV>', <>The config object of <C>slots()</C>.</>],
            ['SlotSchema', 'Record<string, string | string[]>'],
            ['SlotVariantSchema<S>', 'Variant name → value → classes per slot.'],
            ['SlotSelection<SV>', <>Props accepted by a <C>slots()</C> function.</>],
            ['SlotVariants<S, V>', <>Deprecated; kept for compatibility. Use <C>SlotVariantSchema</C>.</>],
            ['ResponsiveValue<T>', <><C>T</C> or <C>{'{ base?, sm?, md?, lg?, xl?, 2xl?, xxl? }'}</C> of <C>T</C>.</>],
            ['Breakpoint', "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'xxl'"],
          ]}
        />
        <CodeBlock
          code={`import { variants, type VariantProps, type ResponsiveValue } from '@oxog/classix/variants'

const stack = variants({
  base: 'flex',
  variants: { gap: { sm: 'gap-2', lg: 'gap-6' } },
  responsive: true,
})

type StackProps = VariantProps<typeof stack>
const gap: ResponsiveValue<'sm' | 'lg'> = { base: 'sm', lg: 'lg' }
const props: StackProps = { gap }

stack(props) // => 'flex gap-2 lg:gap-6'`}
          language="typescript"
        />
      </Section>

      {/* Full */}
      <Section title="@oxog/classix/full">
        <P>Re-exports everything from the entry points above in one import.</P>
        <CodeBlock
          code={`import { cx, cn, variants, type ClassValue } from '@oxog/classix/full'

const input: ClassValue = ['px-2', { 'font-bold': true }]

cx(input) // => 'px-2 font-bold'
cn(input, 'px-4') // => 'font-bold px-4'

const ring = variants({ variants: { on: { true: 'ring-2' } } })
cn(ring({ on: true }), 'ring-4') // => 'ring-4'`}
          language="typescript"
        />
      </Section>
    </DocPage>
  )
}
