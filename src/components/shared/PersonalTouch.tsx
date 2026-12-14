import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import haircutImage from "@/assets/showcase-haircut.jpg";
import salonCalmImage from "@/assets/salon-hero.jpg";
import skincareImage from "@/assets/showcase-skincare.jpg";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import SectionLabel from "@/components/shared/SectionLabel";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

type ShowcaseItem = {
  tag: string;
  caption: string;
  href: string;
  image: StaticImageData;
  alt: string;
};

const items: ShowcaseItem[] = [
  {
    tag: "Skincare",
    caption: "Skincare that starts with you.",
    href: "/services?category=facial",
    image: skincareImage,
    alt: "Esthetician performing a relaxing facial treatment in a bright skincare room",
  },
  {
    tag: "Styling",
    caption: "A fresh look, made your own.",
    href: "/services?category=haircut",
    image: haircutImage,
    alt: "Hairstylist cutting and layering a client's hair with scissors and comb",
  },
  {
    tag: "Atmosphere",
    caption: "Your moment of calm awaits.",
    href: "/services",
    image: salonCalmImage,
    alt: "Warm salon interior with terracotta velvet chairs and wooden shelves",
  },
];

const PersonalTouch = () => {
  return (
    <section
      aria-labelledby="personal-touch-heading"
      className="relative isolate w-full overflow-hidden bg-[#FAF6F1] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel centered>A little time for you</SectionLabel>

          <h2
            id="personal-touch-heading"
            className="mt-4 text-3xl leading-tight font-medium tracking-tight text-[#2B2420] sm:text-4xl lg:text-5xl"
          >
            Expert care. A{" "}
            <em className="font-normal text-[#B85C38]">personal touch.</em>
          </h2>

          <p
            className={cn(
              "mt-4 text-sm leading-relaxed text-[#6F635B] sm:text-base",
              sansFont
            )}
          >
            Thoughtful treatments, tailored styling and space to unwind.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map(({ tag, caption, href, image, alt }) => (
            <li key={caption}>
              <Link
                href={href}
                className="group block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#B85C38]/40"
              >
                <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-[#EAE0D6] bg-white/80 p-0 ring-0 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-[#B85C38]/40 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-[#B85C38]/10">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={image}
                      alt={alt}
                      fill
                      placeholder="blur"
                      quality={80}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-[#2B2420]/30 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-60"
                    />
                    <Badge
                      variant="outline"
                      className={cn(
                        "absolute top-3 left-3 border-white/50 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-[#2B2420] backdrop-blur-sm",
                        sansFont
                      )}
                    >
                      {tag}
                    </Badge>
                  </div>

                  <div
                    className={cn(
                      "flex items-center justify-between gap-3 px-5 py-4",
                      sansFont
                    )}
                  >
                    <p className="text-sm font-medium text-[#2B2420]">
                      {caption}
                    </p>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-[#B85C38] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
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

export default PersonalTouch;
