import { describe, it, expect } from 'vitest';
import { cn } from '../../src/tailwind/index';

describe('cn', () => {
  describe('basic functionality', () => {
    it('should combine merge and conditional classes', () => {
      expect(cn('p-4 text-red-500', 'p-8')).toBe('text-red-500 p-8');
    });

    it('should resolve conflicts and filter conditionals', () => {
      const isActive = true;
      expect(cn('p-4 text-red-500', 'p-8', isActive && 'bg-blue-500')).toBe(
        'text-red-500 p-8 bg-blue-500'
      );
    });

    it('should handle objects', () => {
      expect(cn('base-class', { 'active-class': true, 'disabled-class': false })).toBe(
        'base-class active-class'
      );
    });

    it('should handle arrays', () => {
      expect(cn('base', ['class1', 'class2'])).toBe('base class1 class2');
    });
  });

  describe('React component pattern', () => {
    it('should merge with className prop', () => {
      const className = 'custom-class another-class';
      expect(cn('p-4 bg-blue-500', className)).toBe('p-4 bg-blue-500 custom-class another-class');
    });

    it('should handle conditional classes with className', () => {
      const isActive = true;
      const className = 'custom-class';
      expect(cn('base-class', isActive && 'active-class', className)).toBe(
        'base-class active-class custom-class'
      );
    });
  });

  describe('conflict resolution', () => {
    it('should resolve padding conflicts', () => {
      expect(cn('p-4', 'p-8')).toBe('p-8');
    });

    it('should resolve color conflicts', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('should handle nested conflicts with conditionals', () => {
      const isActive = true;
      expect(cn('px-4 py-2', 'p-8', isActive && 'bg-blue-500')).toBe(
        'p-8 bg-blue-500'
      );
    });
  });

  describe('edge cases', () => {
    it('should handle empty inputs', () => {
      expect(cn()).toBe('');
    });

    it('should handle all falsy values', () => {
      expect(cn(false, null, undefined, '', 0, NaN)).toBe('');
    });

    it('should handle single class', () => {
      expect(cn('p-4')).toBe('p-4');
    });


  });
});
