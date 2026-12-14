import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { send } from '@emailjs/browser';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { ContactPage } from '@/pages/ContactPage';

vi.mock('@emailjs/browser', () => ({ send: vi.fn().mockResolvedValue(undefined) }));

const sendMock = vi.mocked(send);

function renderJourney(initial: string) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function configureEmail() {
  vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service_test');
  vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template_test');
  vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public_test');
}

async function openQuote(product: string, size?: string) {
  const user = userEvent.setup();
  const query = size ? `?size=${encodeURIComponent(size)}` : '';
  const view = renderJourney(`/products/${product}${query}`);

  const links = await screen.findAllByRole('link', {
    name: size ? /add to enquiry/i : /request a quote/i,
  });
  const link =
    links.find(
      (candidate) =>
        new URLSearchParams(candidate.getAttribute('href')?.split('?')[1] ?? '').get('product') ===
        product,
    ) ?? links[0];
  const params = new URLSearchParams(link.getAttribute('href')?.split('?')[1] ?? '');
  expect(params.get('product')).toBe(product);
  if (size) expect(params.get('size')).toBe(size);
  else expect(params.get('size')).toBeNull();

  await user.click(link);
  const sizeInput = await screen.findByLabelText('Size or variant');
  expect(screen.getByLabelText('Product')).toHaveValue(product);
  expect(sizeInput).toHaveValue(size ?? '');
  return { user, sizeInput, view };
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Quantity'), '2 coils');
  await user.type(screen.getByLabelText('Name'), 'Test Buyer');
  await user.type(screen.getByLabelText('Phone'), '+91 90000 00000');
  await user.click(screen.getByRole('button', { name: /send enquiry/i }));
  await waitFor(() => expect(sendMock).toHaveBeenCalled());
  return sendMock.mock.calls.at(-1)!;
}

beforeEach(() => {
  sendMock.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('product → variant → contact → submission', () => {
  it('keeps 150 mm coil lengths distinguishable through the EmailJS payload', async () => {
    configureEmail();
    const specifications: string[] = [];

    for (const size of ['150 mm, 15 m coil', '150 mm, 30 m coil']) {
      const { user, view } = await openQuote('com-green', size);
      const [, , params] = await fillAndSubmit(user);
      const payload = params as Record<string, string>;

      expect(payload.size).toBe(size);
      expect(payload.subject).toContain(size);
      expect(payload.message).toContain(size);
      specifications.push(payload.size);
      view.unmount();
    }

    expect(new Set(specifications).size).toBe(2);
  });

  it('carries an inch-based variant end to end', async () => {
    configureEmail();
    const size = '1/2 in, 30 m coil';
    const { user, view } = await openQuote('pvc-braided-hose-pipe', size);
    const [serviceId, templateId, params] = await fillAndSubmit(user);

    expect(serviceId).toBe('service_test');
    expect(templateId).toBe('template_test');
    expect((params as Record<string, string>).size).toBe(size);
    view.unmount();
  });

  it('includes the specification in the fallback email draft when EmailJS is not configured', async () => {
    const size = '150 mm, 30 m coil';
    const { user, view } = await openQuote('com-green', size);

    await user.type(screen.getByLabelText('Quantity'), '2 coils');
    await user.type(screen.getByLabelText('Name'), 'Test Buyer');
    await user.type(screen.getByLabelText('Phone'), '+91 90000 00000');
    await user.click(screen.getByRole('button', { name: /prepare enquiry email/i }));

    const link = await screen.findByRole('link', { name: /open email app/i });
    const decoded = decodeURIComponent((link.getAttribute('href') ?? '').replace(/^mailto:/, ''));
    expect(decoded).toContain(size);
    expect(sendMock).not.toHaveBeenCalled();
    view.unmount();
  });

  it('keeps buyer input and drafts the specification when sending fails', async () => {
    configureEmail();
    sendMock.mockRejectedValueOnce(new Error('network down'));
    const size = '150 mm, 15 m coil';
    const { user, view } = await openQuote('com-green', size);

    await user.type(screen.getByLabelText('Quantity'), '2 coils');
    await user.type(screen.getByLabelText('Name'), 'Test Buyer');
    await user.type(screen.getByLabelText('Phone'), '+91 90000 00000');
    await user.click(screen.getByRole('button', { name: /send enquiry/i }));

    expect(await screen.findByText(/Automatic sending failed/i)).toBeInTheDocument();
    const link = await screen.findByRole('link', { name: /open email app/i });
    const decoded = decodeURIComponent((link.getAttribute('href') ?? '').replace(/^mailto:/, ''));
    expect(decoded).toContain(size);
    expect(screen.getByLabelText('Name')).toHaveValue('Test Buyer');
    expect(screen.getByLabelText('Quantity')).toHaveValue('2 coils');
    view.unmount();
  });

  it('handles a product without variants and focuses the first invalid field', async () => {
    configureEmail();
    const { user, sizeInput, view } = await openQuote('hdpe-pipe');

    await user.click(screen.getByRole('button', { name: /send enquiry/i }));

    await waitFor(() => expect(sizeInput).toHaveFocus());
    expect(
      screen.getByText('Add a size or variant, or write “to confirm”.'),
    ).toBeInTheDocument();
    expect(sendMock).not.toHaveBeenCalled();
    view.unmount();
  });
});

describe('contact hydration and edits', () => {
  it('applies URL values after hydration but keeps buyer edits', async () => {
    const user = userEvent.setup();
    renderJourney('/contact?product=com-green&size=150%20mm%2C%2015%20m%20coil');

    const sizeSelect = await screen.findByLabelText('Size or variant');
    await waitFor(() => expect(sizeSelect).toHaveValue('150 mm, 15 m coil'));

    await user.selectOptions(sizeSelect, '150 mm, 30 m coil');
    expect(sizeSelect).toHaveValue('150 mm, 30 m coil');
    expect(screen.getByLabelText('Product')).toHaveValue('com-green');
    cleanup();
  });

  it('preserves a legacy size-only URL without assigning a coil length', async () => {
    renderJourney('/contact?product=com-green&size=150%20mm');

    const sizeSelect = (await screen.findByLabelText('Size or variant')) as HTMLSelectElement;
    await waitFor(() => expect(sizeSelect.value).toBe('150 mm'));
    expect([...sizeSelect.options].map((option) => option.textContent)).toContain('150 mm');
  });
});
