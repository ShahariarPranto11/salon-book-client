"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  CreditCard,
  DollarSign,
  RefreshCw,
  Scissors,
  Users,
} from "lucide-react";

import {
  fetchAdminDashboardStats,
  isBackendConfigured,
  type AdminDashboardStats,
  type RecentAdminAppointment,
} from "@/lib/api/admin";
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
import { AppointmentStatusBadge } from "@/components/dashboard/StatusBadges";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const emptyStats: AdminDashboardStats = {
  totalUsers: 0,
  registeredCustomers: 0,
  totalServices: 0,
  activeServices: 0,
  inactiveServices: 0,
  totalAppointments: 0,
  pendingAppointments: 0,
  confirmedAppointments: 0,
  cancelledAppointments: 0,
  successfulPayments: 0,
  totalRevenue: 0,
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminDashboardStats>(emptyStats);
  const [recentAppointments, setRecentAppointments] = useState<
    RecentAdminAppointment[]
  >([]);
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    fetchAdminDashboardStats(controller.signal)
      .then((data) => {
        setStats(data.stats);
        setRecentAppointments(data.recentAppointments);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard statistics."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [refreshTick]);

  const kpiStats = [
    {
      label: "Registered Customers",
      value: stats.registeredCustomers,
      icon: Users,
      iconBg: "bg-[#F5E8DE] text-[#B85C38]",
    },
    {
      label: "Active Services",
      value: stats.activeServices,
      icon: Scissors,
      iconBg: "bg-[#F5E8DE] text-[#B85C38]",
    },
    {
      label: "Appointment Requests",
      value: stats.totalAppointments,
      icon: Calendar,
      iconBg: "bg-[#F5E8DE] text-[#B85C38]",
    },
    {
      label: "Pending Appointments",
      value: stats.pendingAppointments,
      icon: Clock,
      iconBg: "bg-[#FBF1D6] text-[#B5821C]",
    },
    {
      label: "Confirmed Appointments",
      value: stats.confirmedAppointments,
      icon: CalendarCheck,
      iconBg: "bg-[#E5F4EC] text-[#227A4B]",
    },
    {
      label: "Successful Payments",
      value: `${stats.successfulPayments} ($${stats.totalRevenue.toFixed(2)})`,
      icon: stats.totalRevenue > 0 ? DollarSign : CreditCard,
      iconBg: "bg-[#E5F4EC] text-[#227A4B]",
    },
  ];

  const totalForBars = Math.max(1, stats.totalAppointments);
  const statusBreakdown = [
    {
      label: "Confirmed",
      count: stats.confirmedAppointments,
      percent: Math.round((stats.confirmedAppointments / totalForBars) * 100),
      barColor: "bg-[#227A4B]",
    },
    {
      label: "Pending",
      count: stats.pendingAppointments,
      percent: Math.round((stats.pendingAppointments / totalForBars) * 100),
      barColor: "bg-[#C99224]",
    },
    {
      label: "Cancelled",
      count: stats.cancelledAppointments,
      percent: Math.round((stats.cancelledAppointments / totalForBars) * 100),
      barColor: "bg-[#B43C3C]",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
            Overview
          </h1>
          <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
            Salon activity at a glance.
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
            "h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-[#FAF6F1] hover:text-[#B85C38]",
            sansFont
          )}
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className={cn(
            "flex items-center gap-2.5 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
            sansFont
          )}
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 6 KPI Stat Cards (2 rows x 3 cols) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiStats.map(({ label, value, icon: Icon, iconBg }) => (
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
                <Skeleton className="h-7 w-16 bg-[#EFE6DE]" />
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

      {/* Bottom 2-column grid */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.65fr_1fr]">
        {/* Recent Appointment Requests */}
        <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className={cn("text-base font-semibold text-[#2B2420]", sansFont)}
            >
              Recent appointment requests
            </h2>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/admin/appointments" />}
              className={cn(
                "group h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-[#FAF6F1] hover:text-[#B85C38]",
                sansFont
              )}
            >
              Manage
              <ArrowRight className="size-3.5 text-[#B85C38] transition-transform group-hover:translate-x-0.5" />
            </Button>
          </div>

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
                    Date
                  </TableHead>
                  <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <TableRow key={idx} className="border-[#EFE6DE]">
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-4 w-28 bg-[#EFE6DE]" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-4 w-32 bg-[#EFE6DE]" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-4 w-20 bg-[#EFE6DE]" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-5 w-16 rounded-full bg-[#EFE6DE]" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : recentAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-12 text-center text-sm text-[#8A7E75]"
                    >
                      No appointment requests yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentAppointments.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-[#EFE6DE] hover:bg-[#FAF6F1]/60"
                    >
                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-medium text-[#2B2420]">
                          {item.customerName}
                        </p>
                        <p className="text-xs text-[#8A7E75]">
                          {item.customerEmail}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm text-[#2B2420]">
                        {item.serviceName}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-xs text-[#6F635B]">
                        <p>{item.appointmentDate}</p>
                        <p className="text-[#8A7E75]">{item.timeSlot}</p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <AppointmentStatusBadge status={item.status} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Appointments by status */}
        <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
          <h2 className={cn("text-base font-semibold text-[#2B2420]", sansFont)}>
            Appointments by status
          </h2>

          <div className={cn("mt-6 space-y-5", sansFont)}>
            {statusBreakdown.map(({ label, count, percent, barColor }) => (
              <div key={label} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4A3F39]">{label}</span>
                  <span className="font-semibold text-[#2B2420]">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE5DC]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      barColor
                    )}
                    style={{
                      width: `${stats.totalAppointments > 0 ? percent : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
