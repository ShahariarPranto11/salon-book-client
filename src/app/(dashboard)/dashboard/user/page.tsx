"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  RefreshCw,
  Scissors,
  XCircle,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppointments } from "@/components/dashboard/AppointmentsProvider";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadges";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function ServiceThumbnail({
  src,
  alt,
}: {
  src?: string | null;
  alt: string;
}) {
  if (!src) {
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F3E6DD] text-[#B85C38]">
        <Scissors className="size-4 -scale-x-100" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="size-11 shrink-0 rounded-xl bg-[#F3E6DD] object-cover"
    />
  );
}

export default function UserDashboardOverviewPage() {
  const { data: session } = useSession();
  const { appointments, isLoading, error, isBackendConfigured, refetch } =
    useAppointments();

  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || "there";

  const totalCount = appointments.length;
  const pendingCount = appointments.filter((a) => a.status === "pending").length;
  const confirmedCount = appointments.filter(
    (a) => a.status === "confirmed"
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "cancelled"
  ).length;

  const stats = [
    {
      label: "Total Requests",
      value: totalCount,
      icon: Calendar,
      iconBg: "bg-[#F5E8DE] text-[#B85C38]",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      iconBg: "bg-[#FBF1D6] text-[#B5821C]",
    },
    {
      label: "Confirmed",
      value: confirmedCount,
      icon: CalendarCheck,
      iconBg: "bg-[#E5F4EC] text-[#227A4B]",
    },
    {
      label: "Cancelled",
      value: cancelledCount,
      icon: XCircle,
      iconBg: "bg-[#FCE8E8] text-[#C0463C]",
    },
  ];

  const recentAppointments = appointments.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          Overview
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Welcome back, {firstName}. Here is a summary of your appointments.
        </p>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, iconBg }) => (
          <Card
            key={label}
            className="flex-row items-center gap-4 rounded-2xl border border-[#EAE0D6] bg-white px-5 py-5 ring-0 transition-shadow hover:shadow-md hover:shadow-[#2B2420]/5"
          >
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                iconBg
              )}
            >
              <Icon className="size-5" />
            </span>
            <div>
              {isLoading ? (
                <Skeleton className="h-7 w-10 rounded-md bg-[#EFE6DE]" />
              ) : (
                <p className="text-2xl leading-none font-semibold text-[#2B2420]">
                  {value}
                </p>
              )}
              <p className={cn("mt-1.5 text-xs text-[#8A7E75]", sansFont)}>
                {label}
              </p>
            </div>
          </Card>
        ))}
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

      {/* Recent Appointments Card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className={cn("text-base font-semibold text-[#2B2420]", sansFont)}>
            Recent appointments
          </h2>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/dashboard/user/appointments" />}
            className={cn(
              "group h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-[#FAF6F1] hover:text-[#B85C38]",
              sansFont
            )}
          >
            View all
            <ArrowRight className="size-3.5 text-[#B85C38] transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#EFE6DE]">
          <Table className={sansFont}>
            <TableHeader>
              <TableRow className="border-[#EFE6DE] bg-[#F3E9E0] hover:bg-[#F3E9E0]">
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Service
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Date &amp; Time
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Price
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Payment
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }, (_, idx) => (
                  <TableRow key={idx} className="border-[#F2EAE2]">
                    <TableCell colSpan={5} className="px-4 py-4">
                      <Skeleton className="h-10 w-full rounded-xl bg-[#F3ECE6]" />
                    </TableCell>
                  </TableRow>
                ))
              ) : recentAppointments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    {isBackendConfigured
                      ? "You have not submitted any appointment requests yet."
                      : "No appointments yet. Connect NEXT_PUBLIC_API_BASE_URL to load your live appointments automatically."}
                  </TableCell>
                </TableRow>
              ) : (
                recentAppointments.map((appointment) => (
                  <TableRow
                    key={appointment.id}
                    className="border-[#F2EAE2] hover:bg-[#FCF9F6]"
                  >
                    <TableCell className="px-4 py-3.5">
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

                    <TableCell className="px-4 py-3.5 text-sm text-[#4A3F39]">
                      {appointment.appointmentDate}, {appointment.appointmentTime}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 text-sm font-semibold text-[#2B2420]">
                      ${appointment.price}
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <AppointmentStatusBadge status={appointment.status} />
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <PaymentStatusBadge status={appointment.paymentStatus} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
