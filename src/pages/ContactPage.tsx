import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ClipboardList,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { PageHero } from '@/components/sections/PageHero';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { categories, company, getProduct, products, variantLabel } from '@/data/catalogue';
import { deliverEnquiry, getEmailConfig } from '@/lib/email';
import {
  buildEnquiryMailto,
  emptyEnquiryForm,
  enquiryEmailParams,
  firstInvalidField,
  normalizeEnquiry,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryFormValues,
} from '@/lib/enquiry';
import { useHydrated } from '@/lib/use-hydrated';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const hydrated = useHydrated();

  const [values, setValues] = useState<EnquiryFormValues>(emptyEnquiryForm);
  const [touched, setTouched] = useState<Set<EnquiryField>>(() => new Set());
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<SendStatus>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  const config = getEmailConfig();
  const emailConfigured = Boolean(config);

  // Incoming product/size links are applied after hydration. Fields the buyer has
  // already edited keep their edits, so navigation never overwrites them.
  const effectiveValues = useMemo(() => {
    if (!hydrated) return values;
    const next = { ...values };
    const product = searchParams.get('product');
    const size = searchParams.get('size');
    if (product && !touched.has('product')) next.product = product;
    if (size != null && !touched.has('size')) next.size = size;
    return next;
  }, [values, hydrated, searchParams, touched]);

  const selectedProduct = useMemo(
    () => getProduct(effectiveValues.product),
    [effectiveValues.product],
  );

  const sizeOptions = selectedProduct?.variants?.map((variant) => variantLabel(variant)) ?? [];
  const hasSizeOptions = sizeOptions.length > 0;
  // A legacy size-only link is kept as supplied instead of guessing a coil length.
  const legacySize =
    effectiveValues.size && !sizeOptions.includes(effectiveValues.size)
      ? effectiveValues.size
      : '';

  const setField = (field: EnquiryField, value: string) => {
    setTouched((current) => {
      const next = new Set(current);
      next.add(field);
      // Changing the product invalidates a size chosen for the previous one.
      if (field === 'product') next.add('size');
      return next;
    });
    setValues((current) =>
      field === 'product'
        ? { ...current, product: value, size: '' }
        : { ...current, [field]: value },
    );
    setErrors((current) => ({ ...current, [field]: undefined }));
    setDraft(null);
    setStatus('idle');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;

    const nextErrors = validateEnquiry(effectiveValues);
    setErrors(nextErrors);
    setDraft(null);
    setCopied(false);

    if (Object.keys(nextErrors).length > 0) {
      setStatus('idle');
      const first = firstInvalidField(nextErrors);
      // Wait for React to commit the error attributes before focusing.
      const focusFirstInvalid = () => {
        const target = first
          ? formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)
          : formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        target?.focus();
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(focusFirstInvalid);
      else window.setTimeout(focusFirstInvalid, 0);
      return;
    }

    const enquiry = normalizeEnquiry(effectiveValues, selectedProduct?.name);
    const mailto = buildEnquiryMailto(enquiry);

    /* Without EmailJS credentials the form still prepares a mailto draft. */
    if (!config) {
      setDraft(mailto);
      return;
    }

    setStatus('sending');
    try {
      await deliverEnquiry(config, enquiryEmailParams(enquiry));
      setStatus('sent');
    } catch {
      setStatus('error');
      setDraft(mailto);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Request a quote"
        backgroundImage="/images/catalogue/green-super.webp"
        description={
          emailConfigured
            ? 'Tell us what you need and send it directly to our team. We will follow up with you.'
            : 'Tell us what you need. We will create a draft email ready for you to send from your inbox.'
        }
      />

      <section className="section-surface py-8 md:py-12" aria-label="Enquiry form">
        <div className="site-container grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start">
          <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-[var(--primary)]/25 bg-[var(--card)] px-4 py-3 text-sm">
              <span className="mono-label text-[var(--color-muted-foreground)]">Selected</span>
              <span className="font-semibold">
                {selectedProduct?.name ?? 'Choose a product below'}
              </span>
              {effectiveValues.size && (
                <span className="spec-value rounded bg-[var(--muted)] px-2 py-0.5 text-xs">
                  {effectiveValues.size}
                </span>
              )}
              <span className="text-xs text-[var(--color-muted-foreground)]">
                Both values stay editable in the form.
              </span>
            </div>
            <fieldset className="tech-frame rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-8">
              <legend className="flex items-center gap-2 px-1 text-sm font-semibold">
                <ClipboardList aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                Product and requirement
              </legend>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium">Product</span>
                  <Select
                    name="product"
                    value={effectiveValues.product}
                    onChange={(event) => setField('product', event.target.value)}
                    aria-invalid={Boolean(errors.product)}
                    aria-describedby={errors.product ? 'error-product' : undefined}
                  >
                    <option value="">Select a product or range</option>
                    {categories.map((category) => (
                      <optgroup key={category.id} label={category.label}>
                        {products
                          .filter((product) => product.category === category.id)
                          .map((product) => (
                            <option key={product.slug} value={product.slug}>
                              {product.name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </Select>
                  {errors.product && <p id="error-product" className="mt-1 text-sm text-[var(--destructive)]">{errors.product}</p>}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Size or variant</span>
                  {hasSizeOptions ? (
                    <Select
                      name="size"
                      value={effectiveValues.size}
                      onChange={(event) => setField('size', event.target.value)}
                      aria-invalid={Boolean(errors.size)}
                      aria-describedby={errors.size ? 'error-size' : undefined}
                    >
                      <option value="">Select a size or variant</option>
                      {legacySize && <option value={legacySize}>{legacySize}</option>}
                      {sizeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                      <option value="to confirm">Size to confirm</option>
                    </Select>
                  ) : (
                    <Input
                      name="size"
                      value={effectiveValues.size}
                      onChange={(event) => setField('size', event.target.value)}
                      placeholder="Describe the size or write “to confirm”"
                      aria-invalid={Boolean(errors.size)}
                      aria-describedby={errors.size ? 'error-size' : undefined}
                    />
                  )}
                  {errors.size && <p id="error-size" className="mt-1 text-sm text-[var(--destructive)]">{errors.size}</p>}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Quantity</span>
                  <Input
                    name="quantity"
                    value={effectiveValues.quantity}
                    onChange={(event) => setField('quantity', event.target.value)}
                    placeholder="e.g. 2 coils"
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={errors.quantity ? 'error-quantity' : undefined}
                  />
                  {errors.quantity && <p id="error-quantity" className="mt-1 text-sm text-[var(--destructive)]">{errors.quantity}</p>}
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium">Additional details</span>
                  <Textarea
                    name="requirements"
                    value={effectiveValues.requirements}
                    onChange={(event) => setField('requirements', event.target.value)}
                    placeholder="Anything else we should know"
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className="tech-frame rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-8">
              <legend className="flex items-center gap-2 px-1 text-sm font-semibold">
                <Mail aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                Your details
              </legend>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Name</span>
                  <Input
                    name="name"
                    value={effectiveValues.name}
                    onChange={(event) => setField('name', event.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'error-name' : undefined}
                  />
                  {errors.name && <p id="error-name" className="mt-1 text-sm text-[var(--destructive)]">{errors.name}</p>}
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Company</span>
                  <Input
                    name="company"
                    value={effectiveValues.company}
                    onChange={(event) => setField('company', event.target.value)}
                    autoComplete="organization"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Phone</span>
                  <Input
                    name="phone"
                    type="tel"
                    value={effectiveValues.phone}
                    onChange={(event) => setField('phone', event.target.value)}
                    autoComplete="tel"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Email</span>
                  <Input
                    name="email"
                    type="email"
                    value={effectiveValues.email}
                    onChange={(event) => setField('email', event.target.value)}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'error-email' : undefined}
                  />
                  {errors.email && <p id="error-email" className="mt-1 text-sm text-[var(--destructive)]">{errors.email}</p>}
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium">Location</span>
                  <Input
                    name="location"
                    value={effectiveValues.location}
                    onChange={(event) => setField('location', event.target.value)}
                    autoComplete="address-level2"
                  />
                </label>
              </div>
            </fieldset>

            <Button
              type="submit"
              variant="default"
              size="lg"
              className="w-full sm:w-auto"
              disabled={status === 'sending'}
            >
              {status === 'sending' ? (
                <>
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : emailConfigured ? (
                <>
                  Send enquiry <Send aria-hidden="true" className="h-4 w-4" />
                </>
              ) : (
                <>
                  Prepare enquiry email <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </Button>

            {status === 'sent' && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm"
              >
                <p className="flex items-center gap-2 font-semibold text-emerald-900">
                  <Check aria-hidden="true" className="h-5 w-5 text-emerald-600" /> Enquiry sent.
                </p>
                <p className="mt-2 text-sm text-emerald-800">
                  We received your details and will follow up with you directly.
                </p>
              </div>
            )}

            {status === 'error' && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                  Automatic sending failed. Use the email draft below or call us directly.
                </p>
              </div>
            )}

            {draft && (
              <div role="status" className="rounded-xl border border-[var(--primary)]/30 bg-[var(--card)] p-6 shadow-sm">
                <p className="flex items-center gap-2 font-semibold">
                  <Check aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" /> Your enquiry is ready.
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
                  Open your email app to review and send it. No message has been sent yet.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={draft}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4" /> Open email app
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(decodeURIComponent(draft.replace(/^mailto:/, '').replace(/\+/g, ' ')));
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                  >
                    {copied ? 'Copied' : 'Copy enquiry draft'}
                  </Button>
                </div>
              </div>
            )}
          </form>

          <aside className="space-y-6">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <h2 className="text-lg font-semibold">Speak to us directly</h2>
              <ul className="mt-5 space-y-4">
                {company.phones.map((phone) => (
                  <li key={phone.href}>
                    <a href={phone.href} className="inline-flex items-center gap-3 hover:text-[var(--primary)]">
                      <Phone aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" /> {phone.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={company.emailHref} className="inline-flex break-all items-center gap-3 hover:text-[var(--primary)]">
                    <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                    <span className="text-xs sm:text-sm">{company.email}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <div className="flex items-center gap-2 font-semibold">
                <FileText aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                Catalogue reference
              </div>
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                Check our product catalogue for detailed size, fitting-type, and wall-thickness tables.
              </p>
              <a
                href={company.catalogueHref}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                Open catalogue <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
              {selectedProduct && (
                <p className="mt-2 text-xs text-[var(--color-muted-foreground)]">
                  {selectedProduct.name}
                </p>
              )}
              <dl className="mt-2 space-y-1 text-xs text-[var(--color-muted-foreground)]">
                <div>
                  <dt className="inline font-semibold text-[var(--foreground)]">Office: </dt>
                  <dd className="inline">{company.office}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[var(--foreground)]">
                    Manufacturing unit (Radhe):{' '}
                  </dt>
                  <dd className="inline">{company.unit}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>

      <section className="py-10 md:py-14" aria-label="Office location">
        <div className="site-container">
          <SectionHeading
            eyebrow="Visit us"
            title="Our office"
            description="Drop by our office in Rajkot or send us your enquiry — we will respond directly."
          />
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm aspect-video">
            <iframe
              title="Nexaura Polyplast office location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(company.office)}&output=embed`}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
