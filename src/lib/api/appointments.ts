import {
  apiFetch,
  isBackendConfigured,
  parseApiError,
} from "@/lib/api/client";

export { isBackendConfigured };

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "paid" | "unpaid";

export interface Appointment {
  id: string;
  serviceId?: string;
  customerId: string;
  serviceName: string;
  serviceCategory: string;
  serviceImage?: string | null;
  appointmentDate: string;
  appointmentTime: string;
  timeSlot?: string;
  price: number;
  servicePrice?: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  requestedAt: string;
  createdAt?: string;
  stylistName?: string;
  duration?: string;
  notes?: string;
  message?: string;
  customerName?: string;
  customerEmail?: string;
  customerImage?: string | null;
}

export interface CreateAppointmentInput {
  serviceId: string;
  appointmentDate: string;
  timeSlot: string;
  message?: string;
}

export interface AppointmentsSummary {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  paid: number;
  unpaid: number;
}

export interface AppointmentsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Creates a new appointment booking request for the logged-in customer.
 * Backend endpoint: POST /api/appointments
 */
export async function createAppointment(
  input: CreateAppointmentInput
): Promise<Appointment> {
  const response = await apiFetch("/appointments", {
    method: "POST",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to submit appointment request.")
    );
  }

  const payload = (await response.json()) as { data: Appointment };
  return payload.data;
}

/**
 * Fetches appointments belonging to the currently logged-in customer.
 * Backend endpoint: GET /api/appointments/my
 */
export async function fetchMyAppointments(
  signal?: AbortSignal
): Promise<Appointment[]> {
  if (!isBackendConfigured) {
    return [];
  }

  const response = await apiFetch("/appointments/my", {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load appointments.")
    );
  }

  const payload = (await response.json()) as
    | Appointment[]
    | { data?: Appointment[]; appointments?: Appointment[] };

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.appointments)) return payload.appointments;
  return [];
}

/**
 * Fetches a single appointment by ID (customer's own or any for admin).
 * Backend endpoint: GET /api/appointments/:id
 */
export async function fetchAppointmentById(
  appointmentId: string,
  signal?: AbortSignal
): Promise<Appointment> {
  const response = await apiFetch(
    `/appointments/${encodeURIComponent(appointmentId)}`,
    {
      method: "GET",
      auth: true,
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load appointment details.")
    );
  }

  const payload = (await response.json()) as { data: Appointment };
  return payload.data;
}

/**
 * Cancels an eligible appointment (customer: own pending; admin: pending or confirmed).
 * Backend endpoint: PATCH /api/appointments/:id/cancel
 */
export async function cancelMyAppointment(
  appointmentId: string
): Promise<Appointment | null> {
  if (!isBackendConfigured) {
    throw new Error(
      "Backend server is not connected yet. Set NEXT_PUBLIC_API_BASE_URL to enable cancellation."
    );
  }

  const response = await apiFetch(
    `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    {
      method: "PATCH",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to cancel appointment.")
    );
  }

  try {
    const payload = (await response.json()) as
      | Appointment
      | { data?: Appointment };
    return "data" in payload && payload.data
      ? payload.data
      : (payload as Appointment);
  } catch {
    return null;
  }
}

/**
 * Admin: Lists all appointments with optional status/payment filters and pagination.
 * Backend endpoint: GET /api/appointments/admin
 */
export async function fetchAdminAppointments(
  params: {
    status?: "all" | AppointmentStatus;
    paymentStatus?: "all" | PaymentStatus;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal
): Promise<{
  appointments: Appointment[];
  pagination: AppointmentsPagination;
  summary: AppointmentsSummary;
}> {
  if (!isBackendConfigured) {
    return {
      appointments: [],
      pagination: { page: 1, limit: params.limit ?? 20, total: 0, totalPages: 1 },
      summary: {
        total: 0,
        pending: 0,
        confirmed: 0,
        cancelled: 0,
        paid: 0,
        unpaid: 0,
      },
    };
  }

  const query = new URLSearchParams();
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }
  if (params.paymentStatus && params.paymentStatus !== "all") {
    query.set("paymentStatus", params.paymentStatus);
  }
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const qs = query.toString();
  const response = await apiFetch(`/appointments/admin${qs ? `?${qs}` : ""}`, {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load appointments.")
    );
  }

  const payload = (await response.json()) as {
    data?: Appointment[];
    pagination?: AppointmentsPagination;
    summary?: AppointmentsSummary;
  };

  return {
    appointments: payload.data ?? [],
    pagination: payload.pagination ?? {
      page: 1,
      limit: params.limit ?? 20,
      total: 0,
      totalPages: 1,
    },
    summary: payload.summary ?? {
      total: 0,
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      paid: 0,
      unpaid: 0,
    },
  };
}

/**
 * Admin: Confirms a pending appointment.
 * Backend endpoint: PATCH /api/appointments/:id/confirm
 */
export async function confirmAppointment(
  appointmentId: string
): Promise<Appointment> {
  const response = await apiFetch(
    `/appointments/${encodeURIComponent(appointmentId)}/confirm`,
    {
      method: "PATCH",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to confirm appointment.")
    );
  }

  const payload = (await response.json()) as { data: Appointment };
  return payload.data;
}

/**
 * Admin: Cancels a pending or confirmed appointment.
 * Backend endpoint: PATCH /api/appointments/:id/cancel
 */
export async function cancelAdminAppointment(
  appointmentId: string
): Promise<Appointment> {
  const response = await apiFetch(
    `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    {
      method: "PATCH",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to cancel appointment.")
    );
  }

  const payload = (await response.json()) as { data: Appointment };
  return payload.data;
}

/**
 * Initiates payment for a confirmed, unpaid appointment.
 * Expected backend endpoint: POST /api/appointments/:id/pay (Phase 6: Stripe)
 */
export async function payForAppointment(appointmentId: string): Promise<{
  checkoutUrl?: string;
  appointment?: Appointment;
}> {
  if (!isBackendConfigured) {
    throw new Error(
      "Backend server is not connected yet. Set NEXT_PUBLIC_API_BASE_URL to enable payment."
    );
  }

  const response = await apiFetch(
    `/appointments/${encodeURIComponent(appointmentId)}/pay`,
    {
      method: "POST",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to process payment.")
    );
  }

  try {
    const payload = (await response.json()) as {
      checkoutUrl?: string;
      url?: string;
      data?: Appointment;
      appointment?: Appointment;
    };
    return {
      checkoutUrl: payload.checkoutUrl || payload.url,
      appointment: payload.appointment || payload.data,
    };
  } catch {
    return {};
  }
}

/**
 * Verifies a completed Stripe Checkout session directly with Stripe via the backend
 * (never trusts client-side redirect params alone).
 * Backend endpoint: POST /api/payments/verify-session
 */
export interface VerifiedPaymentReceipt {
  appointmentId: string;
  stripeSessionId: string;
  amount: number;
  currency: string;
}

export async function verifyStripePaymentSession(
  sessionId: string
): Promise<{ paid: boolean; data?: VerifiedPaymentReceipt }> {
  const response = await apiFetch("/payments/verify-session", {
    method: "POST",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Could not verify payment with Stripe.")
    );
  }

  const payload = (await response.json()) as {
    paid?: boolean;
    data?: VerifiedPaymentReceipt;
  };
  return { paid: Boolean(payload.paid), data: payload.data };
}
