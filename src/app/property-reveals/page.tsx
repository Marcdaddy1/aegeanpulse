import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Mail, Home, Building2, Box, Check } from "lucide-react";
import { PageHero } from "@/components/sections/shared/page-hero";
import { FaqSection } from "@/components/sections/shared/faq-section";
import { Section, SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { PricePoint } from "@/components/ui/price";
import { Reveal } from "@/components/motion/reveal";
import { CAL_URL, SITE_URL } from "@/data/site";
import {
  BUSINESS_MAILTO,
  BUSINESS_OFFERS,
  CHANNEL,
  HOMEOWNER_MAILTO,
  HOMEOWNER_OFFERS,
  HOMEOWNER_STEPS,
  MEASURED_BUILD,
  REVEAL_FAQS,
} from "@/data/property-reveals";

const TITLE = "Property Reveals: see a room finished before the work starts";
const DESCRIPTION =
  "Send a photo of a dated room and get a short video of it finished, from £49. Reveals for estate agents, auction houses and kitchen firms too.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/property-reveals" },
  openGraph: { url: "/property-reveals", title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "Property Reveals",
      description: DESCRIPTION,
      serviceType: "AI property visualisation",
      url: `${SITE_URL}/property-reveals`,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: "Worldwide",
      offers: HOMEOWNER_OFFERS.map((o) => ({
        "@type": "Offer",
        name: o.name,
        price: o.prices.GBP,
        priceCurrency: "GBP",
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: REVEAL_FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Property Reveals", item: `${SITE_URL}/property-reveals` },
      ],
    },
  ],
};

function VisualisationTag() {
  return (
    <span className="absolute left-3 top-3 rounded-md bg-[#12161a]/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
      AI visualisation
    </span>
  );
}

export default function PropertyRevealsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PageHero
        eyebrow="Property Reveals"
        title="See your room finished before anyone picks up a tool"
        description="Send us a photo of a tired kitchen, an inherited house or a place you're thinking of buying. We send back a short video of it finished, so you can decide whether it's worth doing."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#homeowners" size="lg">
            <Home className="h-4 w-4" aria-hidden="true" />
            For my home
          </Button>
          <Button href="#businesses" variant="secondary" size="lg">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            For my business
          </Button>
        </div>
      </PageHero>

      {/* Proof: our own published reveal, and the channel it runs on */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {(
              [
                ["Before", CHANNEL.example.before, "A flooded, rusted underground control room with a worker standing in mud"],
                ["After", CHANNEL.example.after, "The same round room finished as a furnished bedroom with ring lights"],
              ] as const
            ).map(([label, src, alt]) => (
              <figure key={label} className="relative overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="relative aspect-[9/16]">
                  <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover" />
                  <VisualisationTag />
                </div>
                <figcaption className="px-3 py-2 text-sm font-medium text-foreground">{label}</figcaption>
              </figure>
            ))}
          </div>
          <div>
            <SectionHeading
              eyebrow="Tested on YouTube"
              title="The same reveals our YouTube channel runs on"
              description={`${CHANNEL.name} shows real buildings going from wrecked to finished. Its Shorts have been watched over a million times, and one passed 700,000 views. Your reveal is made the same way, from your own photo.`}
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button href={CHANNEL.example.url} external variant="secondary" size="md">
                Watch this one
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href={CHANNEL.url} external variant="ghost" size="md">
                See the channel
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* Door 1: homeowners */}
      <Section id="homeowners" tone="muted" className="scroll-mt-20">
        <SectionHeading
          eyebrow="For your home"
          title="Send us your room"
          description="For anyone weighing up a renovation, a house they've inherited or a place they might buy. You don't pay until we've checked your photo will work."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {HOMEOWNER_OFFERS.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-surface p-7">
              <h3 className="font-display text-xl font-semibold text-foreground">{o.name}</h3>
              <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
                <PricePoint prices={o.prices} />
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{o.detail}</p>
            </div>
          ))}
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {HOMEOWNER_STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-border bg-surface p-6">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-start gap-3">
          <Button href={HOMEOWNER_MAILTO} size="lg">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email us your room
          </Button>
          <p className="text-sm text-muted">Opens your email with the questions filled in. Attach your photos and send.</p>
        </div>
      </Section>

      {/* Door 2: businesses */}
      <Section id="businesses" className="scroll-mt-20">
        <SectionHeading
          eyebrow="For your business"
          title="Reveals that help you sell the after"
          description="For estate agents with a listing that won't move, auction houses with lots that need imagination, and firms whose customer has to picture the finished job before they sign."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {BUSINESS_OFFERS.map((o) => (
            <div key={o.id} className="flex flex-col rounded-2xl border border-border bg-surface p-7">
              <h3 className="font-display text-xl font-semibold text-foreground">{o.name}</h3>
              <p className="mt-3 text-foreground">
                <PricePoint prices={o.prices} className="font-display text-3xl font-semibold tracking-tight" />
                {o.per && <span className="ml-1.5 text-sm text-muted">{o.per}</span>}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{o.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-5 rounded-2xl border border-border bg-accent-soft/40 p-7 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Box className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">{MEASURED_BUILD.title}</h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{MEASURED_BUILD.text}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button href={CAL_URL} external size="lg">
            Book a free 30-minute call
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href={BUSINESS_MAILTO} variant="secondary" size="lg">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email us instead
          </Button>
        </div>
      </Section>

      {/* House rules */}
      <Section tone="muted">
        <Reveal>
          <div className="mx-auto max-w-3xl">
            <SectionHeading eyebrow="Straight answers" title="What a reveal is, and what it isn't" />
            <ul className="mt-8 space-y-4">
              {[
                "It shows what the room could look like. It isn't a design drawing, a survey or a price for the work.",
                "The walls, windows and doors stay where your photo has them. We check that before anything is sent.",
                "Every reveal of a real property is labelled \"visualisation, not the current condition\" on screen.",
                "Your photos stay private. We only feature a reveal on Change Studio if you say yes in writing.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="text-muted">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Section>

      <FaqSection faqs={REVEAL_FAQS} title="Questions people ask" />

    </>
  );
}
