import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  HeartHandshake,
  Leaf,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import aboutImage from "@/assets/about-stylist.jpg";
import heroImage from "@/assets/salon-hero.jpg";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import SectionLabel from "@/components/shared/SectionLabel";

export const metadata: Metadata = {
  title: "About | SalonBook",
  description:
    "Learn about SalonBook — our story, certified stylists, and commitment to effortless self-care.",
};

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

type ValueItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const values: ValueItem[] = [
  {
    title: "Artisan Craftsmanship",
    description:
      "Every stylist is vetted for technical precision, ongoing training, and an eye for your personal style.",
    icon: Award,
  },
  {
    title: "Clean & Conscious Care",
    description:
      "We partner with salons that prioritize gentle, salon-grade formulations and spotless, serene spaces.",
    icon: Leaf,
  },
  {
    title: "Warm Hospitality",
    description:
      "From seamless scheduling to thoughtful follow-up, every visit is designed around comfort and calm.",
    icon: HeartHandshake,
  },
];

const milestones = [
  { value: "10+", label: "Years of salon craft" },
  { value: "120+", label: "Certified stylists" },
  { value: "15k+", label: "Appointments booked" },
  { value: "4.9", label: "Average client rating" },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-[#FAF6F1]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#FAF6F1] py-16 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-[#B85C38]/10 blur-3xl"
        />

        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Badge
            variant="outline"
            className={cn(
              "h-8 gap-2 border-[#E3DAD0] bg-white/80 px-3.5 text-xs font-medium text-[#2B2420] shadow-sm backdrop-blur",
              sansFont
            )}
          >
            <Sparkles className="text-[#B85C38]" />
            Our Story
          </Badge>

          <h1 className="mt-6 text-4xl leading-[1.08] font-medium tracking-tight text-balance text-[#2B2420] sm:text-5xl lg:text-6xl">
            Crafted for calm, confidence, and{" "}
            <em className="font-normal text-[#B85C38]">effortless beauty.</em>
          </h1>

          <p
            className={cn(
              "mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty text-[#5C514A] sm:text-lg",
              sansFont
            )}
          >
            SalonBook connects you with trusted beauty professionals and serene
            spaces — making it simple to discover services, compare styles, and
            reserve your chair in seconds.
          </p>

          <div
            className={cn(
              "mt-8 flex flex-wrap items-center justify-center gap-3",
              sansFont
            )}
          >
            <Button
              nativeButton={false}
              render={<Link href="/services" />}
              className="group h-11 rounded-full bg-[#B85C38] px-7 text-sm text-white shadow-lg shadow-[#B85C38]/25 transition-all hover:-translate-y-0.5 hover:bg-[#A04E2E]"
            >
              Explore Services
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/signup" />}
              className="h-11 rounded-full border-[#E3DAD0] bg-white px-7 text-sm text-[#2B2420] transition-all hover:-translate-y-0.5 hover:border-[#B85C38] hover:bg-white hover:text-[#B85C38]"
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>

      {/* Story & Image */}
      <section className="bg-[#F5ECE5] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-12">
          <div className="relative min-h-80 overflow-hidden rounded-3xl sm:min-h-[28rem]">
            <Image
              src={aboutImage}
              alt="Hairstylist creating a braided updo for a client in a bright salon"
              fill
              preload
              placeholder="blur"
              quality={80}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <SectionLabel>Why SalonBook</SectionLabel>
            <h2 className="mt-5 text-3xl leading-tight font-medium text-balance text-[#2B2420] sm:text-4xl">
              More than a booking — it&rsquo;s your{" "}
              <em className="font-normal text-[#B85C38]">self-care</em> ritual.
            </h2>
            <p
              className={cn(
                "mt-5 text-sm leading-relaxed text-[#5C514A] sm:text-base",
                sansFont
              )}
            >
              We started SalonBook with a simple belief: finding a great
              stylist shouldn&rsquo;t take endless phone calls or guesswork.
              Whether you&rsquo;re preparing for a milestone event or taking an
              hour for yourself, we bring transparent pricing, verified reviews,
              and instant availability together in one calm place.
            </p>

            <Separator className="my-8 bg-[#DFD2C6]" />

            <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {milestones.map((item) => (
                <div key={item.label}>
                  <dd className="text-3xl font-medium text-[#2B2420]">
                    {item.value}
                  </dd>
                  <dt className={cn("mt-1 text-xs text-[#8A7E75]", sansFont)}>
                    {item.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#FAF6F1] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
          <div className="text-center">
            <SectionLabel centered>Our Values</SectionLabel>
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
              What guides every appointment
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {values.map(({ title, description, icon: Icon }) => (
              <Card
                key={title}
                className="rounded-2xl border border-[#EAE0D6] bg-white/80 p-6 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-[#B85C38]/40 hover:bg-white hover:shadow-lg hover:shadow-[#B85C38]/10"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#F3E6DD] text-[#B85C38]">
                  <Icon aria-hidden strokeWidth={1.6} className="size-5" />
                </span>
                <h3 className="mt-4 text-xl font-medium text-[#2B2420]">
                  {title}
                </h3>
                <p
                  className={cn(
                    "mt-2 text-sm leading-relaxed text-[#6F635B]",
                    sansFont
                  )}
                >
                  {description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#F5ECE5] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
          <Card className="relative overflow-hidden rounded-3xl border border-[#E7DAD0] bg-[#FAF6F1] p-8 ring-0 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#B85C38] uppercase",
                    sansFont
                  )}
                >
                  <CalendarCheck className="size-4" />
                  Book with confidence
                </div>
                <h2 className="mt-3 text-3xl font-medium text-balance text-[#2B2420] sm:text-4xl">
                  Ready to find your next favorite stylist?
                </h2>
                <p
                  className={cn(
                    "mt-3 max-w-xl text-sm leading-relaxed text-[#5C514A] sm:text-base",
                    sansFont
                  )}
                >
                  Browse haircuts, coloring, facials, and spa treatments — and
                  reserve a time that fits your schedule.
                </p>
                <Button
                  nativeButton={false}
                  render={<Link href="/services" />}
                  className={cn(
                    "group mt-6 h-11 rounded-full bg-[#B85C38] px-7 text-sm text-white shadow-lg shadow-[#B85C38]/25 hover:bg-[#A04E2E]",
                    sansFont
                  )}
                >
                  Browse Salon Services
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Button>
              </div>

              <div className="relative h-56 overflow-hidden rounded-2xl sm:h-64">
                <Image
                  src={heroImage}
                  alt="Warm SalonBook partner salon interior"
                  fill
                  placeholder="blur"
                  quality={80}
                  sizes="(min-width: 1024px) 32vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
