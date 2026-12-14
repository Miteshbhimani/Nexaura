import { company } from '@/data/catalogue';

export interface EnquiryFormValues {
  product: string;
  size: string;
  quantity: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  requirements: string;
}

export type EnquiryField = keyof EnquiryFormValues;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export interface EnquiryCustomer {
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
}

/** One normalized representation used by both the EmailJS and draft flows. */
export interface Enquiry {
  productSlug: string;
  productName: string;
  /** Full selected specification, e.g. "150 mm, 15 m coil". Never shortened. */
  specification: string;
  quantity: string;
  customer: EnquiryCustomer;
  requirements: string;
}

export const emptyEnquiryForm: EnquiryFormValues = {
  product: '',
  size: '',
  quantity: '',
  name: '',
  company: '',
  phone: '',
  email: '',
  location: '',
  requirements: '',
};

/** Order used to focus the first invalid field after a failed submission. */
export const ENQUIRY_FIELD_ORDER: EnquiryField[] = [
  'product',
  'size',
  'quantity',
  'name',
  'email',
  'phone',
  'company',
  'location',
  'requirements',
];

export function validateEnquiry(values: EnquiryFormValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!values.product) errors.product = 'Choose a product or range.';
  if (!values.size.trim()) errors.size = 'Add a size or variant, or write “to confirm”.';
  if (!values.quantity.trim()) errors.quantity = 'Add an approximate quantity.';
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.phone.trim() && !values.email.trim()) {
    errors.email = 'Add a phone number or an email address so we can reply.';
  }
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

export function firstInvalidField(errors: EnquiryErrors): EnquiryField | undefined {
  return ENQUIRY_FIELD_ORDER.find((field) => errors[field]);
}

export function normalizeEnquiry(values: EnquiryFormValues, productName?: string): Enquiry {
  return {
    productSlug: values.product,
    productName: productName ?? values.product,
    specification: values.size.trim(),
    quantity: values.quantity.trim(),
    customer: {
      name: values.name.trim(),
      company: values.company.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      location: values.location.trim(),
    },
    requirements: values.requirements.trim(),
  };
}

export function enquirySubject(enquiry: Enquiry): string {
  return `Enquiry: ${enquiry.productName}${enquiry.specification ? ` — ${enquiry.specification}` : ''}`;
}

export function enquiryBodyLines(enquiry: Enquiry): string[] {
  return [
    `Product: ${enquiry.productName}`,
    `Size / variant: ${enquiry.specification}`,
    `Quantity: ${enquiry.quantity}`,
    `Name: ${enquiry.customer.name}`,
    `Company: ${enquiry.customer.company || '—'}`,
    `Phone: ${enquiry.customer.phone || '—'}`,
    `Email: ${enquiry.customer.email || '—'}`,
    `Location: ${enquiry.customer.location || '—'}`,
    '',
    'Requirements:',
    enquiry.requirements || '—',
  ];
}

/** Parameters handed to the configured EmailJS template. */
export function enquiryEmailParams(enquiry: Enquiry): Record<string, string> {
  return {
    to_email: company.email,
    subject: enquirySubject(enquiry),
    message: enquiryBodyLines(enquiry).join('\n'),
    product: enquiry.productName,
    size: enquiry.specification,
    quantity: enquiry.quantity,
    name: enquiry.customer.name,
    company: enquiry.customer.company || '—',
    phone: enquiry.customer.phone || '—',
    email: enquiry.customer.email || '—',
    location: enquiry.customer.location || '—',
    requirements: enquiry.requirements || '—',
  };
}

/** Fallback draft used when EmailJS is not configured or a send fails. */
export function buildEnquiryMailto(enquiry: Enquiry, to: string = company.email): string {
  const subject = enquirySubject(enquiry);
  const body = enquiryBodyLines(enquiry).join('\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
