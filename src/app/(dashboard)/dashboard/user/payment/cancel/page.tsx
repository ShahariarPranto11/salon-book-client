"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl py-6">
      <Card
        className={cn(
          "items-center gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-7 text-center shadow-xs ring-0 sm:p-10",
          sansFont
        )}
      >
        <span className="flex size-16 items-center justify-center rounded-2xl bg-[#FBF1D6] text-[#9A6E1B]">
          <XCircle className="size-8" />
        </span>

        <h1 className="mt-5 font-[Playfair_Display,serif] text-3xl font-medium text-[#2B2420]">
          Payment Cancelled
        </h1>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6F635B]">
          Your Stripe Checkout session was cancelled and no charge was made.
          Your confirmed appointment remains reserved with{" "}
          <strong className="text-[#9A6E1B]">Unpaid</strong> status — you can
          complete payment anytime from My Appointments.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/user/appointments" />}
            className="h-11 rounded-full bg-[#B85C38] px-6 text-sm font-medium text-white shadow-sm hover:bg-[#A04E2E]"
          >
            <Calendar className="size-4" />
            Return to My Appointments
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/services" />}
            className="h-11 rounded-full border-[#E3DAD0] bg-white px-6 text-sm font-medium text-[#2B2420] hover:border-[#B85C38] hover:text-[#B85C38]"
          >
            <ArrowLeft className="size-4" />
            Browse Services
          </Button>
        </div>
      </Card>
    </div>
  );
}
