const hasOwn = Object.prototype.hasOwnProperty;

/** Reads an own property only, so inherited/polluted prototype keys never resolve. */
export function own<T>(record: Record<string, T> | undefined, key: unknown): T | undefined {
  if (record == null || key == null) return undefined;
  const name = String(key);
  return hasOwn.call(record, name) ? record[name] : undefined;
}

export function joinClasses(classes: string | string[] | undefined): string {
  return Array.isArray(classes) ? classes.join(' ') : classes || '';
}

/**
 * Applies `defaults`, then every prop that is not `undefined`. An explicit `undefined`
 * keeps the default (so forwarded optional component props work); `null` still opts out.
 */
export function withDefaults(
  defaults: object | undefined,
  props: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...defaults };
  for (const key of Object.keys(props)) {
    if (props[key] !== undefined) result[key] = props[key];
  }
  return result;
}
