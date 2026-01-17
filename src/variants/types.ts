export type VariantSchema = Record<string, Record<string, string | string[]>>;

export type DefaultVariants<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K];
};

export type VariantProps<T extends (...args: any) => any> =
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;

export type CompoundVariant<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K] | (keyof V[K])[];
} & { class?: string; className?: string };
