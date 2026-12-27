// 来源：Atlas VTT 0.12.1 src/app/lighting/__tests__/chordOffsets.test.ts（AGPL-3.0-only）；只改了 import 路径。
import { describe, expect, it } from 'vitest';
import { chordOffsets } from '../../../src/core/map/vendor/atlas-lighting/app/lighting/chordOffsets';

const share = (x: number): number => 0.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI;

describe('chordOffsets', () => {
  it('splits the disc into strata of equal area, symmetric about its centre', () => {
    const offsets = chordOffsets(8);
    offsets.forEach((x, k) => expect(share(x)).toBeCloseTo((k + 0.5) / 8, 9));
    offsets.forEach((x, k) => expect(x).toBeCloseTo(-offsets[7 - k]!, 9));
  });
});
