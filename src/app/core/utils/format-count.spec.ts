import { formatCount } from './format-count';

describe('formatCount', () => {
  it('uses the singular for exactly one', () => {
    expect(formatCount(1, 'Art', 'Arten')).toBe('1 Art');
  });

  it.each([0, 2, 10])('uses the plural for %i', (count) => {
    expect(formatCount(count, 'Art', 'Arten')).toBe(`${count} Arten`);
  });
});
