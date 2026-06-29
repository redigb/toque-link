"use client";

import Link from "next/link";
import GSAPReveal from "@/components/GSAPReveal";
import HorizontalGallery from "@/components/HorizontalGallery";

const catalogTypes = [
  {
    title: "Miel & Arena",
    label: "Bakery / coffee",
    description: "A warm storefront for handmade products, bundles and message-based orders.",
    image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1200&q=85",
    accent: "#c26a2e",
  },
  {
    title: "Casa Verde",
    label: "Pantry / local shop",
    description: "A clean catalog to organize products, categories and availability without friction.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85",
    accent: "#14b8a6",
  },
];

const featureCards = [
  { title: "Image first", label: "Gallery", image: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=80" },
  { title: "Brand-led theme", label: "Identity", image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=900&q=80" },
  { title: "Clear mobile view", label: "Catalog", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80" },
  { title: "Organized products", label: "Inventory", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80" },
  { title: "Bio and QR link", label: "Channels", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80" },
  { title: "Low-friction order", label: "Conversion", image: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=900&q=80" },
];

// gallery data lives in HorizontalGallery component

const specs = [
  { label: "Publishing", value: "5 min" },
  { label: "View", value: "Mobile" },
  { label: "Load", value: "1 query" },
  { label: "Channel", value: "Flexible" },
];

function ImagePanel({ image, title, className = "" }: { image: string; title: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[2rem] bg-slate-950 ${className}`}>
      <div
        role="img"
        aria-label={title}
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
    </div>
  );
}

export default function LandingEditorialSections() {
  return (
    <>
      {/* ── STATS BAR ── */}
      <section className="border-y border-border-accent bg-background">
        <GSAPReveal
          triggerScroll
          animateChildren
          stagger={0.08}
          yOffset={20}
          duration={0.7}
          className="grid grid-cols-2 md:grid-cols-4"
        >
          {specs.map((spec) => (
            <div key={spec.label} className="border-b border-r border-border-accent p-7 text-center last:border-r-0 md:border-b-0 lg:p-10">
              <p className="text-sm font-black uppercase tracking-[0.14em] text-secondary-text">{spec.label}</p>
              <p className="mt-3 text-4xl font-black tracking-[-0.055em] text-primary-text lg:text-5xl">{spec.value}</p>
            </div>
          ))}
        </GSAPReveal>
      </section>

      {/* ── ESENCIAS ── */}
      <section id="essence" className="bg-background px-5 py-24 sm:px-8 lg:py-36">
        <div className="mx-auto max-w-[92rem]">
          <div className="mb-14 grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
            <GSAPReveal triggerScroll yOffset={40} duration={1} className="">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">Visual essences</p>
                <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-6xl lg:text-7xl">
                  Every business needs a different scene.
                </h2>
              </div>
            </GSAPReveal>
            <GSAPReveal triggerScroll yOffset={30} delay={0.15} duration={1} className="">
              <p className="max-w-3xl text-xl font-semibold leading-relaxed text-secondary-text lg:justify-self-end lg:text-2xl">
                The reference works with product, atmosphere and bold imagery. ToqueLink turns that idea into catalogs for real businesses: bakeries, fashion, local shops, services and personal brands.
              </p>
            </GSAPReveal>
          </div>

          <GSAPReveal
            triggerScroll
            animateChildren
            stagger={0.12}
            yOffset={60}
            scaleFrom={0.97}
            duration={1}
            className="grid gap-5 lg:grid-cols-2"
          >
            {catalogTypes.map((catalog) => (
              <article key={catalog.title} className="group relative min-h-[620px] overflow-hidden rounded-[2.5rem] bg-slate-950 p-6 text-white sm:p-8">
                <div
                  role="img"
                  aria-label={catalog.title}
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${catalog.image})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
                <div className="relative z-10 flex h-full min-h-[560px] flex-col justify-between">
                  <div className="w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-black uppercase tracking-[0.14em] backdrop-blur-md">
                    {catalog.label}
                  </div>
                  <div className="grid gap-5 lg:grid-cols-[1fr_230px] lg:items-end">
                    <div>
                      <h3 className="text-5xl font-black leading-[0.88] tracking-[-0.065em] sm:text-6xl">{catalog.title}</h3>
                      <p className="mt-5 max-w-lg text-lg font-semibold leading-relaxed text-white/75">{catalog.description}</p>
                    </div>
                    <div className="rounded-[1.75rem] border border-white/15 bg-white/12 p-3 backdrop-blur-xl">
                      <div className="rounded-[1.35rem] bg-[#faf9f6] p-3 text-slate-950">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">Mobile view</span>
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: catalog.accent }} />
                        </div>
                        <div className="grid gap-2">
                          {["Hero product", "Weekly bundle", "Quick order"].map((item) => (
                            <div key={item} className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
                              <div className="h-10 w-10 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url(${catalog.image})` }} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-black">{item}</p>
                                <p className="text-[10px] font-bold text-slate-500">Available</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </GSAPReveal>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="bg-surface/30 px-5 py-24 sm:px-8 lg:py-36">
        <div className="mx-auto max-w-[92rem]">
          <GSAPReveal triggerScroll yOffset={40} duration={1} className="mb-14 text-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">ToqueLink system</p>
              <h2 className="mx-auto mt-5 max-w-5xl text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-6xl lg:text-7xl">
                The full experience, from image to order.
              </h2>
            </div>
          </GSAPReveal>

          <GSAPReveal
            triggerScroll
            animateChildren
            stagger={0.07}
            yOffset={50}
            scaleFrom={0.96}
            duration={0.9}
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {featureCards.map((feature) => (
              <article key={feature.title} className="group">
                <ImagePanel image={feature.image} title={feature.title} className="aspect-[4/3]" />
                <div className="py-6">
                  <p className="mb-2 text-sm font-black uppercase tracking-[0.14em] text-secondary-text">{feature.label}</p>
                  <h3 className="text-2xl font-black tracking-[-0.04em] text-primary-text">{feature.title}</h3>
                </div>
              </article>
            ))}
          </GSAPReveal>
        </div>
      </section>

      {/* ── GALLERY — horizontal scroll pinned via GSAP ── */}
      <HorizontalGallery />

      {/* ── BENEFITS ── */}
      <section className="bg-primary-text px-5 py-24 text-background sm:px-8 lg:py-36">
        <div className="mx-auto grid max-w-[92rem] gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <GSAPReveal triggerScroll yOffset={50} duration={1.1} className="">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">Catalog experience</p>
              <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
                Everything is clear so customers decide faster.
              </h2>
            </div>
          </GSAPReveal>
          <GSAPReveal
            triggerScroll
            animateChildren
            stagger={0.09}
            yOffset={40}
            scaleFrom={0.97}
            duration={0.85}
            delay={0.1}
            className="grid gap-4 sm:grid-cols-2"
          >
            {[
              ["Visible products", "Large photos, clear prices and categories that are easy to browse."],
              ["Brand presence", "Colors, cover image and style so the catalog feels like yours."],
              ["No-confusion shopping", "Customers build their order and know exactly what they are requesting."],
              ["Share-ready link", "Use it on Instagram, TikTok, WhatsApp, QR codes or physical cards."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-[2rem] border border-background/10 bg-background/[0.04] p-7">
                <h3 className="text-2xl font-black tracking-[-0.04em]">{title}</h3>
                <p className="mt-4 text-base font-semibold leading-relaxed text-background/60">{text}</p>
              </div>
            ))}
          </GSAPReveal>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="bg-background px-5 py-24 text-center sm:px-8 lg:py-36">
        <GSAPReveal triggerScroll yOffset={60} scaleFrom={0.95} duration={1.1} className="mx-auto max-w-5xl">
          <div>
            <h2 className="text-6xl font-black leading-[0.86] tracking-[-0.07em] text-primary-text sm:text-8xl lg:text-9xl">
              Your catalog should not look generic.
            </h2>
            <p className="mx-auto mt-8 max-w-3xl text-2xl font-semibold leading-relaxed text-secondary-text">
              Create a storefront with identity, structure and a conversion channel to sell from any bio, QR code or message.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/login?tab=register" className="rounded-full bg-primary-text px-8 py-4 text-sm font-black text-background hover:opacity-90">
                Design my catalog
              </Link>
              <Link href="/pricing" className="rounded-full border border-border-accent bg-surface px-8 py-4 text-sm font-black text-primary-text hover:bg-border-accent/60">
                View plans
              </Link>
            </div>
          </div>
        </GSAPReveal>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border-accent bg-background px-5 py-14 sm:px-8">
        <GSAPReveal triggerScroll yOffset={30} duration={0.8} className="mx-auto grid max-w-[92rem] gap-12 md:grid-cols-4 lg:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="text-2xl font-black tracking-[-0.05em] text-primary-text">ToqueLink</Link>
            <p className="mt-4 max-w-sm text-base font-semibold leading-relaxed text-secondary-text">
              Custom digital catalogs for small brands that want to look clear, memorable and ready to sell.
            </p>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-black text-primary-text">Product</h4>
            <ul className="space-y-3 text-sm font-semibold text-secondary-text">
              <li><a href="#essence" className="hover:text-primary-text">Essence</a></li>
              <li><a href="#features" className="hover:text-primary-text">System</a></li>
              <li><Link href="/pricing" className="hover:text-primary-text">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-black text-primary-text">Access</h4>
            <ul className="space-y-3 text-sm font-semibold text-secondary-text">
              <li><Link href="/login" className="hover:text-primary-text">Sign in</Link></li>
              <li><Link href="/login?tab=register" className="hover:text-primary-text">Create account</Link></li>
              <li><Link href="/demo" className="hover:text-primary-text">Demo</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-black text-primary-text">Status</h4>
            <div className="flex items-center gap-2.5 text-sm font-black text-secondary-text">
              <span className="relative flex h-3 w-3">
                <span className="animate-pulse-green absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>
              System active
            </div>
          </div>
        </GSAPReveal>
        <div className="mx-auto mt-12 flex max-w-[92rem] flex-col justify-between gap-4 border-t border-border-accent pt-6 text-sm font-semibold text-secondary-text sm:flex-row">
          <span>&copy; 2026 ToqueLink. All rights reserved.</span>
          <span>Visual identity / Mobile catalog / Flexible link</span>
        </div>
      </footer>
    </>
  );
}
