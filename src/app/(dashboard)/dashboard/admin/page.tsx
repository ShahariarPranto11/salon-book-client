import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  CreditCard,
  Scissors,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const kpiStats = [
  {
    label: "Registered Customers",
    value: 0,
    icon: Users,
    iconBg: "bg-[#F5E8DE] text-[#B85C38]",
  },
  {
    label: "Active Services",
    value: 0,
    icon: Scissors,
    iconBg: "bg-[#F5E8DE] text-[#B85C38]",
  },
  {
    label: "Appointment Requests",
    value: 0,
    icon: Calendar,
    iconBg: "bg-[#F5E8DE] text-[#B85C38]",
  },
  {
    label: "Pending Appointments",
    value: 0,
    icon: Clock,
    iconBg: "bg-[#FBF1D6] text-[#B5821C]",
  },
  {
    label: "Confirmed Appointments",
    value: 0,
    icon: CalendarCheck,
    iconBg: "bg-[#E5F4EC] text-[#227A4B]",
  },
  {
    label: "Successful Payments",
    value: 0,
    icon: CreditCard,
    iconBg: "bg-[#E5F4EC] text-[#227A4B]",
  },
];

const statusBreakdown = [
  {
    label: "Confirmed",
    count: 0,
    barColor: "bg-[#227A4B]",
  },
  {
    label: "Pending",
    count: 0,
    barColor: "bg-[#C99224]",
  },
  {
    label: "Cancelled",
    count: 0,
    barColor: "bg-[#B43C3C]",
  },
];

export default function AdminOverviewPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          Overview
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Salon activity at a glance.
        </p>
      </div>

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
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    No appointment requests yet.
                  </TableCell>
                </TableRow>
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
            {statusBreakdown.map(({ label, count, barColor }) => (
              <div key={label} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4A3F39]">{label}</span>
                  <span className="font-semibold text-[#2B2420]">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE5DC]">
                  <div
                    className={cn("h-full rounded-full", barColor)}
                    style={{ width: "0%" }}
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
