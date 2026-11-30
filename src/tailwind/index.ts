import { merge } from '../merge/merge';
import type { ClassValue } from '../types';

/** `cx()` + `merge()`: conditional classes with Tailwind conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return merge(...inputs);
}

export type { ClassValue };
