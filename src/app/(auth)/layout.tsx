import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Scissors, Star } from "lucide-react";

import heroImage from "@/assets/salon-hero.jpg";

const highlights = [
  "Instant booking",
  "Certified stylists",
  "Free rescheduling",
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh w-full bg-[#FAF6F1] lg:grid-cols-[46%_54%]">
      {/* Left visual panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#EFE5DC] p-10 lg:flex xl:p-12">
        <Image
          src={heroImage}
          alt="Warm SalonBook interior with terracotta chairs and wooden shelves"
          fill
          preload
          placeholder="blur"
          quality={85}
          sizes="46vw"
          className="object-cover"
        />
        {/* Layered warm editorial scrim */}
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-[#2B2420]/55 via-[#2B2420]/20 to-[#2B2420]/85"
        />

        {/* Top bar: Brand logo + rating pill */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="SalonBook home"
            className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 shadow-md shadow-[#2B2420]/10 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white"
          >
            <Scissors
              className="size-5 -scale-x-100 text-[#B85C38]"
              strokeWidth={1.75}
            />
            <span className="text-xl tracking-tight text-[#2B2420]">
              Salon<span className="text-[#B85C38]">Book</span>
            </span>
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#2B2420]/45 px-3.5 py-1.5 font-[ui-sans-serif,system-ui,sans-serif] text-xs font-medium text-white backdrop-blur-md">
            <Star className="size-3.5 fill-[#E0A040] text-[#E0A040]" />
            <span>4.9</span>
            <span className="text-white/70">&middot; 3.2k reviews</span>
          </div>
        </div>

        {/* Bottom editorial block */}
        <div className="relative z-10 space-y-6 text-white">
          {/* Glassmorphic client note */}
          <div className="max-w-md rounded-2xl border border-white/20 bg-white/12 p-4 font-[ui-sans-serif,system-ui,sans-serif] backdrop-blur-md">
            <div className="flex items-center gap-1 text-[#F4B95F]">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/90">
              &ldquo;The easiest salon booking experience I&rsquo;ve ever used
              &mdash; found my stylist and reserved a chair in seconds.&rdquo;
            </p>
            <p className="mt-2 text-[11px] font-medium text-white/70">
              Nadia Karim &middot; Verified Client
            </p>
          </div>

          <div className="max-w-md">
            <h2 className="text-3xl leading-[1.12] font-medium tracking-tight text-balance xl:text-4xl">
              Beauty begins with a{" "}
              <em className="font-normal text-[#F2B59A]">booking.</em>
            </h2>
            <p className="mt-2.5 font-[ui-sans-serif,system-ui,sans-serif] text-sm leading-relaxed text-white/80">
              Book your next salon appointment in a few clicks.
            </p>

            <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-[ui-sans-serif,system-ui,sans-serif] text-xs text-white/85">
              {highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-[#F2B59A]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      {/* Right form panel */}
      <main className="relative isolate flex flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        {/* Soft decorative ambient glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 -right-28 -z-10 size-80 rounded-full bg-[#B85C38]/8 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-72 rounded-full bg-[#E3C9B4]/35 blur-3xl"
        />

        {/* Mobile brand logo */}
        <div className="mb-6 lg:hidden">
          <Link
            href="/"
            aria-label="SalonBook home"
            className="inline-flex items-center gap-2"
          >
            <Scissors
              className="size-6 -scale-x-100 text-[#B85C38]"
              strokeWidth={1.75}
            />
            <span className="text-2xl tracking-tight text-[#2B2420]">
              Salon<span className="text-[#B85C38]">Book</span>
            </span>
          </Link>
        </div>

        <div className="w-full max-w-110">{children}</div>
      </main>
    </div>
  );
}
