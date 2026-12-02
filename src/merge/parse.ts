import { CLASS_GROUPS, CONFLICTING_GROUPS, type GroupEntry } from './groups';

export interface ClassToken {
  /** The class exactly as written. */
  original: string;
  /** The utility without modifiers, important marker, negative sign or prefix. */
  class: string;
  /** Normalized modifiers (`hover:md:` and `md:hover:` share the same key). */
  modifier?: string;
  /** `true` for `!p-4` / `p-4!`. */
  important: boolean;
  /** The Tailwind class group, or `undefined` for non-Tailwind classes. */
  groupId?: string;
}

export interface ParseConfig {
  prefix?: string;
  separator?: string;
}

type PrefixMatcher = readonly [prefix: string, groupId: string, test?: (value: string) => boolean];

export interface Classifier {
  exact: Map<string, string>;
  prefixes: PrefixMatcher[];
  conflicts: Map<string, readonly string[]>;
}

export interface ClassifierExtension {
  classGroups?: Record<string, readonly string[]>;
  conflictingClassGroups?: Record<string, readonly string[]>;
}

/**
 * Builds the lookup tables used to classify classes. Groups from `extend` take
 * precedence over the built-in ones when both match a class equally well.
 */
export function createClassifier(extend: ClassifierExtension = {}): Classifier {
  const exact = new Map<string, string>();
  const prefixes: PrefixMatcher[] = [];
  const add = (groups: Readonly<Record<string, readonly GroupEntry[]>>) => {
    for (const [groupId, entries] of Object.entries(groups)) {
      for (const entry of entries) {
        if (typeof entry !== 'string') {
          prefixes.push([entry[0], groupId, entry[1]]);
        } else if (entry.endsWith('-')) {
          prefixes.push([entry, groupId]);
        } else if (!exact.has(entry)) {
          exact.set(entry, groupId);
        }
      }
    }
  };
  add(extend.classGroups ?? {});
  add(CLASS_GROUPS);
  // Longest prefix first; on equal length, validated matchers before plain ones.
  // `Array.prototype.sort` is stable, so extension groups keep their priority.
  prefixes.sort((a, b) => b[0].length - a[0].length || Number(!a[2]) - Number(!b[2]));

  const conflicts = new Map<string, readonly string[]>();
  for (const source of [CONFLICTING_GROUPS, extend.conflictingClassGroups ?? {}]) {
    for (const [groupId, targets] of Object.entries(source)) {
      conflicts.set(groupId, [...(conflicts.get(groupId) ?? []), ...targets]);
    }
  }

  return { exact, prefixes, conflicts };
}

let defaultClassifier: Classifier | undefined;

export function getDefaultClassifier(): Classifier {
  return (defaultClassifier ??= createClassifier());
}

/** Splits `md:[&:hover]:p-4` into `['md', '[&:hover]', 'p-4']`, ignoring separators inside brackets. */
function splitModifiers(className: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < className.length; i++) {
    const char = className[i];
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (depth === 0 && className.startsWith(separator, i)) {
      parts.push(className.slice(start, i));
      start = i + separator.length;
      i = start - 1;
    }
  }
  parts.push(className.slice(start));
  return parts;
}

/**
 * Sorts modifiers so their order does not matter, except around arbitrary
 * variants (`[&>*]`) whose position changes the generated selector.
 */
function modifierKey(modifiers: string[], separator: string): string {
  const sorted: string[] = [];
  let run: string[] = [];
  for (const modifier of modifiers) {
    if (modifier.startsWith('[')) {
      sorted.push(...run.sort(), modifier);
      run = [];
    } else {
      run.push(modifier);
    }
  }
  sorted.push(...run.sort());
  return sorted.join(separator);
}

export function identifyGroup(
  classValue: string,
  classifier: Classifier = getDefaultClassifier()
): string | undefined {
  const arbitraryProperty = /^\[([a-zA-Z-]+):.+\]$/.exec(classValue);
  if (arbitraryProperty) return `[${arbitraryProperty[1]}]`;

  const exactGroup = classifier.exact.get(classValue);
  if (exactGroup) return exactGroup;

  for (const [prefix, groupId, test] of classifier.prefixes) {
    if (classValue.length > prefix.length && classValue.startsWith(prefix)) {
      if (!test || test(classValue.slice(prefix.length))) return groupId;
    }
  }
  return undefined;
}

export function parseClasses(
  classString: string,
  config: ParseConfig = {},
  classifier: Classifier = getDefaultClassifier()
): ClassToken[] {
  const { prefix = '', separator = ':' } = config;
  const tokens: ClassToken[] = [];

  for (const original of classString.split(/\s+/)) {
    if (!original) continue;

    const parts = splitModifiers(original, separator);
    let classValue = parts.pop() as string;
    const modifier = parts.length ? modifierKey(parts, separator) : undefined;

    let important = false;
    if (classValue.startsWith('!')) {
      important = true;
      classValue = classValue.slice(1);
    } else if (classValue.endsWith('!')) {
      important = true;
      classValue = classValue.slice(0, -1);
    }

    if (classValue.startsWith('-')) classValue = classValue.slice(1);

    let isTailwind = true;
    if (prefix) {
      isTailwind = classValue.startsWith(prefix);
      if (isTailwind) classValue = classValue.slice(prefix.length);
    }

    tokens.push({
      original,
      class: classValue,
      modifier,
      important,
      groupId: isTailwind ? identifyGroup(classValue, classifier) : undefined,
    });
  }

  return tokens;
}
