import Link from "next/link";
import {
  Calendar,
  Clock,
  Mail,
  MapPin,
  Phone,
  Scissors,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#footer" },
];

const socials = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    path: (
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    ),
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    path: (
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    path: (
      <>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3v6Z" />
      </>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
];

const Footer = () => {
  return (
    <footer
      id="footer"
      className="w-full bg-[#3A2218] text-[#FAF6F1]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-12 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1.1fr_1fr]">
          {/* Brand */}
          <div>
            <Link
              href="/"
              aria-label="SalonBook home"
              className="inline-flex items-center gap-2"
            >
              <Scissors
                className="size-6 -scale-x-100 text-[#C86D48]"
                strokeWidth={1.75}
              />
              <span className="text-2xl tracking-tight text-white">
                Salon<span className="text-[#C86D48]">Book</span>
              </span>
            </Link>

            <p
              className={cn(
                "mt-4 max-w-xs text-sm leading-relaxed text-[#D6C7BD]",
                sansFont
              )}
            >
              Look good. Feel amazing.
              <br />
              Book your next appointment today.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {socials.map(({ label, href, path }) => (
                <Button
                  key={label}
                  variant="ghost"
                  size="icon-lg"
                  nativeButton={false}
                  render={
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                    />
                  }
                  className="rounded-full bg-[#B85C38] text-white transition-all hover:-translate-y-0.5 hover:bg-[#CA6A44] hover:text-white"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    {path}
                  </svg>
                </Button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className={sansFont}>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-[#D6C7BD]">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#E59877]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className={sansFont}>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Contact Info
            </h3>
            <ul className="mt-4 flex flex-col gap-3.5 text-sm text-[#D6C7BD]">
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-[#C86D48]" />
                <a
                  href="mailto:hello@salonbook.com"
                  className="transition-colors hover:text-[#E59877]"
                >
                  hello@salonbook.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-[#C86D48]" />
                <a
                  href="tel:+15550182040"
                  className="transition-colors hover:text-[#E59877]"
                >
                  +1 (555) 018-2040
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="size-4 shrink-0 text-[#C86D48]" />
                <span>24 Rosewood Avenue</span>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div className={sansFont}>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Opening Hours
            </h3>
            <ul className="mt-4 flex flex-col gap-3.5 text-sm text-[#D6C7BD]">
              <li className="flex items-center gap-3">
                <Clock className="size-4 shrink-0 text-[#C86D48]" />
                <span>Mon - Sat: 9 AM - 7 PM</span>
              </li>
              <li className="flex items-center gap-3">
                <Calendar className="size-4 shrink-0 text-[#C86D48]" />
                <span>Sunday: 10 AM - 4 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="mt-12 mb-6 bg-white/10" />

        <p className={cn("text-center text-xs text-[#A8968B]", sansFont)}>
          &copy; 2026 SalonBook. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
