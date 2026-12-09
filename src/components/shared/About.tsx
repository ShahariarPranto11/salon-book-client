import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Gem,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import aboutImage from "@/assets/about-stylist.jpg";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import SectionLabel from "@/components/shared/SectionLabel";

type Feature = { title: string; description: string; icon: LucideIcon };

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const features: Feature[] = [
  {
    title: "Easy Booking",
    description: "Book in just a few clicks.",
    icon: CalendarCheck,
  },
  {
    title: "Trusted Professionals",
    description: "Get services from certified experts.",
    icon: ShieldCheck,
  },
  {
    title: "Premium Experience",
    description: "Enjoy top-quality care and comfort.",
    icon: Gem,
  },
];

const About = () => {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative isolate grid w-full scroll-mt-16 overflow-hidden bg-[#F5ECE5] lg:grid-cols-[2fr_3fr]"
    >
      {/* Soft decorative glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-[#B85C38]/10 blur-3xl"
      />

      {/* Image */}
      <div className="relative px-4 pt-10 sm:px-6 lg:p-0">
        <div className="relative min-h-80 overflow-hidden rounded-3xl sm:min-h-[28rem] lg:h-full lg:min-h-[36rem] lg:rounded-none lg:rounded-tr-[4rem]">
          <Image
            src={aboutImage}
            alt="Hairstylist creating a braided updo for a client in a bright salon"
            fill
            placeholder="blur"
            quality={80}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-[#2B2420]/45 via-transparent to-transparent"
          />

          {/* Floating glassmorphic highlight */}
          <div
            className={cn(
              "absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 pr-5 shadow-xl shadow-[#2B2420]/15 backdrop-blur-md sm:bottom-8 sm:left-8",
              sansFont
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B85C38] text-white">
              <Award className="size-5" />
            </span>
            <div>
              <p className="text-xs text-[#8A7E75]">Certified Salon Experts</p>
              <p className="text-sm font-semibold text-[#2B2420]">
                100% Vetted &amp; Trained
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex items-center px-4 py-14 sm:px-6 lg:py-20 lg:pr-[max(3rem,calc((100vw-80rem)/2+3rem))] lg:pl-12 xl:pl-16">
        <div className="grid w-full items-center gap-10 md:grid-cols-[1fr_auto_auto] md:gap-10">
          <div className="max-w-md">
            <SectionLabel>About SalonBook</SectionLabel>

            <h3
              id="about-heading"
              className="mt-6 text-3xl leading-[1.15] font-medium text-balance text-[#2B2420] sm:text-4xl"
            >
              More than a salon — it&rsquo;s a{" "}
              <em className="font-normal text-[#B85C38]">self-care</em>{" "}
              destination.
            </h3>

            <p
              className={cn(
                "mt-6 text-sm leading-relaxed text-[#5C514A] sm:text-base",
                sansFont
              )}
            >
              At SalonBook, we believe beauty is more than just appearance.
              It&rsquo;s about confidence, relaxation, and feeling your best. Our
              premium salon services are designed to bring out your natural
              beauty.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/about" />}
              className={cn(
                "group mt-8 h-12 rounded-full bg-[#B85C38] px-7 text-sm text-white shadow-lg shadow-[#B85C38]/25 transition-all hover:-translate-y-0.5 hover:bg-[#A04E2E] hover:shadow-xl hover:shadow-[#B85C38]/30",
                sansFont
              )}
            >
              Learn More
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Button>
          </div>

          <Separator
            orientation="vertical"
            className="hidden bg-[#D9CBBF] md:block md:h-36 md:self-center"
          />

          <ul className={cn("flex flex-col gap-3.5", sansFont)}>
            {features.map(({ title, description, icon: Icon }) => (
              <li key={title}>
                <Card className="group flex-row items-center gap-4 rounded-2xl border border-[#E7DAD0] bg-white/65 p-3.5 pr-5 ring-0 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B85C38]/35 hover:bg-white hover:shadow-md hover:shadow-[#B85C38]/10">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E6DD] text-[#B85C38] transition-colors duration-300 group-hover:bg-[#B85C38] group-hover:text-white">
                    <Icon aria-hidden strokeWidth={1.6} className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#2B2420]">
                      {title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8A7E75]">
                      {description}
                    </p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default About;
