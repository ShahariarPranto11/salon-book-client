import Link from "next/link";
import {
  ArrowUpRight,
  Brush,
  Droplet,
  Flower2,
  HandHeart,
  Scissors,
  Smile,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import SectionLabel from "@/components/shared/SectionLabel";

type Category = {
  name: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
};

const categories: Category[] = [
  {
    name: "Haircut & Styling",
    subtitle: "Cuts & blowouts",
    href: "/services?category=haircut",
    icon: Scissors,
  },
  {
    name: "Hair Coloring",
    subtitle: "Balayage & gloss",
    href: "/services?category=coloring",
    icon: Droplet,
  },
  {
    name: "Hair Treatment",
    subtitle: "Keratin & repair",
    href: "/services?category=treatment",
    icon: Flower2,
  },
  {
    name: "Facial & Skincare",
    subtitle: "Glow & hydration",
    href: "/services?category=facial",
    icon: Smile,
  },
  {
    name: "Makeup",
    subtitle: "Bridal & glam",
    href: "/services?category=makeup",
    icon: Brush,
  },
  {
    name: "Manicure & Pedicure",
    subtitle: "Gel & nail care",
    href: "/services?category=nails",
    icon: HandHeart,
  },
  {
    name: "Spa & Massage",
    subtitle: "Deep relaxation",
    href: "/services?category=spa",
    icon: UserRound,
  },
];

const ServiceCategories = () => {
  return (
    <section
      aria-labelledby="service-categories-heading"
      className="relative isolate w-full overflow-hidden bg-[#FAF6F1] py-20"
    >
      {/* Subtle warm ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 -z-10 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-[#B85C38]/5 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="text-center">
          <SectionLabel id="service-categories-heading" centered>
            Service Categories
          </SectionLabel>
          <p className="mt-3 text-2xl font-medium tracking-tight text-[#2B2420] sm:text-3xl">
            Curated treatments for every mood
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7 lg:gap-4">
          {categories.map(({ name, subtitle, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#B85C38]/40"
              >
                <Card className="relative h-full items-center justify-between gap-3 rounded-2xl border border-[#EAE0D6] bg-white/75 px-3 py-6 text-center ring-0 backdrop-blur-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-[#B85C38]/40 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-[#B85C38]/10">
                  <ArrowUpRight
                    aria-hidden
                    className="absolute top-3 right-3 size-3.5 text-[#B85C38] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />

                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#F3E6DD] text-[#B85C38] transition-colors duration-300 group-hover:bg-[#B85C38] group-hover:text-white">
                    <Icon
                      aria-hidden
                      strokeWidth={1.6}
                      className="size-5 transition-transform duration-300 group-hover:scale-110"
                    />
                  </span>

                  <div className="[font-family:ui-sans-serif,system-ui,sans-serif]">
                    <span className="block text-sm font-medium leading-snug text-[#2B2420]">
                      {name}
                    </span>
                    <span className="mt-1 block text-xs text-[#8A7E75]">
                      {subtitle}
                    </span>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServiceCategories;
