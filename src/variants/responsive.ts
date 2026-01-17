export type ResponsiveValue<T> =
  | T
  | {
      base?: T;
      sm?: T;
      md?: T;
      lg?: T;
      xl?: T;
      xxl?: T;
      '2xl'?: T;
    };

export function isResponsiveValue<T>(value: unknown): value is ResponsiveValue<T> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function applyResponsive<T extends string>(
  value: ResponsiveValue<T>,
  classes: (val: T) => string
): string {
  if (!isResponsiveValue(value)) {
    return classes(value as T);
  }

  const parts: string[] = [];

  if ((value as any).base !== undefined) {
    parts.push(classes((value as any).base));
  }

  const breakpoints: Array<'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'xxl'> = [
    'sm',
    'md',
    'lg',
    'xl',
    '2xl',
    'xxl',
  ];
  for (const bp of breakpoints) {
    const bpValue = (value as any)[bp];
    if (bpValue !== undefined) {
      const bpClasses = classes(bpValue);
      if (bpClasses) {
        parts.push(
          ...bpClasses.split(' ').filter(Boolean).map((c) => `${bp}:${c}`)
        );
      }
    }
  }

  return parts.join(' ');
}
