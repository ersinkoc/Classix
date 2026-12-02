import type { ResponsiveValue } from './responsive';

export type VariantSchema = Record<string, Record<string, string | readonly string[]>>;

/** `'true' | 'false'` keys also accept the matching booleans (`disabled: true`). */
export type StringToBoolean<T> = T extends 'true' | 'false' ? boolean | T : T;

/** The values accepted for variant `K` of schema `V`. */
export type VariantValue<V, K extends keyof V> = StringToBoolean<keyof V[K]>;

export type DefaultVariants<V extends VariantSchema> = {
  [K in keyof V]?: VariantValue<V, K>;
};

/** Variant selections accepted by a `variants()` function. */
export type VariantSelection<V extends VariantSchema, R extends boolean = false> = {
  [K in keyof V]?:
    | (R extends true ? ResponsiveValue<VariantValue<V, K>> : VariantValue<V, K>)
    | null;
};

/** The props object accepted by a `variants()` (or `slots()`) function. */
export type VariantProps<T extends (...args: never) => unknown> = Parameters<T>[0] extends undefined
  ? Record<never, never>
  : NonNullable<Parameters<T>[0]>;

export type CompoundVariant<V extends VariantSchema> = {
  [K in keyof V]?: VariantValue<V, K> | readonly VariantValue<V, K>[];
} & { class?: string; className?: string };
