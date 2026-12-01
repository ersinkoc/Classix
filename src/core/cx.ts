import type { ClassValue } from '../types';

// eslint-disable-next-line @typescript-eslint/unbound-method -- only ever called as hasOwn.call(obj, key)
const hasOwn = Object.prototype.hasOwnProperty;

/**
 * Builds a class string from strings, numbers, arrays and `{ className: condition }`
 * objects. Falsy values are skipped. Only an object's own enumerable keys are
 * used, so properties inherited from a prototype (including a polluted
 * `Object.prototype`) never leak into the output.
 */
export function cx(...inputs: ClassValue[]): string {
  let result = '';
  let i = 0;
  let value: ClassValue;
  let key: string;

  for (; i < inputs.length; i++) {
    if ((value = inputs[i])) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
        if (result) result += ' ';
        result += value;
      } else if (Array.isArray(value)) {
        const nested = cx(...value);
        if (nested) {
          if (result) result += ' ';
          result += nested;
        }
      } else if (typeof value === 'object') {
        for (key in value) {
          if (hasOwn.call(value, key) && value[key]) {
            if (result) result += ' ';
            result += key;
          }
        }
      }
    }
  }

  return result;
}
