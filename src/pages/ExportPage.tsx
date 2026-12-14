import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Check,
  Container,
  FileCheck2,
  Globe2,
  Handshake,
  PackageCheck,
  Ship,
} from 'lucide-react';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { FaqAccordion, type FaqItem } from '@/components/sections/FaqAccordion';
import { PageHero } from '@/components/sections/PageHero';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { WorldMap } from '@/components/sections/WorldMap';

const steps = [
  {
    title: 'Send your enquiry',
    description:
      'Share the product or catalogue reference, size or variant, quantity, destination country or port, and any packing or marking needs.',
    icon: FileCheck2,
  },
  {
    title: 'Specification check',
    description:
      'We confirm the exact variant, dimensions and fitting type against the catalogue before anything is quoted.',
    icon: BadgeCheck,
  },
  {
    title: 'Quotation',
    description:
      'You receive pricing with packing details, the Incoterm that fits your route, and an indicative lead time.',
    icon: Handshake,
  },
  {
    title: 'Order confirmation',
    description:
      'Once the proforma invoice is agreed, payment terms are locked in and the order enters preparation.',
    icon: PackageCheck,
  },
  {
    title: 'Packing & documents',
    description:
      'Goods are packed and marked to your instruction while the export document set is prepared.',
    icon: Boxes,
  },
  {
    title: 'Shipment',
    description:
      'Cargo is handed to the forwarder at the agreed port and the shipping documents are shared with you.',
    icon: Ship,
  },
];

const regions = [
  {
    name: 'Middle East & Gulf',
    countries: ['UAE', 'Saudi Arabia', 'Oman', 'Qatar', 'Bahrain', 'Kuwait'],
    note: 'Distributors and project suppliers sourcing hoses, HDPE pipe and fittings for irrigation, water supply and construction.',
  },
  {
    name: 'Africa',
    countries: ['Kenya', 'Tanzania', 'Nigeria', 'Egypt', 'Morocco', 'South Africa'],
    note: 'Agricultural and water-supply buyers looking for durable suction hoses, garden lines and pipe fittings.',
  },
  {
    name: 'South Asia',
    countries: ['Nepal', 'Bangladesh', 'Sri Lanka', 'Bhutan'],
    note: 'Wholesalers and retailers consolidating mixed loads of hoses, fittings and HDPE pipe.',
  },
  {
    name: 'South-East Asia',
    countries: ['Singapore', 'Malaysia', 'Indonesia', 'Vietnam'],
    note: 'Trading houses and industrial buyers requesting specification checks and combined shipments.',
  },
  {
    name: 'Europe & the Americas',
    countries: ['Reviewed on request'],
    note: 'Enquiries are assessed case by case for standards, documentation and shipping terms.',
  },
];

const documents = [
  'Commercial invoice and packing list',
  'Bill of lading or airway bill coordination',
  'Certificate of origin',
  'Test and inspection certificates where available',
  'Buyer-specific declarations on request',
  'Shipping marks and packing details',
];

const terms = [
  { label: 'Incoterms', value: 'EXW, FOB, CIF and CFR quoted on request' },
  { label: 'Ports', value: 'Mundra, Pipavav and Nhava Sheva; ICD Ahmedabad for inland cargo' },
  { label: 'Packing', value: 'Coils, bundles, pallets or loose, with buyer marking' },
  { label: 'Consolidation', value: 'Mixed product shipments on request' },
  { label: 'Payment terms', value: 'Confirmed with each proforma invoice' },
];

const faqItems: FaqItem[] = [
  {
    question: 'What should I include in an export enquiry?',
    answer:
      'The product name or catalogue page, size or variant, quantity, destination country or port, preferred Incoterm, and any packing or marking requirements. If a destination has import rules, mention them and we will factor them into the quotation.',
  },
  {
    question: 'Can you ship several products together?',
    answer:
      'Yes. Hoses, pipes and fittings can be consolidated into one shipment, subject to volume and packing. Send the full list and we will work out the most practical mix.',
  },
  {
    question: 'Which ports do you ship from?',
    answer:
      'Most shipments move through Mundra, Pipavav or Nhava Sheva. Inland container depots such as ICD Ahmedabad can be used depending on the destination and forwarder.',
  },
  {
    question: 'Can I order samples before a full shipment?',
    answer:
      'Samples can be arranged for many products. Sample and courier costs are confirmed per request, and the sample charge is discussed against a later order.',
  },
  {
    question: 'Do you offer private labelling?',
    answer:
      'We can discuss packaging marking and labels to your artwork. Regulatory compliance and import registration at the destination remain the buyer’s responsibility.',
  },
  {
    question: 'How is export pricing calculated?',
    answer:
      'Price depends on the product, size, quantity, packing, destination and the Incoterm you choose. Give us those details and we will return a clear quotation.',
  },
];

export function ExportPage() {
  return (
    <>
      <PageHero
        eyebrow="Export enquiries"
        title="Source piping products for your market"
        backgroundImage="/images/catalogue/hdpe-pipe.webp"
        description="From Rajkot, Gujarat, we coordinate export enquiries for PVC and HDPE piping products, hoses and fittings. Tell us your destination, specification and quantity, and we will prepare a quotation with the packing and documents your order needs."
      >
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            to="/contact?intent=quote"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--secondary)] px-6 text-sm font-semibold text-white shadow-lg shadow-[var(--secondary)]/25 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90"
          >
            Request an export quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center rounded-lg border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
          >
            Browse products
          </Link>
        </div>
      </PageHero>

      <section className="py-10 md:py-14" aria-labelledby="export-process-heading">
        <div className="site-container">
          <SectionHeading
            eyebrow="From enquiry to shipment"
            title="How an export order comes together"
            description="A short, documented path so you know what happens at each stage and what we need from you."
          />
          <span id="export-process-heading" className="sr-only">
            Export order process
          </span>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]/10 text-sm font-semibold text-[var(--primary)]">
                      {index + 1}
                    </span>
                    <Icon aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {step.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="section-surface py-10 md:py-14" aria-labelledby="export-regions-heading">
        <div className="site-container">
          <SectionHeading
            eyebrow="Markets & regions"
            title="Where buyers enquire from"
            description="We prepare export quotations for buyers across these regions. Destination-specific rules, documentation and terms are confirmed on each quotation."
          />
          <span id="export-regions-heading" className="sr-only">
            Export regions
          </span>
          <div className="mt-8">
            <WorldMap />
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {regions.map((region, index) => (
              <article
                key={region.name}
                className="tech-frame tech-frame-sm rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="mono-label absolute right-5 top-5 text-[var(--color-muted-foreground)]/50"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-2.5">
                  <Globe2 aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-lg font-semibold">{region.name}</h3>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {region.countries.map((country) => (
                    <li
                      key={country}
                      className="rounded-full border border-[var(--border)] bg-[var(--muted)] px-3 py-1 text-xs font-medium text-[var(--foreground)]"
                    >
                      {country}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {region.note}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14" aria-labelledby="export-documents-heading">
        <div className="site-container grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <FileCheck2 aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
              <h2 id="export-documents-heading" className="text-2xl font-semibold">
                Documents we coordinate
              </h2>
            </div>
            <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
              The exact set depends on the destination and the Incoterm. Tell us what your
              consignee or bank requires and we will confirm what can be provided.
            </p>
            <ul className="mt-5 space-y-3">
              {documents.map((document) => (
                <li key={document} className="flex items-start gap-3 text-sm">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  {document}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <Container aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
              <h2 className="text-2xl font-semibold">Shipping &amp; trade terms</h2>
            </div>
            <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
              Terms are agreed per order, so a quotation always matches your route and volume.
            </p>
            <dl className="mt-5 divide-y divide-[var(--border)]">
              {terms.map((term) => (
                <div key={term.label} className="grid gap-1 py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-sm font-semibold">{term.label}</dt>
                  <dd className="text-sm text-[var(--color-muted-foreground)]">{term.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section-surface py-10 md:py-14" aria-labelledby="export-faq-heading">
        <div className="site-container">
          <SectionHeading
            eyebrow="Export FAQ"
            title="Questions before you ship"
            description="A few things buyers usually ask. If your question is not here, send it with your enquiry and we will answer directly."
          />
          <span id="export-faq-heading" className="sr-only">
            Export frequently asked questions
          </span>
          <div className="mt-8">
            <FaqAccordion items={faqItems} />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
