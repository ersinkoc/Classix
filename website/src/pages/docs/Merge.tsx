import { Link } from 'react-router-dom'
import { CodeBlock } from '../../components/CodeBlock'
import { DocPage, Section, H3, P, C, List, Note } from '../../components/Prose'

export function Merge() {
  return (
    <DocPage
      title="Tailwind Merge"
      lead={
        <>
          <code className="prose-code">merge</code> and <code className="prose-code">cn</code> join class
          values like <code className="prose-code">cx</code> and remove Tailwind classes that a later class overrides.
        </>
      }
    >
      <Section title="merge and cn">
        <P>
          <C>merge</C> (from <C>@oxog/classix/merge</C>) and <C>cn</C> (from <C>@oxog/classix/tailwind</C>)
          behave identically: both accept any <C>ClassValue</C> inputs, so conditionals, objects and
          arrays work. <C>cn</C> is the conventional name for component code; the merge entry point
          additionally exports <C>createMerge</C>.
        </P>
        <CodeBlock
          code={`import { merge } from '@oxog/classix/merge'
import { cn } from '@oxog/classix/tailwind'

const isActive = true

merge('bg-red-500', 'bg-blue-500') // => 'bg-blue-500'
cn('p-4', isActive && 'p-6', { 'font-bold': isActive }) // => 'p-6 font-bold'`}
          language="typescript"
        />
      </Section>

      <Section title="How Conflicts Are Resolved">
        <P>
          Each class is classified into a group (for example <C>padding</C>, <C>bgColor</C>,{' '}
          <C>display</C>) by its exact name or its longest known prefix. Then, scanning from the end:
        </P>
        <List>
          <li>Only the last class of each group is kept (per modifier combination).</li>
          <li>
            A shorthand removes <em>earlier</em> longhands (<C>p-8</C> removes a preceding <C>px-4</C>),
            but a later longhand refines a shorthand and both stay.
          </li>
          <li>Utilities that only share a prefix stay apart: colors, widths and styles of borders, rings, shadows and text.</li>
          <li>Classes that are not Tailwind utilities are kept in their original order; duplicates keep the last occurrence.</li>
        </List>
        <CodeBlock
          code={`import { cn } from '@oxog/classix/tailwind'

cn('px-4 py-2', 'p-8') // => 'p-8'
cn('p-4', 'px-2') // => 'p-4 px-2'
cn('px-4 py-2') // => 'px-4 py-2'
cn('flex', 'grid') // => 'grid'
cn('w-full', 'w-1/2') // => 'w-1/2'
cn('text-sm text-red-500', 'text-lg') // => 'text-red-500 text-lg'
cn('border border-red-500 bg-cover') // => 'border border-red-500 bg-cover'
cn('shadow-lg shadow-red-500') // => 'shadow-lg shadow-red-500'
cn('btn a b a') // => 'btn b a'`}
          language="typescript"
        />
      </Section>

      <Section title="Modifiers, Important and Arbitrary Values">
        <P>
          Classes only conflict when they have the same modifiers. Modifier order does not matter,
          except around arbitrary variants such as <C>[&&gt;*]</C>, whose position changes the selector.
        </P>
        <CodeBlock
          code={`import { cn } from '@oxog/classix/tailwind'

cn('hover:bg-red-500', 'bg-blue-500') // => 'hover:bg-red-500 bg-blue-500'
cn('md:hover:p-2', 'hover:md:p-4') // => 'hover:md:p-4'
cn('!p-4', '!p-2') // => '!p-2'
cn('p-4', '!p-2') // => 'p-4 !p-2'
cn('m-4', '-m-2') // => '-m-2'
cn('p-[13px]', 'p-4') // => 'p-4'
cn('text-red-500', 'text-[#123456]') // => 'text-[#123456]'
cn('[color:red]', '[color:blue]') // => '[color:blue]'`}
          language="typescript"
        />
        <P>
          Important classes (<C>!p-4</C> or <C>p-4!</C>) only conflict with other important classes.
          Negative values share the group of their positive counterpart.
        </P>
      </Section>

      <Section title="createMerge">
        <P>
          <C>createMerge(config?)</C> returns a merge function with the same signature as <C>merge</C>.
          Use it when your Tailwind setup differs from the defaults.
        </P>

        <H3>Prefix and separator</H3>
        <P>
          These mirror Tailwind v3's <C>prefix</C> and <C>separator</C> options. With a prefix, classes
          without it are treated as non-Tailwind classes and left untouched.
        </P>
        <CodeBlock
          code={`import { createMerge } from '@oxog/classix/merge'

const twMerge = createMerge({ prefix: 'tw-' })
twMerge('tw-p-4', 'tw-p-8') // => 'tw-p-8'
twMerge('p-4 tw-p-2', 'tw-p-6') // => 'p-4 tw-p-6'

const underscoreMerge = createMerge({ separator: '_' })
underscoreMerge('hover_p-2', 'hover_p-4') // => 'hover_p-4'`}
          language="typescript"
        />

        <H3>Custom class groups</H3>
        <P>
          <C>extend.classGroups</C> registers extra groups. Entries ending in <C>-</C> are prefixes,
          other entries match a class name exactly. <C>extend.conflictingClassGroups</C> declares
          which groups a group overrides when it comes later (here <C>elevation-*</C> removes an
          earlier <C>shadow-*</C>, but not the other way around).
        </P>
        <CodeBlock
          code={`import { createMerge } from '@oxog/classix/merge'

const customMerge = createMerge({
  extend: {
    classGroups: { elevation: ['elevation-'] },
    conflictingClassGroups: { elevation: ['shadow'] },
  },
})

customMerge('elevation-1', 'elevation-3') // => 'elevation-3'
customMerge('shadow-lg', 'elevation-2') // => 'elevation-2'
customMerge('elevation-2', 'shadow-lg') // => 'elevation-2 shadow-lg'
customMerge('p-2', 'p-4') // => 'p-4'`}
          language="typescript"
        />
        <P>
          Built-in groups have ids such as <C>shadow</C>, <C>padding</C>, <C>bgColor</C> and{' '}
          <C>textColor</C>. When an extension group and a built-in group match a class equally
          well, the extension wins.
        </P>
      </Section>

      <Section title="Scope and Limitations">
        <P>
          The built-in table covers the common Tailwind utility groups: layout, inset and z-index,
          flexbox and grid, spacing, sizing, typography, backgrounds, borders and radii, rings,
          outlines, shadows, opacity, filters (blur), transforms, transitions and interactivity.
        </P>
        <List>
          <li>
            It does not read your Tailwind config. Custom utilities are treated as non-Tailwind
            classes (kept and de-duplicated) until you register them with <C>createMerge({'{'} extend {'}'})</C>.
          </li>
          <li>It is smaller and less exhaustive than <C>tailwind-merge</C>.</li>
          <li>
            Tailwind v3 color-opacity utilities are currently classified as colors, so{' '}
            <C>cn('bg-blue-500 bg-opacity-50')</C> returns <C>'bg-opacity-50'</C>. Prefer the slash
            syntax (<C>bg-blue-500/50</C>).
          </li>
        </List>
        <Note>
          <C>cx</C> never merges; <C>variants</C> and <C>slots</C> are built on <C>cx</C>, so wrap their
          output in <C>cn</C> when callers may pass conflicting classes. See{' '}
          <Link to="/docs/variants" className="text-sky-600 dark:text-sky-400 underline">Variants</Link>.
        </Note>
      </Section>
    </DocPage>
  )
}
