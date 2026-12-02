import { describe, it, expect } from 'vitest';
import { cx } from '../../src/index';
import { merge, createMerge, type MergeConfig } from '../../src/merge/index';
import { cn } from '../../src/tailwind/index';
import { variants, slots, type VariantProps, type SlotProps } from '../../src/variants/index';

/** Runs `fn` with an enumerable key added to `Object.prototype`, then removes it. */
function withPollutedPrototype<T>(key: string, value: unknown, fn: () => T): T {
  const proto = Object.prototype as Record<string, unknown>;
  proto[key] = value;
  try {
    return fn();
  } finally {
    delete proto[key];
  }
}

describe('regressions: merge keeps independent Tailwind groups', () => {
  it.each([
    ['px-4 py-2'],
    ['mt-2 mb-4'],
    ['pt-2 pb-4 pl-1 pr-3'],
    ['p-4 px-2'],
    ['m-4 mt-2'],
    ['gap-x-2 gap-y-4'],
    ['bg-red-500 bg-cover bg-center bg-no-repeat bg-fixed'],
    ['bg-[url(/a.png)] bg-red-500'],
    ['border border-red-500'],
    ['border-2 border-solid border-red-500'],
    ['border-t-2 border-b-4'],
    ['border-2 border-t-4'],
    ['border-t border-t-red-500'],
    ['ring-2 ring-offset-2 ring-blue-500 ring-offset-white'],
    ['translate-x-2 translate-y-4'],
    ['scale-x-50 scale-y-75'],
    ['col-span-2 col-start-1 col-end-3'],
    ['text-red-500 text-ellipsis text-wrap text-sm text-center'],
    ['shadow-lg shadow-red-500/50'],
    ['rounded-t-lg rounded-b-sm'],
    ['flex flex-row flex-wrap flex-1'],
    ['overflow-hidden overflow-x-auto'],
    ['font-bold font-sans'],
    ['p p-4'],
    ['p-2 [&:hover]:p-4'],
    ['p-4 !p-2'],
  ])('%s is left unchanged', (input) => {
    expect(merge(input)).toBe(input);
    expect(cn(input)).toBe(input);
  });

  it.each([
    ['px-2 p-4', 'p-4'],
    ['pl-2 pr-2 px-4', 'px-4'],
    ['gap-x-2 gap-4', 'gap-4'],
    ['bg-red-500 bg-blue-500', 'bg-blue-500'],
    ['border-t-2 border-x-1 border-2', 'border-2'],
    ['border-t-red-500 border-blue-500', 'border-blue-500'],
    ['ring-2 ring-4', 'ring-4'],
    ['ring-red-500 ring-blue-500', 'ring-blue-500'],
    ['scale-x-50 scale-100', 'scale-100'],
    ['rounded-tl-lg rounded-tr-lg rounded-t-none', 'rounded-t-none'],
    ['rounded-t-lg rounded-md', 'rounded-md'],
    ['w-4 h-4 size-8', 'size-8'],
    ['overflow-x-auto overflow-hidden', 'overflow-hidden'],
    ['inset-x-0 top-0 inset-0', 'inset-0'],
    ['text-sm text-red-500 text-lg', 'text-red-500 text-lg'],
    ['text-sm text-[14px]', 'text-[14px]'],
    ['shadow-sm shadow-[0_0_4px_red]', 'shadow-[0_0_4px_red]'],
    ['m-4 -m-2', '-m-2'],
    ['-mt-2 mt-4', 'mt-4'],
    ['!p-4 !p-2', '!p-2'],
    ['md:hover:p-2 hover:md:p-4', 'hover:md:p-4'],
    ['[&:hover]:p-2 [&:hover]:p-4', '[&:hover]:p-4'],
    ['[color:red] [color:blue]', '[color:blue]'],
  ])('%s -> %s', (input, expected) => {
    expect(merge(input)).toBe(expected);
  });

  it('keeps the original order and drops repeated non-Tailwind classes', () => {
    expect(merge('a b a')).toBe('b a');
    expect(merge('foo p-2 bar p-4')).toBe('foo bar p-4');
  });
});

describe('regressions: createMerge config', () => {
  it('applies extend.classGroups', () => {
    const custom = createMerge({ extend: { classGroups: { elevation: ['elevation-'] } } });
    expect(custom('elevation-1 elevation-3')).toBe('elevation-3');
    expect(merge('elevation-1 elevation-3')).toBe('elevation-1 elevation-3');
  });

  it('applies extend.conflictingClassGroups', () => {
    const config: MergeConfig = {
      extend: {
        classGroups: { inner: ['inner-'], outer: ['outer-'] },
        conflictingClassGroups: { outer: ['inner'] },
      },
    };
    const custom = createMerge(config);
    expect(custom('inner-2 outer-4')).toBe('outer-4');
    expect(custom('outer-4 inner-2')).toBe('outer-4 inner-2');
  });

  it('lets extension groups take precedence over built-in prefixes', () => {
    const custom = createMerge({ extend: { classGroups: { textShadow: ['text-shadow-'] } } });
    expect(custom('text-red-500 text-shadow-sm')).toBe('text-red-500 text-shadow-sm');
  });

  it('does not treat unprefixed classes as Tailwind utilities when a prefix is set', () => {
    const tw = createMerge({ prefix: 'tw-' });
    expect(tw('p-4 tw-p-2')).toBe('p-4 tw-p-2');
    expect(tw('hover:tw-p-2 hover:tw-p-4')).toBe('hover:tw-p-4');
    expect(tw('-tw-m-2 tw-m-4')).toBe('tw-m-4');
  });

  it('supports multi-character separators', () => {
    expect(createMerge({ separator: '__' })('hover__p-2 hover__p-4')).toBe('hover__p-4');
  });
});

describe('regressions: prototype pollution', () => {
  it('cx ignores inherited enumerable keys', () => {
    withPollutedPrototype('polluted', true, () => {
      expect(cx({ a: true })).toBe('a');
      expect(cx(Object.create({ inherited: true }) as Record<string, unknown>)).toBe('');
      expect(merge({ a: true })).toBe('a');
    });
  });

  it('variants and slots only resolve own variant keys', () => {
    const button = variants({ variants: { size: { sm: 'size-sm' } } });
    const card = slots({
      slots: { root: 'root' },
      variants: { size: { sm: { root: 'root-sm' } } },
    });
    withPollutedPrototype('evil', 'evil-class', () => {
      // @ts-expect-error -- simulating an untyped value coming from user input
      expect(button({ size: 'evil' })).toBe('');
      // @ts-expect-error -- simulating an untyped value coming from user input
      expect(card({ size: 'evil' }).root()).toBe('root');
      expect(button({ size: 'constructor' as 'sm' })).toBe('');
    });
  });
});

describe('regressions: variants class/className', () => {
  it('appends both class and className', () => {
    const box = variants({ base: 'box', variants: { tone: { a: 'tone-a' } } });
    expect(box({ tone: 'a', class: 'x', className: 'y' })).toBe('box tone-a x y');
  });

  it('appends both class and className of a matching compound', () => {
    const box = variants({
      variants: { tone: { a: 'tone-a' } },
      compounds: [{ tone: 'a', class: 'p', className: 'q' }],
    });
    expect(box({ tone: 'a' })).toBe('tone-a p q');
  });
});

describe('regressions: variant typing', () => {
  const button = variants({
    base: 'btn',
    variants: {
      intent: { primary: 'bg-blue-500', danger: 'bg-red-500' },
      disabled: { true: 'opacity-50', false: '' },
    },
    defaults: { intent: 'primary' },
  });

  it('accepts variant props (README example compiles)', () => {
    expect(button({ intent: 'danger', disabled: true })).toBe('btn bg-red-500 opacity-50');
    const props: VariantProps<typeof button> = { intent: 'danger', className: 'x' };
    expect(button(props)).toBe('btn bg-red-500 x');
    // @ts-expect-error -- unknown variant value
    button({ intent: 'nope' });
    // @ts-expect-error -- responsive values need `responsive: true`
    button({ intent: { base: 'primary' } });
  });

  it('types responsive variant props when responsive is enabled', () => {
    const size = variants({ variants: { size: { sm: 'h-8', lg: 'h-12' } }, responsive: true });
    expect(size({ size: { base: 'sm', md: 'lg' } })).toBe('h-8 md:h-12');
  });

  it('types slot variant props', () => {
    const card = slots({
      slots: { root: 'card', title: 'title' },
      variants: { variant: { elevated: { root: 'shadow-lg' }, flat: {} } },
    });
    const props: SlotProps<typeof card> = { variant: 'elevated' };
    expect(card(props).root()).toBe('card shadow-lg');
    // @ts-expect-error -- unknown slot variant value
    card({ variant: 'nope' });
  });
});

describe('merge: class group coverage', () => {
  it.each([
    ['bg-[length:200px] bg-[size:50%]', 'bg-[size:50%]'],
    ['bg-[position:center] bg-top', 'bg-top'],
    ['bg-[url(/a.png)] bg-gradient-to-r', 'bg-gradient-to-r'],
    ['flex-[2_2_0%] flex-1', 'flex-1'],
    ['flex-2 flex-none', 'flex-none'],
    ['font-[600] font-bold', 'font-bold'],
    ['ring-offset-2 ring-offset-[3px]', 'ring-offset-[3px]'],
    ['outline-2 outline-[3px] outline-red-500', 'outline-[3px] outline-red-500'],
    ['border-x-2 border-[length:3px]', 'border-[length:3px]'],
    ['p-4! p-2!', 'p-2!'],
    ['p-4! p-2', 'p-4! p-2'],
  ])('%s -> %s', (input, expected) => {
    expect(merge(input)).toBe(expected);
  });
});

describe('variants: ignored values', () => {
  it('skips null values and props that are not variants', () => {
    const box = variants({
      base: 'box',
      variants: { tone: { a: 'tone-a' } },
      defaults: { tone: 'a' },
    });
    expect(box({ tone: null })).toBe('box');
    expect(box({ other: 'x' } as never)).toBe('box tone-a');
    const card = slots({ slots: { root: 'card' }, variants: { tone: { a: { root: 'tone-a' } } } });
    expect(card({ tone: null }).root()).toBe('card');
  });
});

describe('1.1.1 regressions', () => {
  it('variants(): explicit undefined falls back to the default, null opts out', () => {
    const b = variants({
      variants: { intent: { a: 'A', b: 'B' }, size: { sm: 'S' } },
      defaults: { intent: 'a', size: 'sm' },
      compounds: [{ intent: 'a', size: 'sm', class: 'AS' }],
    });
    expect(b({ intent: undefined, size: undefined })).toBe('A S AS');
    expect(b({ intent: null })).toBe('S');
    expect(b({ intent: 'b' })).toBe('B S');
  });

  it('slots(): explicit undefined falls back to the default', () => {
    const card = slots({
      slots: { root: 'r', title: 't' },
      variants: { tone: { dark: { root: 'bg-black', title: 'text-white' } } },
      defaults: { tone: 'dark' },
    });
    const s = card({ tone: undefined });
    expect(s.root()).toBe('r bg-black');
    expect(s.title()).toBe('t text-white');
  });

  it('merge(): Tailwind v3 color-opacity utilities do not replace colors', () => {
    expect(cn('bg-blue-500 bg-opacity-50')).toBe('bg-blue-500 bg-opacity-50');
    expect(cn('text-red-500 text-opacity-50')).toBe('text-red-500 text-opacity-50');
    expect(cn('border-red-500 border-opacity-25')).toBe('border-red-500 border-opacity-25');
    expect(cn('ring-blue-500 ring-opacity-50')).toBe('ring-blue-500 ring-opacity-50');
    expect(cn('bg-opacity-50 bg-opacity-75')).toBe('bg-opacity-75');
    expect(cn('bg-red-500 bg-blue-500')).toBe('bg-blue-500');
  });
});

describe('1.2.1 regressions', () => {
  const button = variants({
    variants: { disabled: { true: 'opacity-50', false: '' }, size: { sm: 'p-1', lg: 'p-4' } },
    compounds: [
      { disabled: 'true', size: 'lg', class: 'cursor-not-allowed' },
      { disabled: [false], size: 'sm', class: 'hover:bg-gray-100' },
    ],
  });

  it('compounds match boolean variants given as true or "true" (was: only the same form)', () => {
    expect(button({ disabled: true, size: 'lg' })).toBe('opacity-50 p-4 cursor-not-allowed');
    expect(button({ disabled: 'true', size: 'lg' })).toBe('opacity-50 p-4 cursor-not-allowed');
    expect(button({ disabled: 'false', size: 'sm' })).toBe('p-1 hover:bg-gray-100');
    expect(button({ disabled: false, size: 'sm' })).toBe('p-1 hover:bg-gray-100');
    expect(button({ size: 'sm' })).toBe('p-1');
  });

  it('a "__proto__" key in JSON props does not select variants for compounds (was: inherited value matched)', () => {
    const intent = variants({
      variants: { intent: { primary: 'bg-blue-500', danger: 'bg-red-500' } },
      compounds: [{ intent: 'danger', class: 'ring-red-500' }],
    });
    const props = JSON.parse('{"__proto__": {"intent": "danger"}}') as Parameters<typeof intent>[0];
    expect(intent(props)).toBe('');
    const card = slots({
      slots: { root: 'card' },
      variants: { intent: { danger: { root: 'red' } } },
    });
    expect(
      card(JSON.parse('{"__proto__": {"intent": "danger"}}') as Parameters<typeof card>[0]).root()
    ).toBe('card');
  });
});
