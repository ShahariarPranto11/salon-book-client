"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";

import {
  cancelAdminAppointment,
  confirmAppointment,
  fetchAdminAppointments,
  isBackendConfigured,
  type Appointment,
  type AppointmentsSummary,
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
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadges";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const emptySummary: AppointmentsSummary = {
  total: 0,
  pending: 0,
  confirmed: 0,
  cancelled: 0,
  paid: 0,
  unpaid: 0,
};

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [summary, setSummary] = useState<AppointmentsSummary>(emptySummary);
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>(
    "all"
  );
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [detailsTarget, setDetailsTarget] = useState<Appointment | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    fetchAdminAppointments(
      { status: statusFilter, limit: 50 },
      controller.signal
    )
      .then((res) => {
        setAppointments(res.appointments);
        setSummary(res.summary);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load appointments."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [statusFilter, refreshTick]);

  const handleConfirm = async (appt: Appointment) => {
    if (busyId) return;
    setBusyId(appt.id);
    try {
      const updated = await confirmAppointment(appt.id);
      setAppointments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSummary((prev) => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1),
        confirmed: prev.confirmed + 1,
      }));
      toast.add({
        title: "Appointment confirmed",
        description: `${appt.customerName || "Customer"}'s booking is now confirmed and ready for payment.`,
      });
    } catch (err) {
      toast.add({
        title: "Confirm failed",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (appt: Appointment) => {
    if (busyId) return;
    setBusyId(appt.id);
    try {
      const updated = await cancelAdminAppointment(appt.id);
      setAppointments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSummary((prev) => ({
        ...prev,
        pending:
          appt.status === "pending"
            ? Math.max(0, prev.pending - 1)
            : prev.pending,
        confirmed:
          appt.status === "confirmed"
            ? Math.max(0, prev.confirmed - 1)
            : prev.confirmed,
        cancelled: prev.cancelled + 1,
      }));
      toast.add({
        title: "Appointment cancelled",
        description: "The booking has been cancelled and the slot is now open.",
      });
    } catch (err) {
      toast.add({
        title: "Cancel failed",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
            Manage Appointments
          </h1>
          <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
            Review incoming requests, confirm bookings, or cancel appointments.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!isBackendConfigured || isLoading}
          onClick={() => {
            setIsLoading(true);
            setRefreshTick((n) => n + 1);
          }}
          className={cn(
            "h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420]",
            sansFont
          )}
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Bookings",
            value: summary.total,
            icon: Calendar,
            bg: "bg-[#F5E8DE] text-[#B85C38]",
          },
          {
            label: "Pending Review",
            value: summary.pending,
            icon: Clock,
            bg: "bg-[#FBF1D6] text-[#B5821C]",
          },
          {
            label: "Confirmed",
            value: summary.confirmed,
            icon: CalendarCheck,
            bg: "bg-[#E5F4EC] text-[#227A4B]",
          },
        ].map(({ label, value, icon: Icon, bg }) => (
          <Card
            key={label}
            className="flex-row items-center gap-4 rounded-2xl border border-[#EAE0D6] bg-white px-5 py-5 ring-0"
          >
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                bg
              )}
            >
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-2xl leading-none font-semibold text-[#2B2420]">
                {value}
              </p>
              <p className={cn("mt-1.5 text-xs text-[#8A7E75]", sansFont)}>
                {label}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Table Card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3",
            sansFont
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#EAE0D6] bg-[#FAF6F1] p-1">
            {(["all", "pending", "confirmed", "cancelled"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    setStatusFilter(tab);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                    statusFilter === tab
                      ? "bg-[#B85C38] text-white"
                      : "text-[#6F635B] hover:text-[#2B2420]"
                  )}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className={cn(
              "mt-5 flex items-center gap-2.5 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#EFE6DE]">
          <Table className={sansFont}>
            <TableHeader>
              <TableRow className="border-[#EFE6DE] bg-[#F3E9E0] hover:bg-[#F3E9E0]">
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Customer
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Service
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Schedule
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Payment
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx} className="border-[#EFE6DE]">
                    <TableCell colSpan={6} className="px-4 py-3.5">
                      <Skeleton className="h-8 w-full bg-[#EFE6DE]" />
                    </TableCell>
                  </TableRow>
                ))
              ) : appointments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    No appointments match this filter.
                  </TableCell>
                </TableRow>
              ) : (
                appointments.map((appt) => {
                  const isBusy = busyId === appt.id;
                  return (
                    <TableRow
                      key={appt.id}
                      className="border-[#EFE6DE] hover:bg-[#FAF6F1]/60"
                    >
                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-medium text-[#2B2420]">
                          {appt.customerName || "Customer"}
                        </p>
                        <p className="text-xs text-[#8A7E75]">
                          {appt.customerEmail}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-medium text-[#2B2420]">
                          {appt.serviceName}
                        </p>
                        <p className="text-xs font-medium text-[#B85C38]">
                          ${appt.price}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-xs text-[#6F635B]">
                        <p className="font-medium text-[#2B2420]">
                          {appt.appointmentDate}
                        </p>
                        <p>{appt.appointmentTime}</p>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <AppointmentStatusBadge status={appt.status} />
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <PaymentStatusBadge status={appt.paymentStatus} />
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailsTarget(appt)}
                            className="h-8 rounded-full border-[#E3DAD0] px-2.5 text-xs text-[#2B2420]"
                            aria-label="View details"
                          >
                            <Eye className="size-3.5" />
                          </Button>

                          {appt.status === "pending" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleConfirm(appt)}
                              className="h-8 rounded-full bg-[#227A4B] px-3 text-xs font-medium text-white hover:bg-[#1B633C]"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Check className="size-3.5" />
                                  Confirm
                                </>
                              )}
                            </Button>
                          )}

                          {(appt.status === "pending" ||
                            appt.status === "confirmed") && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => handleCancel(appt)}
                              className="h-8 rounded-full border-[#F2C9C9] bg-[#FCECEC] px-3 text-xs font-medium text-[#B43C3C] hover:bg-[#F9DADA]"
                            >
                              <X className="size-3.5" />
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
        </div>
      </Card>

      {/* Details Dialog */}
      <Dialog
        open={Boolean(detailsTarget)}
        onOpenChange={(open) => !open && setDetailsTarget(null)}
      >
        <DialogContent className={cn("rounded-3xl bg-white sm:max-w-md", sansFont)}>
          <DialogHeader>
            <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Appointment Details
            </DialogTitle>
            <DialogDescription className="text-xs text-[#8A7E75]">
              Booking #{detailsTarget?.id.slice(-6).toUpperCase()}
            </DialogDescription>
          </DialogHeader>

          {detailsTarget && (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-[#EFE6DE] pb-2">
                <span className="text-[#8A7E75]">Customer</span>
                <span className="font-medium text-[#2B2420]">
                  {detailsTarget.customerName} ({detailsTarget.customerEmail})
                </span>
              </div>
              <div className="flex justify-between border-b border-[#EFE6DE] pb-2">
                <span className="text-[#8A7E75]">Service</span>
                <span className="font-medium text-[#2B2420]">
                  {detailsTarget.serviceName} (${detailsTarget.price})
                </span>
              </div>
              <div className="flex justify-between border-b border-[#EFE6DE] pb-2">
                <span className="text-[#8A7E75]">Schedule</span>
                <span className="font-medium text-[#2B2420]">
                  {detailsTarget.appointmentDate} ·{" "}
                  {detailsTarget.appointmentTime}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#EFE6DE] pb-2">
                <span className="text-[#8A7E75]">Status</span>
                <AppointmentStatusBadge status={detailsTarget.status} />
              </div>
              <div className="flex justify-between border-b border-[#EFE6DE] pb-2">
                <span className="text-[#8A7E75]">Payment</span>
                <PaymentStatusBadge status={detailsTarget.paymentStatus} />
              </div>
              {detailsTarget.notes && (
                <div className="rounded-xl bg-[#FAF6F1] p-3">
                  <p className="font-semibold text-[#2B2420]">Customer Notes</p>
                  <p className="mt-1 text-[#5A4E47]">{detailsTarget.notes}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailsTarget(null)}
              className="rounded-full"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
