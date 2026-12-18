// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { clearDemo, loadDemo } from '../src/lib/demoData';
import { store } from '../src/lib/store';

describe('dane przykładowe', () => {
  it('3 arkusze z rosnącym wynikiem i usuwanie', () => {
    loadDemo('ola');
    expect(store.getAttempts().map((x) => x.total)).toEqual([28, 25, 21]);
    expect(store.getProfile().childName).toBe('Ola');
    loadDemo('tomek');
    expect(store.getAttempts().map((x) => x.total)).toEqual([12, 9, 6]);
    expect(store.getProfile().childName).toBe('Tomek');
    clearDemo();
    expect(store.getAttempts()).toHaveLength(0);
  });
});
