// eslint-disable-next-line @typescript-eslint/unbound-method -- only ever called as hasOwn.call(obj, key)
const hasOwn = Object.prototype.hasOwnProperty;

/** Reads an own property only, so inherited/polluted prototype keys never resolve. */
export function own<T>(record: Record<string, T> | undefined, key: unknown): T | undefined {
  if (record == null || key == null) return undefined;
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- variant values (string, number, boolean) are looked up by their string form
  const name = String(key);
  return hasOwn.call(record, name) ? record[name] : undefined;
}

export function joinClasses(classes: string | readonly string[] | undefined): string {
  // `typeof` rather than Array.isArray: the latter does not narrow readonly arrays
  return typeof classes === 'string' ? classes : classes ? classes.join(' ') : '';
}

/**
 * Applies `defaults`, then every prop that is not `undefined`. An explicit `undefined`
 * keeps the default (so forwarded optional component props work); `null` still opts out.
 */
export function withDefaults(
  defaults: object | undefined,
  props: Record<string, unknown>
): Record<string, unknown> {
  // No prototype: a `"__proto__"` key from JSON props stays an ordinary (ignored)
  // key instead of replacing the prototype that compound conditions read through.
  const result: Record<string, unknown> = Object.assign(
    Object.create(null) as Record<string, unknown>,
    defaults
  );
  for (const key of Object.keys(props)) {
    if (props[key] !== undefined) result[key] = props[key];
  }
  return result;
}
