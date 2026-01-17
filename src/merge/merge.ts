import { cx } from '../core/cx';
import type { ClassValue } from '../types';
import { parseClasses } from './parse';

export function merge(...inputs: ClassValue[]): string {
  const config = { prefix: '', separator: ':' };
  return mergeWithConfig(config, inputs);
}

export function createMerge(
  config: {
    prefix?: string;
    separator?: string;
    extend?: {
      classGroups?: Record<string, string[]>;
      conflictingClassGroups?: Record<string, string[]>;
    };
  } = {}
): typeof merge {
  const mergedConfig = {
    prefix: config.prefix ?? '',
    separator: config.separator ?? ':',
  };

  return (...inputs: ClassValue[]) => mergeWithConfig(mergedConfig, inputs);
}

function mergeWithConfig(
  config: { prefix: string; separator: string },
  inputs: ClassValue[]
): string {
  const joined = cx(...inputs);

  if (!joined) return '';

  const tokens = parseClasses(joined, config);

  const grouped = new Map<string, typeof tokens>();
  const ungrouped: typeof tokens = [];

  for (const token of tokens) {
    if (!token.groupId) {
      ungrouped.push(token);
    } else {
      const key = token.modifier
        ? `${token.modifier}:${token.groupId}`
        : token.groupId;

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(token);
    }
  }

  const result: typeof tokens = [];

  for (const group of grouped.values()) {
    const lastToken = group[group.length - 1];
    if (lastToken) {
      result.push(lastToken);
    }
  }

  for (const token of ungrouped) {
    result.push(token);
  }

  const originalOrder = new Map<string, number>();
  tokens.forEach((token, index) => {
    originalOrder.set(token.original, index);
  });

  result.sort(
    (a, b) => originalOrder.get(a.original)! - originalOrder.get(b.original)!
  );

  return result.map((t) => t.original).join(' ');
}
