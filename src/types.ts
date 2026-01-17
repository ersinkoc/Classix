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
  prefix?: string;
  separator?: string;
  extend?: {
    classGroups?: Record<string, string[]>;
    conflictingClassGroups?: Record<string, string[]>;
  };
}
