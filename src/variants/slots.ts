import { cx } from '../core/cx';
import type { VariantSchema, StringToBoolean } from './types';
import { isResponsiveValue, applyResponsive, type ResponsiveValue } from './responsive';
import { own, joinClasses, withDefaults } from './lookup';

export type SlotSchema = Record<string, string | readonly string[]>;

/** Per-variant, per-slot classes: `{ size: { sm: { root: '...', title: '...' } } }`. */
export type SlotVariantSchema<S extends SlotSchema> = Record<
  string,
  Record<string, Partial<Record<keyof S, string | readonly string[]>>>
>;

/** @deprecated Kept for compatibility; `slots()` now infers variants as {@link SlotVariantSchema}. */
export type SlotVariants<S extends SlotSchema, V extends VariantSchema> = {
  [VK in keyof V]?: {
    [VV in keyof V[VK]]?: Partial<Record<keyof S, string | readonly string[]>>;
  };
};

/** Variant selections accepted by a `slots()` function (responsive objects are always allowed). */
export type SlotSelection<SV> = {
  [K in keyof SV]?: ResponsiveValue<StringToBoolean<keyof SV[K]>> | null;
};

export interface SlotConfig<S extends SlotSchema, SV extends SlotVariantSchema<S>> {
  slots: S;
  variants?: SV;
  defaults?: { [K in keyof SV]?: StringToBoolean<keyof SV[K]> };
}

export function slots<S extends SlotSchema, SV extends SlotVariantSchema<S> = Record<never, never>>(
  config: SlotConfig<S, SV>
): (props?: SlotSelection<SV>) => { [K in keyof S]: (className?: string) => string } {
  return (props = {}) => {
    const effectiveProps = withDefaults(config.defaults, props);
    const variantsConfig = config.variants as SlotVariantSchema<S> | undefined;

    const result = {} as { [K in keyof S]: (className?: string) => string };

    for (const slotName of Object.keys(config.slots) as Array<keyof S & string>) {
      result[slotName] = (className?: string) => {
        const classes: string[] = [joinClasses(config.slots[slotName])];
        const slotClasses = (variantConfig: SlotVariantSchema<S>[string], val: unknown) =>
          joinClasses(own(own(variantConfig, val), slotName));

        for (const [variantKey, value] of Object.entries(effectiveProps)) {
          const variantConfig = own(variantsConfig, variantKey);
          if (value === undefined || value === null || !variantConfig) continue;

          classes.push(
            isResponsiveValue(value)
              ? applyResponsive(value, (val) => slotClasses(variantConfig, val))
              : slotClasses(variantConfig, value)
          );
        }

        classes.push(className ?? '');

        return cx(...classes);
      };
    }

    return result;
  };
}

export type SlotProps<T extends (...args: never) => unknown> = Parameters<T>[0] extends undefined
  ? Record<never, never>
  : NonNullable<Parameters<T>[0]>;
