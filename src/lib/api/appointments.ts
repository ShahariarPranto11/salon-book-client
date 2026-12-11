export type AppointmentStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "paid" | "unpaid";

export interface Appointment {
  id: string;
  customerId: string;
  serviceName: string;
  serviceCategory: string;
  serviceImage?: string | null;
  appointmentDate: string;
  appointmentTime: string;
  price: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  requestedAt: string;
  stylistName?: string;
  duration?: string;
  notes?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

export const isBackendConfigured = Boolean(API_BASE_URL);

async function parseErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { message?: string; error?: string };
    return body.message || body.error || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Fetches appointments belonging to the currently logged-in customer.
 * Expected backend endpoint: GET {NEXT_PUBLIC_API_BASE_URL}/appointments/my
 * Accepts either `Appointment[]` or `{ data: Appointment[] }` / `{ appointments: Appointment[] }`.
 */
export async function fetchMyAppointments(
  signal?: AbortSignal
): Promise<Appointment[]> {
  if (!API_BASE_URL) {
    return [];
  }

  const response = await fetch(`${API_BASE_URL}/appointments/my`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "Failed to load appointments.")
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
 * Cancels a pending appointment request for the logged-in customer.
 * Expected backend endpoint: PATCH {NEXT_PUBLIC_API_BASE_URL}/appointments/:id/cancel
 */
export async function cancelMyAppointment(
  appointmentId: string
): Promise<Appointment | null> {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend server is not connected yet. Set NEXT_PUBLIC_API_BASE_URL to enable cancellation."
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { Accept: "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "Failed to cancel appointment.")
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
 * Initiates or completes payment for a confirmed appointment.
 * Expected backend endpoint: POST {NEXT_PUBLIC_API_BASE_URL}/appointments/:id/pay
 * Supports either a redirect `{ checkoutUrl }` or an updated `{ data: Appointment }`.
 */
export async function payForAppointment(appointmentId: string): Promise<{
  checkoutUrl?: string;
  appointment?: Appointment;
}> {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend server is not connected yet. Set NEXT_PUBLIC_API_BASE_URL to enable payment."
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/appointments/${encodeURIComponent(appointmentId)}/pay`,
    {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "Failed to process payment.")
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
