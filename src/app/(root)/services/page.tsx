"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Scissors,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import {
  fetchActiveServices,
  isBackendConfigured,
  SERVICE_CATEGORIES,
  type SalonService,
  type ServicePagination,
  type ServiceSortOption,
} from "@/lib/api/services";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import SectionLabel from "@/components/shared/SectionLabel";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const CATEGORY_SLUG_TO_NAME: Record<string, string> = {
  haircut: "Haircut & Styling",
  coloring: "Hair Coloring",
  treatment: "Hair Treatment",
  facial: "Facial & Skincare",
  makeup: "Makeup",
  nails: "Manicure & Pedicure",
  spa: "Spa & Massage",
};

function normalizeCategoryParam(raw: string | null): string {
  if (!raw || raw === "all") return "all";
  return CATEGORY_SLUG_TO_NAME[raw.toLowerCase()] ?? raw;
}

function ServicesCatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = normalizeCategoryParam(searchParams.get("category"));
  const initialSearch = searchParams.get("search") ?? "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<ServiceSortOption>("newest");
  const [page, setPage] = useState(1);

  const [services, setServices] = useState<SalonService[]>([]);
  const [pagination, setPagination] = useState<ServicePagination>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      fetchActiveServices(
        { search, category, sort, page, limit: 9 },
        controller.signal
      )
        .then((res) => {
          setServices(res.services);
          setPagination(res.pagination);
          setError(null);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setError(
            err instanceof Error ? err.message : "Failed to load services."
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, sort, page]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="flex-1 bg-[#FAF6F1] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        {/* Header */}
        <div className="max-w-2xl">
          <SectionLabel>Salon Menu</SectionLabel>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-[#2B2420] sm:text-5xl">
            Browse our services
          </h1>
          <p className={cn("mt-3 text-sm leading-relaxed text-[#6F635B]", sansFont)}>
            Discover curated hair, skin, nail, and spa treatments. Filter by
            category or sort by price to find your perfect appointment.
          </p>
        </div>

        {/* Search, Category & Sort Bar */}
        <Card
          className={cn(
            "mt-8 gap-4 rounded-3xl border border-[#EAE0D6] bg-white p-4 ring-0 sm:p-5",
            sansFont
          )}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search services by name..."
                className="h-11 rounded-full border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-[#8A7E75]" />
                <label htmlFor="service-sort" className="text-xs font-medium text-[#6F635B]">
                  Sort by:
                </label>
                <select
                  id="service-sort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as ServiceSortOption);
                    setPage(1);
                  }}
                  className="h-10 rounded-full border border-[#E3DAD0] bg-[#FDFBF9] px-4 text-xs font-medium text-[#2B2420] outline-none focus:border-[#B85C38]"
                >
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setPage(1);
              }}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                category === "all"
                  ? "bg-[#B85C38] text-white"
                  : "border border-[#EAE0D6] bg-[#FAF6F1] text-[#5A4E47] hover:border-[#B85C38]/40 hover:text-[#B85C38]"
              )}
            >
              All Categories
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  category === cat
                    ? "bg-[#B85C38] text-white"
                    : "border border-[#EAE0D6] bg-[#FAF6F1] text-[#5A4E47] hover:border-[#B85C38]/40 hover:text-[#B85C38]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </Card>

        {!isBackendConfigured && (
          <div
            role="alert"
            className={cn(
              "mt-6 flex items-center gap-2.5 rounded-2xl border border-[#E8D2C2] bg-[#FAF0E8] px-4 py-3 text-xs font-medium text-[#8C4527]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>
              Set <code>NEXT_PUBLIC_API_BASE_URL</code> in your frontend{" "}
              <code>.env</code> to load salon services from the backend.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className={cn(
              "mt-6 flex items-center gap-2.5 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Services Grid */}
        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card
                key={idx}
                className="overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white p-0 ring-0"
              >
                <Skeleton className="h-52 w-full rounded-none bg-[#EFE6DE]" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-5 w-2/3 bg-[#EFE6DE]" />
                  <Skeleton className="h-4 w-full bg-[#F5EFEA]" />
                  <Skeleton className="h-8 w-28 rounded-full bg-[#EFE6DE]" />
                </div>
              </Card>
            ))}
          </div>
        ) : services.length === 0 ? (
          <Card
            className={cn(
              "mt-8 items-center rounded-3xl border border-[#EAE0D6] bg-white px-6 py-16 text-center ring-0",
              sansFont
            )}
          >
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#F3E6DD] text-[#B85C38]">
              <Scissors className="size-6 -scale-x-100" />
            </span>
            <h2 className="mt-4 font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              No matching services found
            </h2>
            <p className="mt-1 text-xs text-[#8A7E75]">
              Try clearing your search or choosing another category.
            </p>
            {(search || category !== "all" || sort !== "newest") && (
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="mt-5 h-9 rounded-full border-[#E3DAD0] px-5 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:text-[#B85C38]"
              >
                Reset Filters
              </Button>
            )}
          </Card>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                          "absolute top-3.5 left-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#B85C38] shadow-xs",
                          sansFont
                        )}
                      >
                        {service.category}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-xl font-medium text-[#2B2420]">
                          {service.serviceName}
                        </h2>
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
                      className="group/btn h-8 rounded-full bg-[#B85C38] px-4 text-xs font-medium text-white hover:bg-[#A04E2E]"
                    >
                      Details & Book
                      <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div
                className={cn(
                  "mt-10 flex items-center justify-center gap-3",
                  sansFont
                )}
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs text-[#2B2420]"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <span className="text-xs font-medium text-[#6F635B]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  className="h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs text-[#2B2420]"
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-[#FAF6F1] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
            <Skeleton className="h-10 w-64 bg-[#EFE6DE]" />
          </div>
        </main>
      }
    >
      <ServicesCatalogContent />
    </Suspense>
  );
}
