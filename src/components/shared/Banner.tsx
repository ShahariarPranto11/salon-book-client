import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react";

import heroImage from "@/assets/salon-hero.jpg";
import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

// Entrance animation (tw-animate-css); skipped for users who prefer reduced motion.
const fadeUp =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both";

const customers = [
  { initials: "AR", className: "bg-[#F3DFD3] text-[#B85C38]" },
  { initials: "SK", className: "bg-[#E9E1D6] text-[#2B2420]" },
  { initials: "MJ", className: "bg-[#B85C38] text-white" },
];

const stats = [
  { value: "120+", label: "Expert stylists" },
  { value: "15k", label: "Happy clients" },
  { value: "4.9", label: "Average rating" },
];

const Banner = () => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate w-full overflow-hidden bg-[#FAF6F1]"
    >
      {/* Soft decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 -z-10 size-112 rounded-full bg-[#B85C38]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/3 -z-10 size-72 rounded-full bg-[#E3C9B4]/30 blur-3xl"
      />

      <div className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
        {/* Text content: left padding lines up with the Navbar's max-w-7xl container */}
        <div className="flex items-center px-4 pt-14 pb-12 sm:px-6 lg:py-20 lg:pr-12 lg:pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          <div className="max-w-xl">
            <Badge
              variant="outline"
              className={cn(
                "h-8 gap-2 border-[#E3DAD0] bg-white/80 px-3.5 text-xs font-medium text-[#2B2420] shadow-sm backdrop-blur",
                sansFont,
                fadeUp,
              )}
            >
              <Sparkles className="text-[#B85C38]" />
              Premium Beauty Salon
            </Badge>

            <h1
              id="hero-heading"
              className={cn(
                "mt-7 text-5xl leading-[1.05] font-medium tracking-tight text-balance text-[#2B2420] sm:text-6xl xl:text-7xl",
                fadeUp,
                "motion-safe:delay-100",
              )}
            >
              Beauty begins with a{" "}
              <span className="relative inline-block">
                <em className="font-normal text-[#B85C38]">booking.</em>
                {/* Hand-drawn underline */}
                <svg
                  aria-hidden
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-[#B85C38]/40"
                >
                  <path
                    d="M2 9C40 3 120 1 198 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className={cn(
                "mt-7 max-w-md text-base leading-relaxed text-pretty text-[#5C514A] sm:text-lg",
                sansFont,
                fadeUp,
                "motion-safe:delay-200",
              )}
            >
              Discover premium salon services from top-rated stylists and book
              your appointment in seconds — no calls, no waiting.
            </p>

            <div
              className={cn(
                "mt-8 flex flex-wrap items-center gap-3",
                sansFont,
                fadeUp,
                "motion-safe:delay-300",
              )}
            >
              <Button
                nativeButton={false}
                render={<Link href="/services" />}
                className="group h-12 rounded-full bg-[#B85C38] px-7 text-sm text-white shadow-lg shadow-[#B85C38]/25 transition-all hover:-translate-y-0.5 hover:bg-[#A04E2E] hover:shadow-xl hover:shadow-[#B85C38]/30"
              >
                Explore Salon Services
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/signup" />}
                className="h-12 rounded-full border-[#E3DAD0] bg-white px-7 text-sm text-[#2B2420] transition-all hover:-translate-y-0.5 hover:border-[#B85C38] hover:bg-white hover:text-[#B85C38]"
              >
                <UserPlus className="text-[#B85C38]" />
                Create Account
              </Button>
            </div>

            {/* Social proof */}
            <div
              className={cn(
                "mt-10 flex items-center gap-4",
                sansFont,
                fadeUp,
                "motion-safe:delay-500",
              )}
            >
              <AvatarGroup className="*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-[#FAF6F1]">
                {customers.map((customer) => (
                  <Avatar key={customer.initials} size="lg">
                    <AvatarFallback
                      className={cn(
                        "text-xs font-semibold",
                        customer.className,
                      )}
                    >
                      {customer.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
                <AvatarGroupCount className="size-10 bg-[#2B2420] text-xs font-semibold text-white ring-2 ring-[#FAF6F1]">
                  +2k
                </AvatarGroupCount>
              </AvatarGroup>
              <div>
                <div
                  className="flex items-center gap-0.5"
                  role="img"
                  aria-label="Rated 5 out of 5"
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden
                      className="size-4 fill-[#E0A040] text-[#E0A040]"
                    />
                  ))}
                </div>
                <p className="mt-1 text-sm text-[#8A7E75]">
                  Loved by{" "}
                  <span className="font-semibold text-[#2B2420]">2,000+</span>{" "}
                  clients this month
                </p>
              </div>
            </div>

            {/* Stats */}
            <dl
              className={cn(
                "mt-10 grid max-w-md grid-cols-3 divide-x divide-[#E3DAD0] border-t border-[#E3DAD0] pt-6",
                fadeUp,
                "motion-safe:delay-700",
              )}
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col px-4 first:pl-0">
                  <dt
                    className={cn(
                      "text-xs tracking-wide text-[#8A7E75] uppercase",
                      sansFont,
                    )}
                  >
                    {stat.label}
                  </dt>
                  <dd className="order-first text-3xl font-medium text-[#2B2420]">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Hero image */}
        <div className="relative px-4 pb-14 sm:px-6 lg:p-0">
          <div
            className={cn(
              "relative h-80 overflow-hidden rounded-3xl sm:h-112 lg:h-full lg:rounded-none lg:rounded-bl-[4rem]",
              "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-1000",
            )}
          >
            <Image
              src={heroImage}
              alt="Modern salon interior with terracotta velvet chairs, wash basins and warm wooden shelves"
              fill
              preload
              fetchPriority="high"
              placeholder="blur"
              quality={80}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            {/* Warm gradient to blend the photo with the page */}
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-[#2B2420]/40 via-transparent to-transparent lg:bg-linear-to-r lg:from-[#FAF6F1]/25 lg:via-transparent"
            />
          </div>

          {/* Floating card: next available slot */}
          <Link
            href="/services"
            aria-label="Book next available appointment"
            className={cn(
              "group absolute bottom-20 left-8 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 pr-5 shadow-xl shadow-[#2B2420]/10 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#B85C38]/40 hover:bg-white sm:left-10 lg:bottom-12 lg:-left-10",
              sansFont,
              fadeUp,
              "motion-safe:delay-700",
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B85C38]/10 text-[#B85C38] transition-colors group-hover:bg-[#B85C38] group-hover:text-white">
              <CalendarCheck className="size-5" />
            </span>
            <div>
              <p className="text-xs text-[#8A7E75]">Next available</p>
              <p className="text-sm font-semibold text-[#2B2420] group-hover:text-[#B85C38]">
                Book Now &rarr;
              </p>
            </div>
          </Link>

          {/* Floating card: rating */}
          <div
            className={cn(
              "absolute top-6 right-8 hidden items-center gap-2 rounded-full border border-white/60 bg-white/90 px-4 py-2 shadow-lg shadow-[#2B2420]/10 backdrop-blur-md sm:flex lg:top-10 lg:right-10",
              sansFont,
              fadeUp,
              "motion-safe:delay-1000",
            )}
          >
            <Star className="size-4 fill-[#E0A040] text-[#E0A040]" />
            <span className="text-sm font-semibold text-[#2B2420]">4.9</span>
            <span className="text-xs text-[#8A7E75]">· 3.2k reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
