"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("SalonBook error boundary:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF6F1] px-4 py-20 text-center">
      <div className="mx-auto max-w-md rounded-3xl border border-[#EAE0D6] bg-white p-8 shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#FCECEC] text-[#B43C3C]">
          <AlertCircle className="size-7" />
        </span>
        <h1 className="mt-5 text-3xl font-medium tracking-tight text-[#2B2420]">
          Something went wrong
        </h1>
        <p className="mt-2 [font-family:ui-sans-serif,system-ui,sans-serif] text-sm text-[#8A7E75]">
          We hit an unexpected issue while loading this page. Please try again
          or return home.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 [font-family:ui-sans-serif,system-ui,sans-serif]">
          <Button
            type="button"
            onClick={reset}
            className="h-10 rounded-full bg-[#B85C38] px-6 text-sm text-white hover:bg-[#A04E2E]"
          >
            <RefreshCw className="size-4" />
            Try Again
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/" />}
            className="h-10 rounded-full border-[#E3DAD0] bg-white px-6 text-sm text-[#2B2420] hover:border-[#B85C38] hover:text-[#B85C38]"
          >
            Back Home
          </Button>
        </div>
      </div>
    </main>
  );
}
