import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUp, Download, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { company } from '@/data/catalogue';
import { RouteLoading } from '@/components/routing/RouteLoading';

const navigation = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/export', label: 'Export', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const onContactPage = pathname.startsWith('/contact');
  // Escape closes the mobile menu and restores focus to its trigger.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur">
      <div className="hidden border-b border-[var(--border)]/70 bg-[var(--foreground)] text-[var(--background)] lg:block">
        <div className="site-container flex h-8 items-center justify-between text-xs">
          <span className="flex items-center gap-3 font-medium">
            B2B Piping &amp; Fittings Supply · Rajkot &amp; Metoda, Gujarat
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <span className="mono-label opacity-70">22.30°N · 70.80°E</span>
          </span>
          <div className="flex items-center gap-5">
            {company.phones.map((phone) => (
              <a
                key={phone.href}
                href={phone.href}
                className="inline-flex items-center gap-1.5 opacity-80 transition-opacity hover:opacity-100"
              >
                <Phone aria-hidden="true" className="h-3 w-3" />
                {phone.label}
              </a>
            ))}
            <a
              href={company.emailHref}
              className="inline-flex items-center gap-1.5 opacity-80 transition-opacity hover:opacity-100"
            >
              <Mail aria-hidden="true" className="h-3 w-3" />
              {company.email}
            </a>
          </div>
        </div>
      </div>
      <div className="site-container flex min-h-16 items-center justify-between gap-4 md:grid md:grid-cols-[auto_1fr_auto]">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Nexaura Polyplast home">
          <img src="/images/catalogue/nexaura-logo.webp" alt="" width={38} height={26} className="h-8 w-auto" />
          <span className="text-sm font-semibold tracking-tight sm:text-base">Nexaura Polyplast</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center justify-center gap-1 md:flex">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) =>
                `relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--primary)]'
                    : 'text-[var(--color-muted-foreground)] hover:text-[var(--foreground)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!onContactPage && (
            <Link
              to="/contact"
              className="inline-flex min-h-10 items-center rounded-md border border-[var(--border)] px-4 text-sm font-medium transition-colors hover:bg-[var(--muted)]"
            >
              Email us
            </Link>
          )}
          {!onContactPage && (
            <Link
              to="/contact?intent=quote"
              className="inline-flex min-h-10 items-center rounded-md bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Request a quote
            </Link>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-11 w-11 items-center justify-center justify-self-end rounded-md border border-[var(--border)] md:hidden"
        >
          {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="animate-nexaura-menu border-t border-[var(--border)] bg-[var(--background)] md:hidden"
          >
            <div className="site-container flex flex-col gap-1 py-3">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[var(--muted)] text-[var(--primary)]'
                        : 'text-[var(--color-muted-foreground)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {!onContactPage && (
                <Link
                  to="/contact?intent=quote"
                  onClick={closeMenu}
                  className="mt-2 inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--primary)] px-4 text-sm font-semibold text-white"
                >
                  Request a quote
                </Link>
              )}
            </div>
          </nav>
        )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="sky-hero blueprint-grid border-t border-[var(--border)]">
      <div className="site-container py-14">
        <div aria-hidden="true" className="mb-10 flex items-center gap-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent)]" />
          <span className="h-px flex-1 bg-[var(--border)]" />
          <span className="mono-label text-[var(--color-muted-foreground)]">NXA / B2B Piping Supply</span>
          <span className="h-px flex-1 bg-[var(--border)]" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[var(--accent)]" />
        </div>
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Link to="/" className="flex items-center gap-2.5" aria-label="Nexaura Polyplast home">
              <img src="/images/catalogue/nexaura-logo.webp" alt="" width={120} height={82} className="h-11 w-auto" />
              <span className="text-base font-semibold">Nexaura Polyplast</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-[var(--color-muted-foreground)]">
              Sourcing and supply partner for PVC and HDPE piping products and fittings.
            </p>
          </div>

          <FooterColumn title="Products" links={[
            { label: 'All products', to: '/products' },
            { label: 'Suction hoses', to: '/products?category=pvc-suction-hose' },
            { label: 'Rigid fittings', to: '/products?category=rigid-pvc-fittings' },
            { label: 'HDPE pipes', to: '/products?category=hdpe-pipes' },
          ]} />
          <FooterColumn title="Company" links={[
            { label: 'About', to: '/about' },
            { label: 'Export', to: '/export' },
            { label: 'Request a quote', to: '/contact?intent=quote' },
            { label: 'Catalogue', to: '/products' },
          ]} />
          <div>
            <h2 className="text-sm font-semibold">Support</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {company.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className="inline-flex items-center gap-2 text-[var(--color-muted-foreground)] hover:text-[var(--primary)]">
                    <Phone aria-hidden="true" className="h-4 w-4" /> {phone.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={company.emailHref} className="inline-flex break-all items-center gap-2 text-[var(--color-muted-foreground)] hover:text-[var(--primary)]">
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0" /> <span className="text-xs sm:text-sm">{company.email}</span>
                </a>
              </li>
              <li>
                <a href={company.catalogueHref} download className="inline-flex items-center gap-2 text-[var(--color-muted-foreground)] hover:text-[var(--primary)]">
                  <Download aria-hidden="true" className="h-4 w-4" /> Download PDF
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--color-muted-foreground)]">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span aria-hidden="true" className="mono-label opacity-70">
              22.3039°N · 70.8022°E
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-[var(--border)] sm:block" />
            © 2026 Nexaura Polyplast. Specifications and product details subject to final
            confirmation upon order.
          </p>
          <a
            href="#main-content"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 font-semibold text-[var(--foreground)] hover:bg-[var(--muted)]"
          >
            Back to top <ArrowUp aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: Array<{ label: string; to: string }> }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="text-[var(--color-muted-foreground)] hover:text-[var(--primary)]">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteLayout() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--primary)] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteLoading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <a
        href={company.whatsapp.messageHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl transition-transform hover:scale-105 focus-visible:outline-offset-4"
      >
        <MessageCircle aria-hidden="true" className="h-7 w-7" />
      </a>
    </div>
  );
}
