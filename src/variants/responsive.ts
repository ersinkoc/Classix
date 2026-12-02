export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'xxl';

export type ResponsiveValue<T> = T | ({ base?: T } & { [B in Breakpoint]?: T });

const BREAKPOINTS: readonly Breakpoint[] = ['sm', 'md', 'lg', 'xl', '2xl', 'xxl'];

export function isResponsiveValue<T>(
  value: unknown
): value is { base?: T } & { [B in Breakpoint]?: T } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function applyResponsive<T>(value: ResponsiveValue<T>, classes: (val: T) => string): string {
  if (!isResponsiveValue<T>(value)) {
    return classes(value);
  }

  const parts: string[] = [];

  if (value.base !== undefined) {
    parts.push(classes(value.base));
  }

  for (const bp of BREAKPOINTS) {
    const bpValue = value[bp];
    if (bpValue !== undefined) {
      const bpClasses = classes(bpValue);
      if (bpClasses) {
        parts.push(
          ...bpClasses
            .split(/\s+/)
            .filter(Boolean)
            .map((c) => `${bp}:${c}`)
        );
      }
    }
  }

  return parts.join(' ');
}
