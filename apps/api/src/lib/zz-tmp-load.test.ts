import { describe, expect, it } from 'vitest';
import { calculateAvailableQuantity } from './catalog.js';
import { appConfig } from '../../../../packages/config/src/index.js';

describe('tmp', () => {
  it('loads', () => {
    expect(calculateAvailableQuantity(1, 0)).toBe(1);
    expect(typeof appConfig.api.port).toBe('number');
  });
});
