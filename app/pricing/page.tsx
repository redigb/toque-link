import Link from "next/link";
import { Check, HelpCircle, Sparkles } from "lucide-react";
import Header from "@/components/Header";

const plans = [
  {
    name: "Starter Catalog",
    badge: "Free",
    price: "S/ 0",
    cadence: "forever",
    description: "For publishing your first storefront, validating products and sharing a simple link with customers.",
    cta: "Start free",
    href: "/login?tab=register",
    visual: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85",
    featured: false,
    items: [
      "Up to 15 visible products",
      "Public catalog to share",
      "Basic brand colors",
      "Orders sent through WhatsApp",
      "Ideal for testing your first storefront",
    ],
  },
  {
    name: "Brand Catalog",
    badge: "Pro",
    price: "S/ 30",
    cadence: "per month",
    description: "For businesses that already sell and need a more professional look, more products and better order organization.",
    cta: "Create Pro catalog",
    href: "/login?tab=register",
    visual: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1000&q=85",
    featured: true,
    items: [
      "Unlimited products and images",
      "Complete visual customization",
      "Orders saved in your dashboard",
      "Metrics to understand visits",
      "Ready to grow with your brand",
    ],
  },
];

const comparisons = [
  ["Products", "15 products", "Unlimited"],
  ["Brand image", "Basic colors", "Complete style"],
  ["Orders", "Via WhatsApp", "WhatsApp + records"],
  ["Growth", "For getting started", "For selling with more order"],
];

const fitCards = [
  {
    title: "I am getting started",
    text: "The free plan lets you publish a real catalog, share it on social channels and see whether customers interact.",
    image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "I already sell weekly",
    text: "The Pro plan is a better fit if you need more products, stronger presentation and orders that are easier to review.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
];

const faqs = [
  {
    q: "Can I start for free and upgrade later?",
    a: "Yes. You can publish your first catalog for free and upgrade to Pro when you need more products or a more complete brand image.",
  },
  {
    q: "Do my customers need to create an account?",
    a: "No. Your customers just open the link, view your products and send their order through whichever channel you define.",
  },
  {
    q: "Does ToqueLink charge a commission per order?",
    a: "No. Orders are arranged so the customer contacts you directly. We do not take a percentage of sales.",
  },
  {
    q: "What if I have a lot of products?",
    a: "For large catalogs, the Pro plan is ideal because it places no limits on the number of products or images.",
  },
];

function PlanCard({ plan }: { plan: (typeof plans)[number] }) {
  return (
    <article
      className={`group relative overflow-hidden rounded-[2.5rem] border p-5 shadow-2xl transition-transform duration-500 hover:-translate-y-1 ${
        plan.featured
          ? "border-accent-teal/40 bg-slate-950 text-white shadow-accent-teal/10"
          : "border-border-accent bg-surface/40 text-primary-text shadow-slate-950/5"
      }`}
    >
      {plan.featured && (
        <div className="absolute right-6 top-6 z-20 rounded-full bg-accent-teal px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-white">
          Recommended
        </div>
      )}

      <div className="relative mb-7 aspect-[4/3] overflow-hidden rounded-[2rem] bg-slate-950">
        <div
          role="img"
          aria-label={plan.name}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url(${plan.visual})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 text-white">
          <p className="text-sm font-black uppercase tracking-[0.14em] text-white/60">{plan.badge}</p>
          <h2 className="mt-2 text-4xl font-black leading-[0.9] tracking-[-0.06em]">{plan.name}</h2>
        </div>
      </div>

      <div className="px-2 pb-2">
        <p className={`text-base font-semibold leading-relaxed ${plan.featured ? "text-white/70" : "text-secondary-text"}`}>
          {plan.description}
        </p>

        <div className="my-8 flex items-end gap-2">
          <span className="text-6xl font-black tracking-[-0.07em]">{plan.price}</span>
          <span className={`pb-2 text-sm font-black ${plan.featured ? "text-white/50" : "text-secondary-text"}`}>/{plan.cadence}</span>
        </div>

        <ul className="mb-8 grid gap-4">
          {plan.items.map((item) => (
            <li key={item} className={`flex items-start gap-3 text-sm font-bold ${plan.featured ? "text-white/82" : "text-primary-text"}`}>
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-teal" />
              {item}
            </li>
          ))}
        </ul>

        <Link
          href={plan.href}
          className={`block rounded-full px-6 py-4 text-center text-sm font-black transition-all active:scale-[0.98] ${
            plan.featured
              ? "bg-white text-slate-950 hover:opacity-90"
              : "border border-border-accent bg-primary-text text-background hover:opacity-90"
          }`}
        >
          {plan.cta}
        </Link>
      </div>
    </article>
  );
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main>
        <section className="relative overflow-hidden bg-slate-950 px-5 pb-24 pt-36 text-white sm:px-8 lg:pb-32 lg:pt-44">
          <div
            role="img"
            aria-label="Digital catalogs for businesses"
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=85)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/45" />

          <div className="relative z-10 mx-auto max-w-[92rem]">
            <div className="grid gap-12 lg:grid-cols-[1fr_0.65fr] lg:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">ToqueLink plans</p>
                <h1 className="mt-6 max-w-5xl text-6xl font-black leading-[0.86] tracking-[-0.075em] sm:text-8xl lg:text-9xl">
                  Choose how you want to grow your catalog.
                </h1>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
                <p className="text-xl font-bold leading-relaxed text-white/75">
                  Start with a simple link. When your storefront needs more products, style and organization, move up to Pro.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto grid max-w-[92rem] gap-6 lg:grid-cols-2">
            {plans.map((plan) => (
              <PlanCard key={plan.name} plan={plan} />
            ))}
          </div>
        </section>

        <section className="bg-surface/35 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-[92rem]">
            <div className="mb-12 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">Clear comparison</p>
                <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-6xl">
                  What changes when you move to Pro.
                </h2>
              </div>
              <p className="max-w-2xl text-xl font-semibold leading-relaxed text-secondary-text lg:justify-self-end">
                It is not about paying for technology. It is about having a more complete, organized storefront that is ready to sell.
              </p>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-border-accent bg-background">
              {comparisons.map(([label, free, pro], index) => (
                <div key={label} className={`grid gap-0 md:grid-cols-3 ${index > 0 ? "border-t border-border-accent" : ""}`}>
                  <div className="p-6 text-lg font-black text-primary-text">{label}</div>
                  <div className="border-t border-border-accent p-6 text-base font-bold text-secondary-text md:border-l md:border-t-0">{free}</div>
                  <div className="border-t border-border-accent bg-primary-text p-6 text-base font-black text-background md:border-l md:border-t-0">{pro}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-[92rem]">
            <div className="mb-12 text-center">
              <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">Which plan fits you</p>
              <h2 className="mx-auto mt-5 max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-6xl">
                Based on where your business is now.
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {fitCards.map((card) => (
                <article key={card.title} className="group relative min-h-[470px] overflow-hidden rounded-[2.25rem] bg-slate-950 p-7 text-white">
                  <div
                    role="img"
                    aria-label={card.title}
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{ backgroundImage: `url(${card.image})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
                  <div className="relative z-10 flex h-full min-h-[410px] flex-col justify-end">
                    <h3 className="text-5xl font-black leading-[0.9] tracking-[-0.06em]">{card.title}</h3>
                    <p className="mt-5 max-w-xl text-lg font-semibold leading-relaxed text-white/75">{card.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-primary-text px-5 py-20 text-background sm:px-8 lg:py-28">
          <div className="mx-auto grid max-w-[92rem] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">Frequently asked questions</p>
              <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl">
                No fine print.
              </h2>
            </div>
            <div className="grid gap-4">
              {faqs.map((faq) => (
                <article key={faq.q} className="rounded-[2rem] border border-background/10 bg-background/[0.04] p-6">
                  <div className="flex items-start gap-3">
                    <HelpCircle className="mt-1 h-5 w-5 shrink-0 text-accent-teal" />
                    <div>
                      <h3 className="text-xl font-black tracking-[-0.035em]">{faq.q}</h3>
                      <p className="mt-3 text-base font-semibold leading-relaxed text-background/60">{faq.a}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 text-center sm:px-8 lg:py-28">
          <div className="mx-auto max-w-5xl rounded-[2.5rem] border border-border-accent bg-surface/40 p-8 sm:p-12">
            <Sparkles className="mx-auto h-8 w-8 text-accent-teal" />
            <h2 className="mt-6 text-5xl font-black leading-[0.92] tracking-[-0.06em] text-primary-text sm:text-7xl">
              Publish your catalog today.
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-xl font-semibold leading-relaxed text-secondary-text">
              You do not need a complex website to start. You need a clear storefront your customers understand quickly.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/login?tab=register" className="rounded-full bg-primary-text px-8 py-4 text-sm font-black text-background hover:opacity-90">
                Create my catalog
              </Link>
              <Link href="/" className="rounded-full border border-border-accent bg-background px-8 py-4 text-sm font-black text-primary-text hover:bg-border-accent/60">
                Back to landing
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
