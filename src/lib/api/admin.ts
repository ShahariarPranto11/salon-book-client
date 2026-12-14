import {
  apiFetch,
  isBackendConfigured,
  parseApiError,
} from "@/lib/api/client";
import type {
  AppointmentStatus,
  PaymentStatus,
} from "@/lib/api/appointments";

export { isBackendConfigured };

export interface AdminDashboardStats {
  totalUsers: number;
  registeredCustomers: number;
  totalServices: number;
  activeServices: number;
  inactiveServices: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  successfulPayments: number;
  totalRevenue: number;
}

export interface RecentAdminAppointment {
  id: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  serviceCategory: string;
  appointmentDate: string;
  timeSlot: string;
  servicePrice: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt: string | null;
}

export interface AdminTransaction {
  id: string;
  appointmentId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  appointmentDate: string | null;
  timeSlot: string | null;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: string;
  createdAt: string | null;
}

export interface TransactionsSummary {
  totalTransactions: number;
  successfulPayments: number;
  totalRevenue: number;
}

export async function fetchAdminDashboardStats(
  signal?: AbortSignal
): Promise<{
  stats: AdminDashboardStats;
  recentAppointments: RecentAdminAppointment[];
}> {
  if (!isBackendConfigured) {
    return {
      stats: {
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
      },
      recentAppointments: [],
    };
  }

  const response = await apiFetch("/admin/stats", {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load dashboard statistics.")
    );
  }

  const payload = (await response.json()) as {
    data: {
      stats: AdminDashboardStats;
      recentAppointments: RecentAdminAppointment[];
    };
  };

  return payload.data;
}

export async function fetchAdminTransactions(
  params: { status?: string; page?: number; limit?: number } = {},
  signal?: AbortSignal
): Promise<{
  transactions: AdminTransaction[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  summary: TransactionsSummary;
}> {
  if (!isBackendConfigured) {
    return {
      transactions: [],
      pagination: { page: 1, limit: params.limit ?? 20, total: 0, totalPages: 1 },
      summary: { totalTransactions: 0, successfulPayments: 0, totalRevenue: 0 },
    };
  }

  const query = new URLSearchParams();
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();

  const response = await apiFetch(`/admin/transactions${qs ? `?${qs}` : ""}`, {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load transactions.")
    );
  }

  const payload = (await response.json()) as {
    data?: AdminTransaction[];
    pagination?: { page: number; limit: number; total: number; totalPages: number };
    summary?: TransactionsSummary;
  };

  return {
    transactions: payload.data ?? [],
    pagination: payload.pagination ?? {
      page: 1,
      limit: params.limit ?? 20,
      total: 0,
      totalPages: 1,
    },
    summary: payload.summary ?? {
      totalTransactions: 0,
      successfulPayments: 0,
      totalRevenue: 0,
    },
  };
}
