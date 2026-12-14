import { describe, expect, it } from 'vitest';
import {
  buildEnquiryMailto,
  enquiryBodyLines,
  enquiryEmailParams,
  enquirySubject,
  firstInvalidField,
  normalizeEnquiry,
  validateEnquiry,
  type EnquiryFormValues,
} from '@/lib/enquiry';

const base: EnquiryFormValues = {
  product: 'com-green',
  size: '150 mm, 15 m coil',
  quantity: '2 coils',
  name: 'Test Buyer',
  company: 'Test Trading',
  phone: '+91 90000 00000',
  email: 'buyer@example.test',
  location: 'Rajkot',
  requirements: 'Need delivery in April.',
};

describe('enquiry validation', () => {
  it('reports the required fields in focus order', () => {
    const errors = validateEnquiry({ ...base, product: '', size: '', quantity: '', name: '', phone: '', email: '' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'product', 'quantity', 'size'].sort());
    expect(firstInvalidField(errors)).toBe('product');
  });

  it('accepts a phone number without an email address', () => {
    expect(validateEnquiry({ ...base, email: '' })).toEqual({});
  });

  it('rejects a malformed email address', () => {
    expect(validateEnquiry({ ...base, email: 'not-an-email' }).email).toBe(
      'Enter a valid email address.',
    );
  });
});

describe('normalized enquiry', () => {
  it('keeps the full specification from the product page', () => {
    const enquiry = normalizeEnquiry(base, 'Commercial Green');
    expect(enquiry.specification).toBe('150 mm, 15 m coil');
    expect(enquiry.productSlug).toBe('com-green');
    expect(enquiry.productName).toBe('Commercial Green');
  });

  it('preserves a legacy size-only value unchanged', () => {
    const enquiry = normalizeEnquiry({ ...base, size: '150 mm' }, 'Commercial Green');
    expect(enquiry.specification).toBe('150 mm');
  });

  it('distinguishes two coil lengths in subject, body, mailto and EmailJS params', () => {
    const short = normalizeEnquiry(base, 'Commercial Green');
    const long = normalizeEnquiry({ ...base, size: '150 mm, 30 m coil' }, 'Commercial Green');

    expect(enquirySubject(short)).not.toBe(enquirySubject(long));
    expect(enquiryBodyLines(short).join('\n')).not.toBe(enquiryBodyLines(long).join('\n'));

    for (const enquiry of [short, long]) {
      const params = enquiryEmailParams(enquiry);
      expect(params.size).toBe(enquiry.specification);
      expect(params.subject).toContain(enquiry.specification);
      expect(params.message).toContain(enquiry.specification);
      const mailto = decodeURIComponent(buildEnquiryMailto(enquiry).replace(/^mailto:/, ''));
      expect(mailto).toContain(enquiry.specification);
    }
  });
});
