import { CLASS_GROUPS } from './groups';

export interface ClassToken {
  original: string;
  class: string;
  modifier?: string;
  groupId?: string;
}

export function parseClasses(
  classString: string,
  config: { prefix?: string; separator?: string } = {}
): ClassToken[] {
  const { prefix = '', separator = ':' } = config;
  const tokens: ClassToken[] = [];
  const classes = classString.split(/\s+/).filter(Boolean);

  for (const original of classes) {
    let classValue = original;
    let modifier: string | undefined;

    const modifierIndex = original.indexOf(separator);
    if (modifierIndex > 0) {
      modifier = original.slice(0, modifierIndex);
      classValue = original.slice(modifierIndex + 1);
    }

    if (prefix && classValue.startsWith(prefix)) {
      classValue = classValue.slice(prefix.length);
    }

    const groupId = identifyGroup(classValue);

    tokens.push({
      original,
      class: classValue,
      modifier,
      groupId,
    });
  }

  return tokens;
}

function identifyGroup(classValue: string): string | undefined {
  for (const [groupId, prefixes] of Object.entries(CLASS_GROUPS)) {
    for (const prefix of prefixes) {
      if (prefix.endsWith('-')) {
        if (classValue === prefix.slice(0, -1) || classValue.startsWith(prefix)) {
          return groupId;
        }
      } else {
        if (classValue === prefix) {
          return groupId;
        }
      }
    }
  }
  return undefined;
}
