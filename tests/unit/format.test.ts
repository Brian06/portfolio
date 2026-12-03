import { describe, expect, it } from 'vitest';
import { fillTemplate, formatMonth } from '../../src/lib/format';

describe('formatMonth', () => {
  it('shows a short month and the year', () => {
    expect(formatMonth('2024-01')).toBe('Jan 2024');
    expect(formatMonth('2017-12')).toBe('Dec 2017');
  });

  it('does not shift to the previous month in time zones behind UTC', () => {
    // The date is read and shown in UTC, so this holds wherever the build runs.
    expect(formatMonth('2021-03')).toBe('Mar 2021');
  });
});

describe('fillTemplate', () => {
  it('fills every placeholder, including repeats', () => {
    expect(
      fillTemplate('{name} at {url}, by {name}', { name: 'Brian', url: 'https://x.dev/' }),
    ).toBe('Brian at https://x.dev/, by Brian');
  });

  it('leaves unknown placeholders as they are', () => {
    expect(fillTemplate('Hi {name}, {missing}', { name: 'Brian' })).toBe('Hi Brian, {missing}');
  });
});
