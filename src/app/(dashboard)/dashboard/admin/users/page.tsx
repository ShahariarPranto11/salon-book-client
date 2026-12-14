"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";

import {
  blockCustomer,
  fetchAdminUsers,
  isBackendConfigured,
  unblockCustomer,
  type ManagedUser,
  type UsersSummary,
} from "@/lib/api/users";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function getInitials(name?: string | null) {
  if (!name?.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const emptySummary: UsersSummary = {
  total: 0,
  customers: 0,
  admins: 0,
  active: 0,
  blocked: 0,
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [summary, setSummary] = useState<UsersSummary>(emptySummary);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "blocked">(
    "all"
  );
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [actionUserId, setActionUserId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      fetchAdminUsers(
        { search, status: statusFilter },
        controller.signal
      )
        .then((res) => {
          setUsers(res.users);
          setSummary(res.summary);
          setError(null);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setError(
            err instanceof Error ? err.message : "Failed to load users."
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        });
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, statusFilter, refreshTick]);

  const handleToggleBlock = async (target: ManagedUser) => {
    if (actionUserId) return;
    setActionUserId(target.id);
    try {
      const updated = target.isBlocked
        ? await unblockCustomer(target.id)
        : await blockCustomer(target.id);

      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSummary((prev) => ({
        ...prev,
        active: updated.isBlocked
          ? Math.max(0, prev.active - 1)
          : prev.active + 1,
        blocked: updated.isBlocked
          ? prev.blocked + 1
          : Math.max(0, prev.blocked - 1),
      }));

      toast.add({
        title: updated.isBlocked ? "Customer blocked" : "Customer unblocked",
        description: updated.isBlocked
          ? `${updated.name || updated.email} can no longer access protected features.`
          : `${updated.name || updated.email} has been restored to active status.`,
      });
    } catch (err) {
      toast.add({
        title: "Action failed",
        description:
          err instanceof Error ? err.message : "Unable to update user status.",
        type: "error",
      });
    } finally {
      setActionUserId(null);
    }
  };

  const kpiCards = [
    {
      label: "Total Accounts",
      value: summary.total,
      icon: Users,
      iconBg: "bg-[#F5E8DE] text-[#B85C38]",
    },
    {
      label: "Customers",
      value: summary.customers,
      icon: UserCheck,
      iconBg: "bg-[#E5F4EC] text-[#227A4B]",
    },
    {
      label: "Blocked Users",
      value: summary.blocked,
      icon: Ban,
      iconBg: "bg-[#FCE8E8] text-[#B43C3C]",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
            Manage Users
          </h1>
          <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
            View registered customers and manage account access.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!isBackendConfigured || isLoading}
          onClick={() => setRefreshTick((n) => n + 1)}
          className={cn(
            "h-10 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-[#FAF6F1] hover:text-[#B85C38]",
            sansFont
          )}
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {kpiCards.map(({ label, value, icon: Icon, iconBg }) => (
          <Card
            key={label}
            className="flex-row items-center gap-4 rounded-2xl border border-[#EAE0D6] bg-white px-5 py-5 ring-0"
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

      {/* Directory Card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
        {/* Filters */}
        <div
          className={cn(
            "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
            sansFont
          )}
        >
          <div className="relative max-w-sm flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="h-10 rounded-full border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#EAE0D6] bg-[#FAF6F1] p-1">
            {(["all", "active", "blocked"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  statusFilter === option
                    ? "bg-[#B85C38] text-white shadow-xs"
                    : "text-[#6F635B] hover:text-[#2B2420]"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Backend Not Configured Banner */}
        {!isBackendConfigured && (
          <div
            role="alert"
            className={cn(
              "mt-5 flex items-center gap-2.5 rounded-2xl border border-[#E8D2C2] bg-[#FAF0E8] px-4 py-3 text-xs font-medium text-[#8C4527]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>
              Set <code>NEXT_PUBLIC_API_BASE_URL</code> in your frontend{" "}
              <code>.env</code> to connect to the SalonBook backend server.
            </span>
          </div>
        )}

        {/* Error Banner */}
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

        {/* Users Table */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#EFE6DE]">
          <Table className={sansFont}>
            <TableHeader>
              <TableRow className="border-[#EFE6DE] bg-[#F3E9E0] hover:bg-[#F3E9E0]">
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  User
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Role
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Joined
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx} className="border-[#EFE6DE]">
                    <TableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-full bg-[#EFE6DE]" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-32 bg-[#EFE6DE]" />
                          <Skeleton className="h-3 w-44 bg-[#F5EFEA]" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-3.5 w-20 bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-20 rounded-full bg-[#EFE6DE]" />
                    </TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    No matching users found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((item) => {
                  const isBusy = actionUserId === item.id;
                  return (
                    <TableRow
                      key={item.id}
                      className="border-[#EFE6DE] hover:bg-[#FAF6F1]/60"
                    >
                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 after:border-[#E7D8CC]">
                            {item.image && (
                              <AvatarImage
                                src={item.image}
                                alt={item.name || item.email}
                              />
                            )}
                            <AvatarFallback className="bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]">
                              {getInitials(item.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#2B2420]">
                              {item.name || "Unnamed User"}
                            </p>
                            <p className="truncate text-xs text-[#8A7E75]">
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        {item.role === "admin" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F5E8DE] px-2.5 py-1 text-xs font-medium text-[#B85C38]">
                            <Shield className="size-3" />
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-[#F4EFEA] px-2.5 py-1 text-xs font-medium text-[#5A4E47]">
                            Customer
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        {item.isBlocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8E8] px-2.5 py-1 text-xs font-medium text-[#B43C3C]">
                            <span
                              aria-hidden
                              className="size-1.5 rounded-full bg-[#C94A4A]"
                            />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EC] px-2.5 py-1 text-xs font-medium text-[#227A4B]">
                            <span
                              aria-hidden
                              className="size-1.5 rounded-full bg-[#227A4B]"
                            />
                            Active
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-xs text-[#6F635B]">
                        {formatDate(item.createdAt)}
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-right">
                        {item.role === "admin" ? (
                          <span className="text-xs text-[#A3968D]">
                            Protected
                          </span>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleToggleBlock(item)}
                            className={cn(
                              "h-8 rounded-full px-3.5 text-xs font-medium",
                              item.isBlocked
                                ? "border-[#C5E3D2] bg-[#E5F4EC] text-[#227A4B] hover:bg-[#D5ECDF]"
                                : "border-[#F2C9C9] bg-[#FCECEC] text-[#B43C3C] hover:bg-[#F9DADA]"
                            )}
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : item.isBlocked ? (
                              <>
                                <CheckCircle2 className="size-3.5" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="size-3.5" />
                                Block
                              </>
                            )}
                          </Button>
                        )}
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
