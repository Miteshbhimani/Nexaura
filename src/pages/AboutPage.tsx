import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Facebook, Instagram, Layers3, Mail, MapPin, Phone } from 'lucide-react';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { FeatureCard } from '@/components/sections/FeatureCard';
import { PageHero } from '@/components/sections/PageHero';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { company } from '@/data/catalogue';

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Nexaura Polyplast"
        title="A manufacturing and supply partner for piping products"
        backgroundImage="/images/catalogue/hdpe-straight-pipes.webp"
        description="We manufacture, source and supply PVC and HDPE piping products from our unit in Metoda, Gujarat, with the catalogue as the reference for every size and configuration."
      >
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            to="/contact?intent=quote"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--secondary)] px-6 text-sm font-semibold text-white shadow-lg shadow-[var(--secondary)]/25 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90"
          >
            Request a quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center rounded-lg border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
          >
            Explore products
          </Link>
        </div>
      </PageHero>

      <section aria-labelledby="manufacturing-heading" className="py-10 md:py-14">
        <div className="site-container grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <p className="eyebrow">Manufacturing</p>
            <h2 id="manufacturing-heading" className="display-section mt-3">
              Made and finished at our Metoda unit
            </h2>
            <div className="mt-5 max-w-2xl space-y-4 text-sm leading-relaxed text-[var(--color-muted-foreground)] sm:text-base">
              <p>
                Nexaura Polyplast manufactures and supplies PVC and HDPE piping products from its
                unit in the Radhe Industrial Zone at Metoda, on the Jamnagar–Rajkot Highway. The
                unit covers extrusion of hose and pipe, moulding and assembly of fittings, coil
                winding, inspection and packing for the ranges in our catalogue.
              </p>
              <p>
                The range spans PVC suction hose, braided and garden pipe, heavy-duty construction
                hose, petrol pipe, rigid PVC fittings, SWR Selffit and Ringfit drainage fittings,
                and HDPE pipe. Inputs include flexible PVC compound, uPVC for moulded fittings,
                elastomeric sealing rings and PE100/PE80 HDPE compound.
              </p>
              <p>
                Each run is checked against its catalogue reference: diameter or inch size, coil
                length, weight range and finish. Where an item sits outside the unit's production
                range, it is sourced from vetted manufacturing partners and held to the same
                dimensional checks before it is quoted or dispatched.
              </p>
            </div>
          </div>

          <aside className="tech-frame rounded-lg border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <p className="mono-label text-[var(--color-muted-foreground)]">Manufacturing unit</p>
            <p className="mt-2 flex gap-2 text-sm">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
              {company.unit}
            </p>
            <p className="mono-label mt-6 text-[var(--color-muted-foreground)]">Office</p>
            <p className="mt-2 flex gap-2 text-sm">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
              {company.office}
            </p>
            <p className="mono-label mt-6 text-[var(--color-muted-foreground)]">Product coverage</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {[
                'PVC Suction Hose Pipe',
                'PVC Braided Hose Pipe',
                'PVC Garden Pipe',
                'Rigid PVC & Agricultural Fittings',
                'SWR Selffit & Ringfit',
                'HDPE Pipes',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[var(--accent)]" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={company.catalogueHref}
              download
              className="mt-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              Download the catalogue PDF
            </a>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="process-heading"
        className="section-surface border-y border-[var(--border)] py-10 md:py-14"
      >
        <div className="site-container">
          <p className="eyebrow">Process</p>
          <h2 id="process-heading" className="display-section mt-3">
            From compound to packed coil
          </h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Material intake',
                text: 'PVC, uPVC and HDPE compound, plus elastomeric rings, are checked against the product they are intended for.',
              },
              {
                title: 'Extrusion & moulding',
                text: 'Hose and pipe are extruded; fittings are moulded and assembled to the catalogue profile.',
              },
              {
                title: 'Inspection',
                text: 'Diameter or inch size, coil length, weight range and finish are checked against the reference, with units recorded.',
              },
              {
                title: 'Coiling & packing',
                text: 'Coils are wound, marked and packed for dispatch, and the selected configuration stays on the enquiry.',
              },
            ].map((step, index) => (
              <li key={step.title} className="border-t border-[var(--border)] pt-4">
                <span className="mono-label text-[var(--accent)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-10 md:py-14" aria-labelledby="about-heading">
        <div className="site-container">
          <SectionHeading
            eyebrow="How we work"
            title="Clear references, direct coordination"
            description="Explore our full catalogue and submit enquiries directly to verify technical specifications before ordering."
          />
          <span id="about-heading" className="sr-only">About Nexaura Polyplast</span>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <FeatureCard
              icon={Layers3}
              title="What we do"
              description="Our catalogue brings together suction hoses, PVC hoses and pipes, rigid PVC fittings, SWR Selffit and Ringfit ranges, and HDPE pipe so you can check sizes and options before you enquire."
            />
            <FeatureCard
              icon={ClipboardList}
              title="How enquiries are handled"
              description="Tell us the product, size or variant, quantity, and delivery location. We will coordinate options and respond directly. Pricing is provided upon request based on your order requirements."
            />
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 section-surface" aria-labelledby="facility-heading">
        <div className="site-container">
          <SectionHeading
            eyebrow="Our facility"
            title="Nexaura Polyplast works"
            description="Our office, warehouse and production line where your piping products are sourced and supplied."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <figure className="tech-frame tech-frame-sm rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm">
              <img
                src="/images/context/office-exterior.webp"
                alt="Nexaura Polyplast office exterior"
                loading="lazy"
                className="h-72 w-full object-cover"
              />
            </figure>
            <figure className="tech-frame tech-frame-sm rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm">
              <img
                src="/images/context/warehouse-interior.webp"
                alt="Nexaura Polyplast warehouse interior"
                loading="lazy"
                className="h-72 w-full object-cover"
              />
            </figure>
            <figure className="tech-frame tech-frame-sm rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm">
              <img
                src="/images/context/production-line.webp"
                alt="Nexaura Polyplast production line"
                loading="lazy"
                className="h-72 w-full object-cover"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section-surface py-10 md:py-14" aria-labelledby="contact-heading">
        <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-stretch">
          <div className="flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <p className="eyebrow">Get in touch</p>
            <h2 id="contact-heading" className="mt-3 text-2xl font-semibold">Talk to the team</h2>
            <ul className="mt-6 space-y-4">
              {company.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className="inline-flex items-center gap-3 hover:text-[var(--primary)]">
                    <Phone aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" /> {phone.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={company.emailHref} className="inline-flex break-all items-center gap-3 hover:text-[var(--primary)]">
                  <Mail aria-hidden="true" className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                  <span className="text-sm sm:text-base">{company.email}</span>
                </a>
              </li>
            </ul>
            <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--color-muted-foreground)]">
              Follow us
            </h3>
            <ul className="mt-3 flex flex-wrap gap-3">
              {company.social.map((social) => {
                const Icon = social.label === 'Instagram' ? Instagram : Facebook;
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border)] px-3 text-sm font-medium transition-colors hover:bg-[var(--muted)] hover:text-[var(--primary)]"
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                      {social.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                to="/contact?intent=quote"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--secondary)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Request a quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-6">
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
              <div className="photo-tile aspect-[4/3] rounded-none border-0">
                <img
                  src="/images/catalogue/hdpe-straight-pipes.webp"
                  alt="HDPE pipes pictured in the Nexaura Polyplast catalogue"
                  width={600}
                  height={441}
                  loading="lazy"
                  className="h-full w-full object-contain p-5"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <MapPin aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
                <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.12em]">Office</h3>
                <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">{company.office}</p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <MapPin aria-hidden="true" className="h-5 w-5 text-[var(--primary)]" />
                <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.12em]">Manufacturing unit</h3>
                <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">{company.unit}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
