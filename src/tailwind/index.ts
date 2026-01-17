import { cx } from '../core/cx';
import { merge } from '../merge/merge';
import type { ClassValue } from '../types';

export function cn(...inputs: ClassValue[]): string {
  return merge(cx(...inputs));
}

export type { ClassValue };
