/**
 * Tailwind class groups.
 *
 * Each class belongs to at most one group. Group entries are either:
 * - an exact class name (`'flex'`, `'border'`),
 * - a prefix ending in `-` (`'p-'`), matching any class that starts with it,
 * - a `[prefix, test]` pair, matching when the rest of the class passes `test`.
 *
 * Lookup order: exact names win, then the longest matching prefix; on a tie a
 * validated entry beats a plain prefix (so `border-2` is a width while
 * `border-red-500` is a color).
 */
export type GroupEntry = string | readonly [prefix: string, test: (value: string) => boolean];

const isNumber = (v: string): boolean => /^\d+(\.\d+)?$/.test(v);
const isArbitrary = (v: string): boolean => /^\[.+\]$/.test(v);
const isArbitraryLength = (v: string): boolean =>
  /^\[(length:.+|-?[\d.]+[a-z%]*|(calc|min|max|clamp)\(.+\))\]$/.test(v);
/** Border, ring and outline widths: `border-2`, `ring-[3px]`. */
const isWidth = (v: string): boolean => isNumber(v) || isArbitraryLength(v);
/** Font sizes: `text-sm`, `text-2xl`, `text-sm/6`, `text-[14px]`. */
const isTextSize = (v: string): boolean =>
  /^(xs|sm|base|lg|([2-9])?xl)(\/.+)?$/.test(v) || isArbitraryLength(v);
const isShadowArbitrary = (v: string): boolean => /^\[.*_.*\]$/.test(v);
const isBgImage = (v: string): boolean =>
  /^\[(url\(|image:|(linear|radial|conic)-gradient)/.test(v);
const isBgSize = (v: string): boolean => /^\[(length|size):/.test(v);
const isBgPosition = (v: string): boolean => /^\[position:/.test(v);
const isFlexValue = (v: string): boolean => isNumber(v) || isArbitrary(v);

const SIDES = ['x', 'y', 't', 'r', 'b', 'l', 's', 'e'] as const;
const CORNERS = [
  't',
  'r',
  'b',
  'l',
  's',
  'e',
  'tl',
  'tr',
  'br',
  'bl',
  'ss',
  'se',
  'ee',
  'es',
] as const;

const groups: Record<string, GroupEntry[]> = {
  // Layout
  display: [
    'block',
    'inline-block',
    'inline',
    'flex',
    'inline-flex',
    'grid',
    'inline-grid',
    'table',
    'inline-table',
    'table-caption',
    'table-cell',
    'table-column',
    'table-column-group',
    'table-footer-group',
    'table-header-group',
    'table-row-group',
    'table-row',
    'flow-root',
    'contents',
    'list-item',
    'hidden',
  ],
  position: ['static', 'fixed', 'absolute', 'relative', 'sticky'],
  visibility: ['visible', 'invisible', 'collapse'],
  overflow: ['overflow-'],
  overflowX: ['overflow-x-'],
  overflowY: ['overflow-y-'],
  inset: ['inset-'],
  // v4 inset shadows and rings share the `inset-` prefix but are not positions
  insetShadow: [
    'inset-shadow-2xs',
    'inset-shadow-xs',
    'inset-shadow-sm',
    'inset-shadow-none',
    ['inset-shadow-', isShadowArbitrary],
  ],
  insetShadowColor: ['inset-shadow-'],
  insetRingWidth: ['inset-ring', ['inset-ring-', isWidth]],
  insetRingColor: ['inset-ring-'],
  insetX: ['inset-x-'],
  insetY: ['inset-y-'],
  top: ['top-'],
  right: ['right-'],
  bottom: ['bottom-'],
  left: ['left-'],
  start: ['start-'],
  end: ['end-'],
  z: ['z-'],
  float: ['float-'],
  clear: ['clear-'],
  objectFit: ['object-contain', 'object-cover', 'object-fill', 'object-none', 'object-scale-down'],
  objectPosition: ['object-'],
  aspect: ['aspect-'],

  // Flexbox & grid
  flexDirection: ['flex-row', 'flex-row-reverse', 'flex-col', 'flex-col-reverse'],
  flexWrap: ['flex-wrap', 'flex-wrap-reverse', 'flex-nowrap'],
  flex: ['flex-1', 'flex-auto', 'flex-initial', 'flex-none', ['flex-', isFlexValue]],
  grow: ['grow', 'grow-'],
  shrink: ['shrink', 'shrink-'],
  basis: ['basis-'],
  order: ['order-'],
  gridTemplateColumns: ['grid-cols-'],
  gridTemplateRows: ['grid-rows-'],
  gridFlow: ['grid-flow-'],
  colSpan: ['col-auto', 'col-span-'],
  colStart: ['col-start-'],
  colEnd: ['col-end-'],
  rowSpan: ['row-auto', 'row-span-'],
  rowStart: ['row-start-'],
  rowEnd: ['row-end-'],
  autoCols: ['auto-cols-'],
  autoRows: ['auto-rows-'],
  gap: ['gap-'],
  gapX: ['gap-x-'],
  gapY: ['gap-y-'],
  justifyContent: ['justify-'],
  justifyItems: ['justify-items-'],
  justifySelf: ['justify-self-'],
  alignContent: [
    'content-normal',
    'content-center',
    'content-start',
    'content-end',
    'content-between',
    'content-around',
    'content-evenly',
    'content-baseline',
    'content-stretch',
  ],
  content: ['content-'],
  alignItems: ['items-'],
  alignSelf: ['self-'],
  placeContent: ['place-content-'],
  placeItems: ['place-items-'],
  placeSelf: ['place-self-'],

  // Spacing (padding/margin groups are generated below)
  spaceX: ['space-x-'],
  spaceY: ['space-y-'],
  spaceXReverse: ['space-x-reverse'],
  spaceYReverse: ['space-y-reverse'],

  // Sizing
  w: ['w-'],
  h: ['h-'],
  size: ['size-'],
  minW: ['min-w-'],
  maxW: ['max-w-'],
  minH: ['min-h-'],
  maxH: ['max-h-'],

  // Typography
  fontSize: [['text-', isTextSize]],
  fontWeight: [
    'font-thin',
    'font-extralight',
    'font-light',
    'font-normal',
    'font-medium',
    'font-semibold',
    'font-bold',
    'font-extrabold',
    'font-black',
    ['font-', (v) => /^\[\d+\]$/.test(v)],
  ],
  fontFamily: ['font-'],
  fontStretch: ['font-stretch-'],
  fontStyle: ['italic', 'not-italic'],
  leading: ['leading-'],
  tracking: ['tracking-'],
  textAlign: ['text-left', 'text-center', 'text-right', 'text-justify', 'text-start', 'text-end'],
  textOverflow: ['text-ellipsis', 'text-clip'],
  textWrap: ['text-wrap', 'text-nowrap', 'text-balance', 'text-pretty'],
  textColor: ['text-'],
  textShadow: [
    'text-shadow-2xs',
    'text-shadow-xs',
    'text-shadow-sm',
    'text-shadow-md',
    'text-shadow-lg',
    'text-shadow-none',
    ['text-shadow-', isShadowArbitrary],
  ],
  textShadowColor: ['text-shadow-'],
  textOpacity: ['text-opacity-'],
  textDecoration: ['underline', 'overline', 'line-through', 'no-underline'],
  textTransform: ['uppercase', 'lowercase', 'capitalize', 'normal-case'],
  underlineOffset: ['underline-offset-'],
  whitespace: ['whitespace-'],
  wordBreak: ['break-normal', 'break-words', 'break-all', 'break-keep'],

  // Backgrounds
  bgAttachment: ['bg-fixed', 'bg-local', 'bg-scroll'],
  bgClip: ['bg-clip-'],
  bgOrigin: ['bg-origin-'],
  bgPosition: [
    'bg-bottom',
    'bg-center',
    'bg-left',
    'bg-left-bottom',
    'bg-left-top',
    'bg-right',
    'bg-right-bottom',
    'bg-right-top',
    'bg-top',
    'bg-top-left',
    'bg-top-right',
    'bg-bottom-left',
    'bg-bottom-right',
    ['bg-', isBgPosition],
  ],
  bgRepeat: [
    'bg-repeat',
    'bg-no-repeat',
    'bg-repeat-x',
    'bg-repeat-y',
    'bg-repeat-round',
    'bg-repeat-space',
  ],
  bgSize: ['bg-auto', 'bg-cover', 'bg-contain', ['bg-', isBgSize]],
  bgImage: [
    'bg-none',
    'bg-radial',
    'bg-conic',
    'bg-gradient-to-',
    'bg-linear-',
    'bg-radial-',
    'bg-conic-',
    ['bg-', isBgImage],
  ],
  bgBlend: ['bg-blend-'],
  bgColor: ['bg-'],
  bgOpacity: ['bg-opacity-'],

  // Borders (side-specific width/color groups are generated below)
  borderWidth: ['border', ['border-', isWidth]],
  borderStyle: [
    'border-solid',
    'border-dashed',
    'border-dotted',
    'border-double',
    'border-hidden',
    'border-none',
  ],
  borderCollapse: ['border-collapse', 'border-separate'],
  borderSpacing: ['border-spacing-'],
  borderColor: ['border-'],
  borderOpacity: ['border-opacity-'],
  rounded: ['rounded', 'rounded-'],
  ringWidth: ['ring', ['ring-', isWidth]],
  ringInset: ['ring-inset'],
  ringOffsetWidth: [['ring-offset-', isWidth]],
  ringOffsetColor: ['ring-offset-'],
  ringColor: ['ring-'],
  ringOpacity: ['ring-opacity-'],
  outlineStyle: [
    'outline',
    'outline-none',
    'outline-hidden',
    'outline-solid',
    'outline-dashed',
    'outline-dotted',
    'outline-double',
  ],
  outlineWidth: [['outline-', isWidth]],
  outlineOffset: ['outline-offset-'],
  outlineColor: ['outline-'],

  // Effects & filters
  shadow: [
    'shadow',
    'shadow-2xs',
    'shadow-xs',
    'shadow-sm',
    'shadow-md',
    'shadow-lg',
    'shadow-xl',
    'shadow-2xl',
    'shadow-inner',
    'shadow-none',
    ['shadow-', isShadowArbitrary],
  ],
  shadowColor: ['shadow-'],
  opacity: ['opacity-'],
  blur: ['blur', 'blur-'],

  // Transforms & transitions
  scale: ['scale-'],
  scaleX: ['scale-x-'],
  scaleY: ['scale-y-'],
  rotate: ['rotate-'],
  rotateX: ['rotate-x-'],
  rotateY: ['rotate-y-'],
  rotateZ: ['rotate-z-'],
  translateX: ['translate-x-'],
  translateY: ['translate-y-'],
  skewX: ['skew-x-'],
  skewY: ['skew-y-'],
  origin: ['origin-'],
  transition: ['transition', 'transition-'],
  transitionBehavior: ['transition-normal', 'transition-discrete'],
  duration: ['duration-'],
  ease: ['ease-'],
  delay: ['delay-'],

  // SVG
  fill: ['fill-'],
  strokeWidth: [['stroke-', isWidth]],
  stroke: ['stroke-'],

  // Text decoration & layout extras
  decorationStyle: [
    'decoration-solid',
    'decoration-double',
    'decoration-dotted',
    'decoration-dashed',
    'decoration-wavy',
  ],
  decorationThickness: ['decoration-auto', 'decoration-from-font', ['decoration-', isWidth]],
  decorationColor: ['decoration-'],
  lineClamp: ['line-clamp-'],
  indent: ['indent-'],
  verticalAlign: ['align-'],
  columns: ['columns-'],
  srOnly: ['sr-only', 'not-sr-only'],

  // Interactivity
  accent: ['accent-'],
  caret: ['caret-'],
  appearance: ['appearance-'],
  willChange: ['will-change-'],
  cursor: ['cursor-'],
  pointerEvents: ['pointer-events-none', 'pointer-events-auto'],
  userSelect: ['select-none', 'select-text', 'select-all', 'select-auto'],
  resize: ['resize', 'resize-'],
};

const conflicts: Record<string, string[]> = {
  overflow: ['overflowX', 'overflowY'],
  inset: ['insetX', 'insetY', 'top', 'right', 'bottom', 'left', 'start', 'end'],
  insetX: ['right', 'left'],
  insetY: ['top', 'bottom'],
  gap: ['gapX', 'gapY'],
  size: ['w', 'h'],
  scale: ['scaleX', 'scaleY'],
};

// Padding and margin: `p` beats `px`/`pt`/..., `px` beats `pl`/`pr`/`ps`/`pe`, `py` beats `pt`/`pb`.
for (const k of ['p', 'm']) {
  groups[k] = [`${k}-`];
  for (const s of SIDES) groups[k + s] = [`${k}${s}-`];
  conflicts[k] = SIDES.map((s) => k + s);
  conflicts[`${k}x`] = [`${k}l`, `${k}r`, `${k}s`, `${k}e`];
  conflicts[`${k}y`] = [`${k}t`, `${k}b`];
}

// Side-specific border width (`border-t`, `border-x-2`) and color (`border-t-red-500`).
for (const s of SIDES) {
  groups[`borderWidth-${s}`] = [`border-${s}`, [`border-${s}-`, isWidth]];
  groups[`borderColor-${s}`] = [`border-${s}-`];
}
for (const kind of ['borderWidth', 'borderColor']) {
  conflicts[kind] = SIDES.map((s) => `${kind}-${s}`);
  conflicts[`${kind}-x`] = [`${kind}-l`, `${kind}-r`, `${kind}-s`, `${kind}-e`];
  conflicts[`${kind}-y`] = [`${kind}-t`, `${kind}-b`];
}

// Corner radii: `rounded` beats all, `rounded-t` beats `rounded-tl`/`rounded-tr`, ...
for (const c of CORNERS) groups[`rounded-${c}`] = [`rounded-${c}`, `rounded-${c}-`];
conflicts.rounded = CORNERS.map((c) => `rounded-${c}`);
for (const [side, corners] of [
  ['t', ['tl', 'tr']],
  ['r', ['tr', 'br']],
  ['b', ['br', 'bl']],
  ['l', ['tl', 'bl']],
  ['s', ['ss', 'es']],
  ['e', ['se', 'ee']],
] as const) {
  conflicts[`rounded-${side}`] = corners.map((c) => `rounded-${c}`);
}

export const CLASS_GROUPS: Readonly<Record<string, readonly GroupEntry[]>> = groups;
export const CONFLICTING_GROUPS: Readonly<Record<string, readonly string[]>> = conflicts;
