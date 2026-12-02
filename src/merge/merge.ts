import { cx } from '../core/cx';
import type { ClassValue, MergeConfig } from '../types';
import {
  createClassifier,
  getDefaultClassifier,
  parseClasses,
  type Classifier,
  type ParseConfig,
} from './parse';

/**
 * Joins class values like `cx()` and resolves Tailwind conflicts: for classes
 * in the same group with the same modifiers the last one wins, and a later
 * shorthand (`p-4`) removes earlier longhands (`px-2`, `pt-1`).
 */
export function merge(...inputs: ClassValue[]): string {
  return mergeWithConfig({}, getDefaultClassifier(), inputs);
}

/** Creates a merge function with a custom prefix, separator and/or extra class groups. */
export function createMerge(config: MergeConfig = {}): typeof merge {
  const parseConfig: ParseConfig = {
    prefix: config.prefix ?? '',
    separator: config.separator || ':',
  };
  const classifier = config.extend ? createClassifier(config.extend) : getDefaultClassifier();

  return (...inputs: ClassValue[]) => mergeWithConfig(parseConfig, classifier, inputs);
}

function mergeWithConfig(
  config: ParseConfig,
  classifier: Classifier,
  inputs: ClassValue[]
): string {
  const joined = cx(...inputs);
  if (!joined) return '';

  const tokens = parseClasses(joined, config, classifier);
  const seen = new Set<string>();
  const kept: string[] = [];

  // Walk backwards so the last class of each group wins, then restore order.
  for (const token of tokens.reverse()) {
    if (!token.groupId) {
      // Non-Tailwind classes are only de-duplicated (keeping the last occurrence).
      // Grouped keys always contain `\0`; this namespace never does.
      const id = `\u0001${token.original}`;
      if (!seen.has(id)) {
        seen.add(id);
        kept.push(token.original);
      }
      continue;
    }

    const scope = `${token.modifier ?? ''}${token.important ? '!' : ''}\0`;
    if (seen.has(scope + token.groupId)) continue;

    kept.push(token.original);
    seen.add(scope + token.groupId);
    for (const conflict of classifier.conflicts.get(token.groupId) ?? []) {
      seen.add(scope + conflict);
    }
  }

  return kept.reverse().join(' ');
}
