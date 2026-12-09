import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const CtaBanner = () => {
  return (
    <section
      aria-labelledby="cta-heading"
      className="w-full bg-[#FAF6F1] pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <Card className="relative isolate overflow-hidden rounded-3xl border-0 bg-gradient-to-br from-[#C46640] via-[#B85C38] to-[#9E4B2B] px-6 py-10 text-white shadow-xl shadow-[#B85C38]/20 ring-0 sm:px-12 sm:py-12">
          {/* Subtle decorative light accents */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 left-12 -z-10 size-64 rounded-full bg-[#2B2420]/15 blur-3xl"
          />

          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2
                id="cta-heading"
                className="text-3xl leading-tight font-medium tracking-tight text-balance text-white sm:text-4xl"
              >
                Ready to look and feel your best?
              </h2>
              <p
                className={cn(
                  "mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base",
                  sansFont
                )}
              >
                Create your account now and book your first appointment.
              </p>
            </div>

            <Button
              nativeButton={false}
              render={<Link href="/signup" />}
              className={cn(
                "group h-12 shrink-0 rounded-full bg-white px-7 text-sm font-semibold text-[#2B2420] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#FAF6F1] hover:shadow-lg",
                sansFont
              )}
            >
              Create Account
              <ArrowRight className="text-[#B85C38] transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default CtaBanner;
