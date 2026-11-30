export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [key: string]: unknown };

export interface MergeConfig {
  /** Tailwind v3 `prefix` option (e.g. `'tw-'`). Classes without it are left untouched. */
  prefix?: string;
  /** Tailwind v3 `separator` option (default `':'`). */
  separator?: string;
  extend?: {
    /**
     * Extra class groups: `{ groupId: ['exact-class', 'prefix-'] }`. Entries ending in
     * `-` match every class starting with that prefix; other entries match exactly.
     */
    classGroups?: Record<string, string[]>;
    /** Groups that a class of the key group overrides: `{ shorthand: ['longhand'] }`. */
    conflictingClassGroups?: Record<string, string[]>;
  };
}
