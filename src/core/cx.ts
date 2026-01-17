import type { ClassValue } from '../types';

export function cx(...inputs: ClassValue[]): string {
  let result = '';
  let i = 0;
  let value: ClassValue;
  let key: string;

  for (; i < inputs.length; i++) {
    if ((value = inputs[i])) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
        result && (result += ' ');
        result += value;
      } else if (Array.isArray(value)) {
        const nested = cx(...value);
        if (nested) {
          result && (result += ' ');
          result += nested;
        }
      } else if (typeof value === 'object') {
        for (key in value) {
          if (value[key]) {
            result && (result += ' ');
            result += key;
          }
        }
      }
    }
  }

  return result;
}
