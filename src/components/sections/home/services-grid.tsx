import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Card } from "@/components/ui/card";
import { SERVICES } from "@/data/services";
import { cn } from "@/lib/utils";

export function ServicesGrid() {
  // Seven cards leave one alone in both the two- and three-column grids, so that
  // last card takes the whole row and lays out sideways.
  const lastFillsRow = SERVICES.length % 6 === 1;

  return (
    <Section id="services" reveal={false}>
      <SectionHeading
        eyebrow="Services"
        title="End-to-end AI services, built around your business"
        description="From strategy to implementation and beyond — practical support at every stage of your AI journey."
      />
      <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, i) => {
          const wide = lastFillsRow && i === SERVICES.length - 1;
          return (
            <StaggerItem
              key={service.slug}
              className={cn("h-full", wide && "sm:col-span-2 lg:col-span-3")}
            >
              <Card
                hover
                className={cn(
                  "flex h-full flex-col",
                  wide && "sm:flex-row sm:items-center sm:gap-6",
                )}
              >
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <service.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className={cn("mt-5 flex-1", wide && "sm:mt-0")}>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {service.short}
                  </p>
                </div>
                <Link
                  href={`/services/${service.slug}`}
                  className={cn(
                    "mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-strong",
                    wide && "sm:mt-0",
                  )}
                >
                  Learn more
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Card>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Section>
  );
}
