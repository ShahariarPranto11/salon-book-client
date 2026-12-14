"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldAlert,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { createAppointment } from "@/lib/api/appointments";
import {
  fetchActiveServiceById,
  type SalonService,
} from "@/lib/api/services";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:30 PM",
  "02:30 PM",
  "03:30 PM",
  "04:30 PM",
  "05:30 PM",
];

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function ServiceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const serviceId = params?.id ?? "";
  const [service, setService] = useState<SalonService | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [appointmentDate, setAppointmentDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [message, setMessage] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!serviceId) return;
    const controller = new AbortController();

    fetchActiveServiceById(serviceId, controller.signal)
      .then((data) => {
        setService(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError(
          err instanceof Error ? err.message : "Service not found."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [serviceId]);

  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const handleBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!service) return;
    if (!appointmentDate) {
      setSubmitError("Please choose an appointment date.");
      return;
    }
    if (!timeSlot) {
      setSubmitError("Please choose a preferred time slot.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createAppointment({
        serviceId: service.id,
        appointmentDate,
        timeSlot,
        message: message.trim() || undefined,
      });

      toast.add({
        title: "Appointment requested",
        description:
          "Your booking is now pending admin confirmation. You can track it in My Appointments.",
      });
      router.push("/dashboard/user/appointments");
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not submit your booking request."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex-1 bg-[#FAF6F1] py-14">
        <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-12">
          <Skeleton className="h-8 w-40 rounded-full bg-[#EFE6DE]" />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <Skeleton className="h-[420px] rounded-3xl bg-[#EFE6DE]" />
            <Skeleton className="h-[420px] rounded-3xl bg-[#EFE6DE]" />
          </div>
        </div>
      </main>
    );
  }

  if (loadError || !service) {
    return (
      <main className="flex-1 bg-[#FAF6F1] py-20">
        <div className="mx-auto max-w-lg px-4 text-center">
          <Card className="items-center rounded-3xl border border-[#EAE0D6] bg-white p-8 ring-0">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#FCECEC] text-[#B43C3C]">
              <AlertCircle className="size-7" />
            </span>
            <h1 className="mt-4 text-2xl font-medium text-[#2B2420]">
              Service Unavailable
            </h1>
            <p className={cn("mt-2 text-sm text-[#8A7E75]", sansFont)}>
              {loadError || "This service could not be found or is inactive."}
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/services" />}
              className={cn(
                "mt-6 h-10 rounded-full bg-[#B85C38] px-6 text-sm text-white hover:bg-[#A04E2E]",
                sansFont
              )}
            >
              <ArrowLeft className="size-4" />
              Back to Services
            </Button>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#FAF6F1] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-12">
        <Link
          href="/services"
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium text-[#6F635B] transition-colors hover:text-[#B85C38]",
            sansFont
          )}
        >
          <ArrowLeft className="size-3.5" />
          Back to all services
        </Link>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          {/* Service Showcase */}
          <Card className="gap-0 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white p-0 ring-0">
            <div className="relative h-72 w-full bg-[#F3E6DD] sm:h-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={service.image}
                alt={service.serviceName}
                className="size-full object-cover"
              />
              <span
                className={cn(
                  "absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[#B85C38] shadow-xs",
                  sansFont
                )}
              >
                {service.category}
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
                  {service.serviceName}
                </h1>
                <div className={cn("text-right", sansFont)}>
                  <p className="text-2xl font-semibold text-[#B85C38]">
                    ${service.price}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#8A7E75]">
                    <Clock className="size-3.5" />
                    {service.duration} min
                  </p>
                </div>
              </div>

              <Separator className="my-5 bg-[#EFE6DE]" />

              <div className={sansFont}>
                <h2 className="text-xs font-semibold tracking-wider text-[#8A7E75] uppercase">
                  About this treatment
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A3F39]">
                  {service.description}
                </p>

                <div className="mt-6 grid gap-3 rounded-2xl bg-[#FAF6F1] p-4 text-xs text-[#5A4E47] sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-[#227A4B]" />
                    <span>No upfront payment until confirmed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-[#227A4B]" />
                    <span>Free cancellation while pending</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Booking Request Form */}
          <Card
            className={cn(
              "gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-6 ring-0 sm:p-8",
              sansFont
            )}
          >
            <h2 className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Book an Appointment
            </h2>
            <p className="mt-1 text-xs text-[#8A7E75]">
              Choose your preferred date and time. Our team will review and
              confirm your slot.
            </p>

            {isSessionPending ? (
              <div className="mt-6 space-y-4">
                <Skeleton className="h-11 w-full rounded-xl bg-[#EFE6DE]" />
                <Skeleton className="h-24 w-full rounded-xl bg-[#EFE6DE]" />
                <Skeleton className="h-11 w-full rounded-full bg-[#EFE6DE]" />
              </div>
            ) : !user ? (
              <div className="mt-6 rounded-2xl border border-[#EAE0D6] bg-[#FAF6F1] p-5 text-center">
                <p className="text-sm font-medium text-[#2B2420]">
                  Sign in to request an appointment
                </p>
                <p className="mt-1 text-xs text-[#8A7E75]">
                  Create a free customer account or sign in to book{" "}
                  {service.serviceName}.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <Button
                    nativeButton={false}
                    render={<Link href="/signin" />}
                    className="h-10 rounded-full bg-[#B85C38] px-6 text-xs font-medium text-white hover:bg-[#A04E2E]"
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/signup" />}
                    className="h-10 rounded-full border-[#E3DAD0] bg-white px-6 text-xs font-medium text-[#2B2420]"
                  >
                    Create Account
                  </Button>
                </div>
              </div>
            ) : isAdmin ? (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E8D2C2] bg-[#FAF0E8] p-4 text-xs text-[#8C4527]">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">Admin Account</p>
                  <p className="mt-1">
                    Administrators manage appointments from the Admin Dashboard
                    and cannot submit customer booking requests.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-6 space-y-5">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="booking-date"
                    className="text-xs font-semibold text-[#2B2420]"
                  >
                    Preferred Date
                  </Label>
                  <div className="relative">
                    <Calendar
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
                    />
                    <Input
                      id="booking-date"
                      type="date"
                      min={getTodayDateString()}
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      required
                      className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-[#2B2420]">
                    Select Time Slot
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={cn(
                          "cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors",
                          timeSlot === slot
                            ? "border-[#B85C38] bg-[#B85C38] text-white shadow-xs"
                            : "border-[#E3DAD0] bg-[#FDFBF9] text-[#2B2420] hover:border-[#B85C38]/50 hover:bg-[#FAF6F1]"
                        )}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="booking-message"
                    className="text-xs font-semibold text-[#2B2420]"
                  >
                    Special Notes (Optional)
                  </Label>
                  <Textarea
                    id="booking-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Allergies, hair length, stylist preference..."
                    className="rounded-xl border-[#E3DAD0] bg-[#FDFBF9] text-sm text-[#2B2420] placeholder:text-[#A89C93] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                  />
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#FAF6F1] px-4 py-3 text-sm">
                  <span className="text-[#6F635B]">Service Price</span>
                  <span className="font-semibold text-[#2B2420]">
                    ${service.price}
                  </span>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-[#F2C9C9] bg-[#FCECEC] px-3.5 py-2.5 text-xs font-medium text-[#B43C3C]"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-full bg-[#B85C38] text-sm font-medium text-white shadow-md shadow-[#B85C38]/20 hover:bg-[#A04E2E]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    "Request Appointment"
                  )}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
