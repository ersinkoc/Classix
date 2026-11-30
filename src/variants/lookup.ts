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
