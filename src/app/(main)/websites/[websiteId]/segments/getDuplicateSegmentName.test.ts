import { getDuplicateSegmentName } from './getDuplicateSegmentName';

describe('getDuplicateSegmentName', () => {
  test('returns "<name> (copy)" when no copy exists', () => {
    expect(getDuplicateSegmentName('Mobile EU', ['Mobile EU'])).toBe('Mobile EU (copy)');
  });

  test('returns "<name> (copy 2)" when "<name> (copy)" already exists', () => {
    expect(getDuplicateSegmentName('Mobile EU', ['Mobile EU', 'Mobile EU (copy)'])).toBe(
      'Mobile EU (copy 2)',
    );
  });

  test('increments sequentially to "(copy 3)"', () => {
    expect(
      getDuplicateSegmentName('Mobile EU', ['Mobile EU', 'Mobile EU (copy)', 'Mobile EU (copy 2)']),
    ).toBe('Mobile EU (copy 3)');
  });

  test('strips one trailing copy suffix when duplicating a copy', () => {
    expect(getDuplicateSegmentName('Mobile EU (copy)', ['Mobile EU', 'Mobile EU (copy)'])).toBe(
      'Mobile EU (copy 2)',
    );

    expect(
      getDuplicateSegmentName('Mobile EU (copy 2)', [
        'Mobile EU',
        'Mobile EU (copy)',
        'Mobile EU (copy 2)',
        'Mobile EU (copy 3)',
      ]),
    ).toBe('Mobile EU (copy 4)');
  });

  test('uses next number after highest when there is a gap', () => {
    expect(
      getDuplicateSegmentName('Mobile EU', ['Mobile EU', 'Mobile EU (copy)', 'Mobile EU (copy 3)']),
    ).toBe('Mobile EU (copy 4)');
  });

  test('ignores unrelated segments and handles regex characters in base name', () => {
    expect(
      getDuplicateSegmentName('EU (v1) [test]', [
        'EU (v1) [test]',
        'EU (v1) [test] (copy)',
        'EU (v1) [test] Extra (copy 9)',
      ]),
    ).toBe('EU (v1) [test] (copy 2)');
  });

  test('supports localized formatters', () => {
    const fr = {
      formatCopy: (base: string) => `${base} (copie)`,
      formatNumberedCopy: (base: string, n: number | string) => `${base} (copie ${n})`,
    };

    expect(
      getDuplicateSegmentName('Mobile EU (copie)', ['Mobile EU', 'Mobile EU (copie)'], fr),
    ).toBe('Mobile EU (copie 2)');
  });
});
