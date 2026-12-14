"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Scissors } from "lucide-react";

import {
  fetchActiveServices,
  isBackendConfigured,
  type SalonService,
} from "@/lib/api/services";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import SectionLabel from "@/components/shared/SectionLabel";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export default function FeaturedServices() {
  const [services, setServices] = useState<SalonService[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    fetchActiveServices({ limit: 6, sort: "newest" }, controller.signal)
      .then((res) => setServices(res.services))
      .catch(() => {
        if (!controller.signal.aborted) setServices([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="featured-services-heading"
      className="w-full bg-[#FAF6F1] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel id="featured-services-heading">
              Featured Services
            </SectionLabel>
            <p className="mt-3 text-2xl font-medium tracking-tight text-[#2B2420] sm:text-3xl">
              Signature treatments loved by our guests
            </p>
          </div>

          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/services" />}
            className={cn(
              "group h-10 rounded-full border-[#E3DAD0] bg-white px-5 text-sm font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-white hover:text-[#B85C38]",
              sansFont
            )}
          >
            View All Services
            <ArrowRight className="size-4 text-[#B85C38] transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card
                key={idx}
                className="overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white p-0 ring-0"
              >
                <Skeleton className="h-52 w-full rounded-none bg-[#EFE6DE]" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-4 w-24 rounded-full bg-[#EFE6DE]" />
                  <Skeleton className="h-6 w-3/4 bg-[#EFE6DE]" />
                  <Skeleton className="h-4 w-full bg-[#F5EFEA]" />
                </div>
              </Card>
            ))}
          </div>
        ) : services.length === 0 ? (
          <Card
            className={cn(
              "mt-10 items-center rounded-3xl border border-[#EAE0D6] bg-white px-6 py-14 text-center ring-0",
              sansFont
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#F3E6DD] text-[#B85C38]">
              <Scissors className="size-5 -scale-x-100" />
            </span>
            <p className="mt-4 text-sm font-medium text-[#2B2420]">
              Our curated service menu is getting ready.
            </p>
            <p className="mt-1 text-xs text-[#8A7E75]">
              Explore our full catalog or check back soon for featured salon
              treatments.
            </p>
          </Card>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card
                key={service.id}
                className="group flex flex-col justify-between gap-0 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white p-0 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-[#B85C38]/40 hover:shadow-xl hover:shadow-[#2B2420]/8"
              >
                <div>
                  <div className="relative h-52 w-full overflow-hidden bg-[#F3E6DD]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={service.image}
                      alt={service.serviceName}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={cn(
                        "absolute top-3.5 left-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#B85C38] shadow-xs backdrop-blur-xs",
                        sansFont
                      )}
                    >
                      {service.category}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-medium text-[#2B2420]">
                        {service.serviceName}
                      </h3>
                      <span
                        className={cn(
                          "shrink-0 text-base font-semibold text-[#B85C38]",
                          sansFont
                        )}
                      >
                        ${service.price}
                      </span>
                    </div>

                    <p
                      className={cn(
                        "mt-2 line-clamp-2 text-xs leading-relaxed text-[#6F635B]",
                        sansFont
                      )}
                    >
                      {service.description}
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between border-t border-[#F0E7DF] px-5 py-3.5",
                    sansFont
                  )}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#8A7E75]">
                    <Clock className="size-3.5 text-[#B85C38]" />
                    {service.duration} min
                  </span>

                  <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href={`/services/${service.id}`} />}
                    className="h-8 rounded-full bg-[#B85C38] px-4 text-xs font-medium text-white hover:bg-[#A04E2E]"
                  >
                    View & Book
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
