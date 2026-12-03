import { describe, expect, it } from 'vitest';

import {
  JB_CONTACT_ALL_PHONES,
  JB_CONTACT_EMAIL,
  JB_CONTACT_EMAIL_MAILTO,
  JB_CONTACT_PHONE_BARE,
  JB_CONTACT_PHONE_DISPLAY,
  JB_CONTACT_PHONE_TEL,
  JB_CONTACT_SECONDARY_PHONES,
  MPESA_ACCOUNT_NUMBER,
  MPESA_PAYBILL_NUMBER,
  copyToClipboard,
  isValidManualReference,
  manualReferenceError,
  normalizeManualReference,
} from './business-contact';

describe('business-contact central config', () => {
  it('exposes the exact official JB Mercantile contact details', () => {
    expect(JB_CONTACT_EMAIL).toBe('infor@jbmercantile.co.ke');
    expect(JB_CONTACT_EMAIL_MAILTO).toBe('mailto:infor@jbmercantile.co.ke');
    expect(JB_CONTACT_PHONE_DISPLAY).toBe('+254 751 627215');
    expect(JB_CONTACT_PHONE_TEL).toBe('tel:+254751627215');
    expect(JB_CONTACT_PHONE_BARE).toBe('+254751627215');
    expect(JB_CONTACT_SECONDARY_PHONES).toEqual([
      {
        display: '+254 729 934671',
        tel: 'tel:+254729934671',
        bare: '+254729934671',
        role: 'secondary',
      },
      {
        display: '+254 741 298268',
        tel: 'tel:+254741298268',
        bare: '+254741298268',
        role: 'secondary',
      },
    ]);
    expect(JB_CONTACT_ALL_PHONES.map((p) => p.display)).toEqual([
      '+254 751 627215',
      '+254 729 934671',
      '+254 741 298268',
    ]);
    expect(MPESA_PAYBILL_NUMBER).toBe('400200');
    expect(MPESA_ACCOUNT_NUMBER).toBe('01116716087200');
  });

  it('normalizes manual references (trim + uppercase, no inner spaces)', () => {
    expect(normalizeManualReference('  qhx123abc ')).toBe('QHX123ABC');
    expect(normalizeManualReference('qhx 123 abc')).toBe('QHX123ABC');
  });

  it('validates manual reference format', () => {
    expect(isValidManualReference('QHX123ABC')).toBe(true);
    expect(isValidManualReference('qhx123abc')).toBe(true);
    expect(isValidManualReference('ABC12')).toBe(false);
    expect(isValidManualReference('QHX-123-ABC!!')).toBe(false);
    expect(isValidManualReference('')).toBe(false);
    expect(isValidManualReference('A'.repeat(13))).toBe(false);
  });

  it('returns accessible validation messages, null when valid', () => {
    expect(manualReferenceError('QHX123ABC')).toBeNull();
    expect(manualReferenceError('')).toMatch(/transaction code/i);
    expect(manualReferenceError('ABC')).toMatch(/6–12/);
    expect(manualReferenceError('QHX!!!')).toMatch(/letters and numbers/i);
  });

  it('copyToClipboard resolves false without a DOM clipboard (SSR-safe)', async () => {
    await expect(copyToClipboard('400200')).resolves.toBe(false);
  });
});
