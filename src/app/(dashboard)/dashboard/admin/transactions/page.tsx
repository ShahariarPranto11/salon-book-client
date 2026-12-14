"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Receipt,
  RefreshCw,
} from "lucide-react";

import {
  fetchAdminTransactions,
  isBackendConfigured,
  type AdminTransaction,
  type TransactionsSummary,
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

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function formatDateTime(value: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [summary, setSummary] = useState<TransactionsSummary>({
    totalTransactions: 0,
    successfulPayments: 0,
    totalRevenue: 0,
  });
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    fetchAdminTransactions({ limit: 50 }, controller.signal)
      .then((res) => {
        setTransactions(res.transactions);
        setSummary(res.summary);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load transactions."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [refreshTick]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
            Transactions
          </h1>
          <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
            Verified Stripe Checkout payments and salon revenue history.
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

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Revenue",
            value: `$${summary.totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            bg: "bg-[#E5F4EC] text-[#227A4B]",
          },
          {
            label: "Successful Payments",
            value: summary.successfulPayments,
            icon: CheckCircle2,
            bg: "bg-[#E5F4EC] text-[#227A4B]",
          },
          {
            label: "Total Transactions",
            value: summary.totalTransactions,
            icon: Receipt,
            bg: "bg-[#F5E8DE] text-[#B85C38]",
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

      {/* Transactions Table */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
        {error && (
          <div
            role="alert"
            className={cn(
              "mb-5 flex items-center gap-2.5 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#EFE6DE]">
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
                  Amount
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Stripe Session
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Date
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
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="size-6 text-[#B85C38]/50" />
                      <span>No transactions recorded yet.</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => {
                  const isPaid = ["paid", "succeeded", "completed"].includes(
                    tx.status
                  );
                  return (
                    <TableRow
                      key={tx.id}
                      className="border-[#EFE6DE] hover:bg-[#FAF6F1]/60"
                    >
                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-medium text-[#2B2420]">
                          {tx.customerName}
                        </p>
                        <p className="text-xs text-[#8A7E75]">
                          {tx.customerEmail}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm text-[#2B2420]">
                          {tx.serviceName}
                        </p>
                        {tx.appointmentDate && (
                          <p className="text-xs text-[#8A7E75]">
                            {tx.appointmentDate} · {tx.timeSlot}
                          </p>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-sm font-semibold text-[#2B2420]">
                        ${tx.amount.toFixed(2)}{" "}
                        <span className="text-[11px] font-normal text-[#8A7E75] uppercase">
                          {tx.currency}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                            isPaid
                              ? "bg-[#E5F4EC] text-[#227A4B]"
                              : "bg-[#FCE8E8] text-[#B43C3C]"
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              isPaid ? "bg-[#227A4B]" : "bg-[#C94A4A]"
                            )}
                          />
                          {tx.status}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3.5 font-mono text-[11px] text-[#6F635B]">
                        {tx.stripeSessionId
                          ? `${tx.stripeSessionId.slice(0, 18)}…`
                          : "—"}
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-xs text-[#6F635B]">
                        {formatDateTime(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
