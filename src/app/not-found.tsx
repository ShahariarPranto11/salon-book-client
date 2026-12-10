import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Scissors, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found on SalonBook.",
};

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Our Story", href: "/about" },
  { label: "Why SalonBook", href: "/#about" },
  { label: "Contact", href: "/#footer" },
];

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden bg-[#FAF6F1] px-4 py-10 sm:px-6">
      {/* Ambient decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-24 -z-10 size-96 rounded-full bg-[#B85C38]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-32 -z-10 size-96 rounded-full bg-[#E3C9B4]/40 blur-3xl"
      />

      {/* Brand logo */}
      <Link
        href="/"
        aria-label="SalonBook home"
        className="mb-7 inline-flex items-center gap-2 rounded-full px-3 py-1.5 transition-opacity outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-[#B85C38]/40"
      >
        <Scissors
          className="size-6 -scale-x-100 text-[#B85C38]"
          strokeWidth={1.75}
        />
        <span className="text-2xl tracking-tight text-[#2B2420]">
          Salon<span className="text-[#B85C38]">Book</span>
        </span>
      </Link>

      {/* Main 404 card */}
      <Card className="relative w-full max-w-lg items-center gap-0 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white/90 px-6 py-9 text-center shadow-xl shadow-[#2B2420]/6 ring-0 backdrop-blur-md motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-500 sm:px-12 sm:py-12">
        {/* Subtle top terracotta accent hairline */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#B85C38]/55 to-transparent"
        />

        {/* Editorial 4-0-4 display with scissors medallion */}
        <div
          aria-hidden
          className="flex items-center justify-center gap-3 select-none sm:gap-4"
        >
          <span className="text-7xl leading-none font-medium tracking-tight text-[#2B2420]/85 sm:text-8xl">
            4
          </span>
          <span className="flex size-16 items-center justify-center rounded-full border border-[#E7D5C7] bg-[#FAF3ED] text-[#B85C38] shadow-inner ring-4 ring-[#FAF6F1] sm:size-20">
            <Scissors
              className="size-8 -scale-x-100 sm:size-9"
              strokeWidth={1.5}
            />
          </span>
          <span className="text-7xl leading-none font-medium tracking-tight text-[#2B2420]/85 sm:text-8xl">
            4
          </span>
        </div>

        <Badge
          variant="outline"
          className={cn(
            "mt-6 h-7 gap-1.5 border-[#E3DAD0] bg-[#FAF6F1] px-3 text-xs font-medium text-[#6F635B]",
            sansFont
          )}
        >
          <Sparkles className="size-3 text-[#B85C38]" />
          Error 404 &middot; Page Not Found
        </Badge>

        <h1 className="mt-5 text-3xl leading-[1.15] font-medium tracking-tight text-balance text-[#2B2420] sm:text-4xl">
          This page is{" "}
          <em className="font-normal text-[#B85C38]">out of style.</em>
        </h1>

        <p
          className={cn(
            "mt-3 max-w-sm text-sm leading-relaxed text-pretty text-[#6F635B]",
            sansFont
          )}
        >
          The page you&rsquo;re looking for may have moved, been renamed, or
          isn&rsquo;t available yet. Let&rsquo;s get you back to SalonBook.
        </p>

        {/* Actions */}
        <div
          className={cn(
            "mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row",
            sansFont
          )}
        >
          <Button
            nativeButton={false}
            render={<Link href="/" />}
            className="group h-11 w-full rounded-full bg-[#B85C38] px-7 text-sm font-medium text-white shadow-lg shadow-[#B85C38]/25 transition-all hover:-translate-y-0.5 hover:bg-[#A04E2E] hover:shadow-xl hover:shadow-[#B85C38]/30 sm:w-auto"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            Back to Home
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/about" />}
            className="group h-11 w-full rounded-full border-[#E3DAD0] bg-white px-7 text-sm font-medium text-[#2B2420] transition-all hover:-translate-y-0.5 hover:border-[#B85C38] hover:bg-white hover:text-[#B85C38] sm:w-auto"
          >
            About SalonBook
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>

        <Separator className="my-7 bg-[#EFE6DE]" />

        {/* Quick navigation */}
        <nav
          aria-label="Helpful links"
          className={cn(
            "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#8A7E75]",
            sansFont
          )}
        >
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm transition-colors outline-none hover:text-[#B85C38] focus-visible:ring-2 focus-visible:ring-[#B85C38]/40"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Card>
    </main>
  );
}
