"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Loader2,
  Receipt,
} from "lucide-react";

import {
  verifyStripePaymentSession,
  type VerifiedPaymentReceipt,
} from "@/lib/api/appointments";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAppointments } from "@/components/dashboard/AppointmentsProvider";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refetch } = useAppointments();

  const [status, setStatus] = useState<"verifying" | "confirmed" | "error">(
    sessionId ? "verifying" : "error"
  );
  const [receipt, setReceipt] = useState<VerifiedPaymentReceipt | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>(
    sessionId ? "" : "Missing Stripe Checkout session ID."
  );

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    verifyStripePaymentSession(sessionId)
      .then(async (res) => {
        if (!active) return;
        if (res.paid) {
          setReceipt(res.data ?? null);
          setStatus("confirmed");
          await refetch();
        } else {
          setErrorMessage("Payment has not been confirmed by Stripe yet.");
          setStatus("error");
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not verify your payment with Stripe."
        );
        setStatus("error");
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-xl py-6">
      <Card
        className={cn(
          "gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-7 text-center shadow-xs ring-0 sm:p-10",
          sansFont
        )}
      >
        {status === "verifying" ? (
          <div className="flex flex-col items-center py-6">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#F5E8DE] text-[#B85C38]">
              <Loader2 className="size-8 animate-spin" />
            </span>
            <h1 className="mt-5 font-[Playfair_Display,serif] text-3xl font-medium text-[#2B2420]">
              Verifying Payment...
            </h1>
            <p className="mt-2 text-sm text-[#8A7E75]">
              Confirming your transaction directly with Stripe and updating your
              appointment status.
            </p>
          </div>
        ) : status === "confirmed" ? (
          <div className="flex flex-col items-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#E5F4EC] text-[#227A4B]">
              <CheckCircle2 className="size-8" />
            </span>

            <h1 className="mt-5 font-[Playfair_Display,serif] text-3xl font-medium text-[#2B2420]">
              Payment Successful
            </h1>
            <p className="mt-2 text-sm text-[#6F635B]">
              Thank you! Your Stripe payment has been verified, recorded in our
              transactions, and your appointment is now marked as{" "}
              <strong className="text-[#227A4B]">Paid</strong>.
            </p>

            {receipt && (
              <div className="mt-6 w-full rounded-2xl border border-[#EFE6DE] bg-[#FAF6F1] p-5 text-left text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#2B2420]">
                  <Receipt className="size-4 text-[#B85C38]" />
                  <span>Payment Receipt</span>
                </div>
                <Separator className="my-3 bg-[#E8DDD3]" />
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8A7E75]">Amount Paid</span>
                    <span className="text-sm font-semibold text-[#2B2420]">
                      ${receipt.amount.toFixed(2)}{" "}
                      <span className="text-[11px] font-normal text-[#8A7E75] uppercase">
                        {receipt.currency}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8A7E75]">Payment Status</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EC] px-2.5 py-0.5 text-[11px] font-medium text-[#227A4B]">
                      <span className="size-1.5 rounded-full bg-[#227A4B]" />
                      Paid
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="shrink-0 text-[#8A7E75]">
                      Stripe Session
                    </span>
                    <span className="truncate font-mono text-[11px] text-[#5A4E47]">
                      {receipt.stripeSessionId}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/user/appointments" />}
                className="h-11 rounded-full bg-[#B85C38] px-6 text-sm font-medium text-white shadow-sm hover:bg-[#A04E2E]"
              >
                <Calendar className="size-4" />
                View My Appointments
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/dashboard/user" />}
                className="h-11 rounded-full border-[#E3DAD0] bg-white px-6 text-sm font-medium text-[#2B2420] hover:border-[#B85C38] hover:text-[#B85C38]"
              >
                Dashboard Overview
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#FCECEC] text-[#B43C3C]">
              <AlertCircle className="size-8" />
            </span>
            <h1 className="mt-5 font-[Playfair_Display,serif] text-3xl font-medium text-[#2B2420]">
              Payment Not Verified
            </h1>
            <p className="mt-2 text-sm text-[#8A7E75]">{errorMessage}</p>
            <div className="mt-6">
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/user/appointments" />}
                className="h-10 rounded-full bg-[#B85C38] px-6 text-sm font-medium text-white hover:bg-[#A04E2E]"
              >
                Return to My Appointments
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl py-10 text-center text-sm text-[#8A7E75]">
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
