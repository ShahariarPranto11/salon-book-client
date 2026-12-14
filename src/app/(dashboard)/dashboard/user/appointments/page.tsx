"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  Scissors,
  ShieldAlert,
  User,
} from "lucide-react";

import {
  verifyStripePaymentSession,
  type Appointment,
  type AppointmentStatus,
} from "@/lib/api/appointments";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { useAppointments } from "@/components/dashboard/AppointmentsProvider";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadges";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

type FilterOption = "active" | "paid" | "all" | AppointmentStatus;

const filterTabs: { value: FilterOption; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

function matchesFilter(item: Appointment, filter: FilterOption): boolean {
  if (filter === "all") return true;
  if (filter === "active") {
    return (
      item.status === "pending" ||
      (item.status === "confirmed" && item.paymentStatus !== "paid")
    );
  }
  if (filter === "paid") {
    return item.paymentStatus === "paid";
  }
  return item.status === filter;
}

function ServiceThumbnail({
  src,
  alt,
  size = "sm",
}: {
  src?: string | null;
  alt: string;
  size?: "sm" | "lg";
}) {
  const dims = size === "lg" ? "size-16" : "size-11";

  if (!src) {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl bg-[#F3E6DD] text-[#B85C38]",
          dims
        )}
      >
        <Scissors className="size-4 -scale-x-100" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn("shrink-0 rounded-xl bg-[#F3E6DD] object-cover", dims)}
    />
  );
}

export default function MyAppointmentsPage() {
  const {
    appointments,
    isLoading,
    error,
    isBackendConfigured,
    refetch,
    cancelAppointment,
    payAppointment,
  } = useAppointments();

  const [activeFilter, setActiveFilter] = useState<FilterOption>("active");
  const [selectedDetailsId, setSelectedDetailsId] = useState<string | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [payTarget, setPayTarget] = useState<Appointment | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Handle Stripe Checkout return query params by verifying directly with Stripe via backend
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get("payment");
    const sessionId = params.get("session_id");
    if (!paymentState) return;

    window.history.replaceState({}, "", window.location.pathname);

    if (paymentState === "success" && sessionId) {
      verifyStripePaymentSession(sessionId)
        .then(() => {
          toast.add({
            title: "Payment confirmed",
            description:
              "Your Stripe payment was verified and your appointment is now marked as Paid.",
          });
          return refetch();
        })
        .catch((err: unknown) => {
          toast.add({
            title: "Payment verification pending",
            description:
              err instanceof Error
                ? err.message
                : "Refreshing appointment status...",
            type: "error",
          });
          return refetch();
        });
    } else if (paymentState === "success") {
      toast.add({
        title: "Payment submitted",
        description: "Refreshing your appointment status from the server.",
      });
      void refetch();
    } else if (paymentState === "cancelled") {
      toast.add({
        title: "Payment cancelled",
        description: "You can complete payment anytime before your appointment.",
        type: "error",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredAppointments = appointments.filter((item) =>
    matchesFilter(item, activeFilter)
  );

  const detailsAppointment =
    appointments.find((item) => item.id === selectedDetailsId) ?? null;

  const handleConfirmCancel = async () => {
    if (!cancelTarget || isActionLoading) return;
    setIsActionLoading(true);
    try {
      const result = await cancelAppointment(cancelTarget.id);
      if (!result.ok) {
        toast.add({
          title: "Cannot cancel appointment",
          description: result.error,
          type: "error",
        });
      } else {
        toast.add({
          title: "Appointment cancelled",
          description: `${cancelTarget.serviceName} has been cancelled.`,
        });
      }
      setCancelTarget(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!payTarget || isActionLoading) return;
    setIsActionLoading(true);
    try {
      const result = await payAppointment(payTarget.id);
      if (!result.ok) {
        toast.add({
          title: "Payment unavailable",
          description: result.error,
          type: "error",
        });
      } else if (!result.redirecting) {
        toast.add({
          title: "Payment completed",
          description: `Paid $${payTarget.price} for ${payTarget.serviceName}.`,
        });
      }
      setPayTarget(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          My Appointments
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Track requests, cancel pending ones and pay for confirmed
          appointments.
        </p>
      </div>

      {/* Filter pills */}
      <div
        role="tablist"
        aria-label="Filter appointments by status"
        className={cn("flex flex-wrap items-center gap-2", sansFont)}
      >
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab.value;
          const count = appointments.filter((a) =>
            matchesFilter(a, tab.value)
          ).length;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab.value)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-[#2B2420] text-white shadow-xs"
                  : "border border-[#E3DAD0] bg-white text-[#5C514A] hover:border-[#B85C38]/50 hover:text-[#2B2420]"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-[11px]",
                  isActive ? "text-white/75" : "text-[#9A8E85]"
                )}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* API Error Banner */}
      {error && (
        <div
          role="alert"
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
            sansFont
          )}
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="h-8 rounded-full border-[#E7B5B5] bg-white px-3 text-xs text-[#B43C3C] hover:bg-[#FDF6F6]"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Appointments Table */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-[#EAE0D6] bg-white p-0 ring-0">
        <Table className={sansFont}>
          <TableHeader>
            <TableRow className="border-[#EFE6DE] bg-[#F3E9E0] hover:bg-[#F3E9E0]">
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Service
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Date &amp; Time
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Price
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Status
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Payment
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Requested
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }, (_, idx) => (
                <TableRow key={idx} className="border-[#F2EAE2]">
                  <TableCell colSpan={7} className="px-4 py-4">
                    <Skeleton className="h-10 w-full rounded-xl bg-[#F3ECE6]" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredAppointments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-[#8A7E75]"
                >
                  {isBackendConfigured
                    ? `No ${activeFilter === "all" ? "" : `${activeFilter} `}appointments found.`
                    : "No appointments yet. Once NEXT_PUBLIC_API_BASE_URL is configured, your appointments will appear here automatically."}
                </TableCell>
              </TableRow>
            ) : (
              filteredAppointments.map((appointment) => {
                const canCancel = appointment.status === "pending";
                const canPay =
                  appointment.status === "confirmed" &&
                  appointment.paymentStatus === "unpaid";

                return (
                  <TableRow
                    key={appointment.id}
                    className="border-[#F2EAE2] hover:bg-[#FCF9F6]"
                  >
                    <TableCell className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <ServiceThumbnail
                          src={appointment.serviceImage}
                          alt={appointment.serviceName}
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#2B2420]">
                            {appointment.serviceName}
                          </p>
                          <p className="text-xs text-[#8A7E75]">
                            {appointment.serviceCategory}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <p className="text-sm font-medium text-[#2B2420]">
                        {appointment.appointmentDate}
                      </p>
                      <p className="text-xs text-[#8A7E75]">
                        {appointment.appointmentTime}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-sm font-semibold text-[#2B2420]">
                      ${appointment.price}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <AppointmentStatusBadge status={appointment.status} />
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <PaymentStatusBadge status={appointment.paymentStatus} />
                    </TableCell>

                    <TableCell className="px-4 py-4 text-xs text-[#6F635B]">
                      {appointment.requestedAt}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDetailsId(appointment.id)}
                          className="h-8 rounded-full border-[#E3DAD0] bg-white px-3 text-xs font-medium text-[#2B2420] hover:border-[#B85C38]/50 hover:bg-[#FAF6F1]"
                        >
                          <Eye className="size-3.5 text-[#B85C38]" />
                          Details
                        </Button>

                        {canPay && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setPayTarget(appointment)}
                            className="h-8 rounded-full bg-[#B85C38] px-3.5 text-xs font-medium text-white hover:bg-[#A04E2E]"
                          >
                            <CreditCard className="size-3.5" />
                            Pay Now
                          </Button>
                        )}

                        {canCancel && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setCancelTarget(appointment)}
                            className="h-8 rounded-full bg-[#FCE8E8] px-3.5 text-xs font-medium text-[#B43C3C] hover:bg-[#F9D7D7] hover:text-[#992F2F]"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Policy notice */}
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-2xl border border-[#E8D8CA] bg-[#F4E8DE] px-4 py-3 text-xs font-medium text-[#A85230]",
          sansFont
        )}
      >
        <ShieldAlert className="size-4 shrink-0" />
        <span>
          Only pending requests can be cancelled. Payment opens only after the
          salon confirms your appointment.
        </span>
      </div>

      {/* Appointment Details Dialog */}
      <Dialog
        open={Boolean(detailsAppointment)}
        onOpenChange={(open) => {
          if (!open) setSelectedDetailsId(null);
        }}
      >
        <DialogContent
          className={cn(
            "rounded-3xl border border-[#EAE0D6] bg-white p-6 sm:max-w-md",
            sansFont
          )}
        >
          {detailsAppointment && (
            <>
              <DialogHeader>
                <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
                  Appointment Details
                </DialogTitle>
                <DialogDescription className="text-xs text-[#8A7E75]">
                  Request ID: {detailsAppointment.id.toUpperCase()} &middot;
                  Submitted on {detailsAppointment.requestedAt}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#FAF6F1] p-3">
                  <ServiceThumbnail
                    src={detailsAppointment.serviceImage}
                    alt={detailsAppointment.serviceName}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-[#2B2420]">
                      {detailsAppointment.serviceName}
                    </p>
                    <p className="text-xs text-[#8A7E75]">
                      {detailsAppointment.serviceCategory}
                      {detailsAppointment.duration
                        ? ` · ${detailsAppointment.duration}`
                        : ""}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#B85C38]">
                      ${detailsAppointment.price}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[#EFE6DE] p-3">
                    <p className="flex items-center gap-1.5 text-[#8A7E75]">
                      <Calendar className="size-3.5 text-[#B85C38]" />
                      Date
                    </p>
                    <p className="mt-1 font-semibold text-[#2B2420]">
                      {detailsAppointment.appointmentDate}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EFE6DE] p-3">
                    <p className="flex items-center gap-1.5 text-[#8A7E75]">
                      <Clock className="size-3.5 text-[#B85C38]" />
                      Time
                    </p>
                    <p className="mt-1 font-semibold text-[#2B2420]">
                      {detailsAppointment.appointmentTime}
                    </p>
                  </div>
                  {detailsAppointment.stylistName && (
                    <div className="rounded-xl border border-[#EFE6DE] p-3">
                      <p className="flex items-center gap-1.5 text-[#8A7E75]">
                        <User className="size-3.5 text-[#B85C38]" />
                        Stylist
                      </p>
                      <p className="mt-1 font-semibold text-[#2B2420]">
                        {detailsAppointment.stylistName}
                      </p>
                    </div>
                  )}
                  <div className="rounded-xl border border-[#EFE6DE] p-3">
                    <p className="text-[#8A7E75]">Requested On</p>
                    <p className="mt-1 font-semibold text-[#2B2420]">
                      {detailsAppointment.requestedAt}
                    </p>
                  </div>
                </div>

                <Separator className="bg-[#EFE6DE]" />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A7E75]">Appointment Status</span>
                  <AppointmentStatusBadge status={detailsAppointment.status} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A7E75]">Payment Status</span>
                  <PaymentStatusBadge
                    status={detailsAppointment.paymentStatus}
                  />
                </div>

                {detailsAppointment.notes && (
                  <div className="rounded-xl bg-[#FAF6F1] p-3 text-xs">
                    <p className="font-semibold text-[#2B2420]">Notes</p>
                    <p className="mt-1 text-[#6F635B]">
                      {detailsAppointment.notes}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter className="mt-2 gap-2">
                {detailsAppointment.status === "pending" && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setCancelTarget(detailsAppointment);
                      setSelectedDetailsId(null);
                    }}
                    className="rounded-full bg-[#FCE8E8] px-5 text-xs font-medium text-[#B43C3C] hover:bg-[#F9D7D7]"
                  >
                    Cancel Request
                  </Button>
                )}
                {detailsAppointment.status === "confirmed" &&
                  detailsAppointment.paymentStatus === "unpaid" && (
                    <Button
                      type="button"
                      onClick={() => {
                        setPayTarget(detailsAppointment);
                        setSelectedDetailsId(null);
                      }}
                      className="rounded-full bg-[#B85C38] px-5 text-xs font-medium text-white hover:bg-[#A04E2E]"
                    >
                      <CreditCard className="size-3.5" />
                      Pay Now (${detailsAppointment.price})
                    </Button>
                  )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !isActionLoading) setCancelTarget(null);
        }}
      >
        <DialogContent
          className={cn(
            "rounded-3xl border border-[#EAE0D6] bg-white p-6 sm:max-w-sm",
            sansFont
          )}
        >
          <DialogHeader>
            <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Cancel appointment?
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-[#6F635B]">
              Are you sure you want to cancel your pending request for{" "}
              <span className="font-semibold text-[#2B2420]">
                {cancelTarget?.serviceName}
              </span>{" "}
              on {cancelTarget?.appointmentDate}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isActionLoading}
              onClick={() => setCancelTarget(null)}
              className="rounded-full border-[#E3DAD0] bg-white px-5 text-xs"
            >
              Keep Request
            </Button>
            <Button
              type="button"
              disabled={isActionLoading}
              onClick={() => void handleConfirmCancel()}
              className="rounded-full bg-[#C0463C] px-5 text-xs text-white hover:bg-[#A4372E]"
            >
              {isActionLoading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Yes, Cancel"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Confirmation Dialog */}
      <Dialog
        open={Boolean(payTarget)}
        onOpenChange={(open) => {
          if (!open && !isActionLoading) setPayTarget(null);
        }}
      >
        <DialogContent
          className={cn(
            "rounded-3xl border border-[#EAE0D6] bg-white p-6 sm:max-w-sm",
            sansFont
          )}
        >
          <DialogHeader>
            <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Confirm Payment
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-[#6F635B]">
              Complete payment for your confirmed appointment.
            </DialogDescription>
          </DialogHeader>

          {payTarget && (
            <div className="space-y-2 rounded-2xl bg-[#FAF6F1] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8A7E75]">Service</span>
                <span className="font-semibold text-[#2B2420]">
                  {payTarget.serviceName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8A7E75]">Schedule</span>
                <span className="font-medium text-[#2B2420]">
                  {payTarget.appointmentDate}, {payTarget.appointmentTime}
                </span>
              </div>
              <Separator className="my-2 bg-[#E8DDD3]" />
              <div className="flex justify-between text-sm">
                <span className="font-medium text-[#2B2420]">Total Due</span>
                <span className="font-bold text-[#B85C38]">
                  ${payTarget.price}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isActionLoading}
              onClick={() => setPayTarget(null)}
              className="rounded-full border-[#E3DAD0] bg-white px-5 text-xs"
            >
              Close
            </Button>
            <Button
              type="button"
              disabled={isActionLoading}
              onClick={() => void handleConfirmPayment()}
              className="rounded-full bg-[#B85C38] px-5 text-xs text-white hover:bg-[#A04E2E]"
            >
              {isActionLoading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="size-3.5" />
                  Pay ${payTarget?.price}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
