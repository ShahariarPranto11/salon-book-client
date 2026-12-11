"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  cancelMyAppointment,
  fetchMyAppointments,
  isBackendConfigured,
  payForAppointment,
  type Appointment,
} from "@/lib/api/appointments";

interface ActionResult {
  ok: boolean;
  error?: string;
  redirecting?: boolean;
}

interface AppointmentsContextValue {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  isBackendConfigured: boolean;
  refetch: () => Promise<void>;
  cancelAppointment: (id: string) => Promise<ActionResult>;
  payAppointment: (id: string) => Promise<ActionResult>;
}

const AppointmentsContext = createContext<AppointmentsContextValue | null>(
  null
);

export function AppointmentsProvider({
  customerId,
  children,
}: {
  customerId: string;
  children: React.ReactNode;
}) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    if (!isBackendConfigured) {
      setAppointments([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyAppointments();
      const owned = data.filter(
        (item) => !item.customerId || item.customerId === customerId
      );
      setAppointments(owned);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load appointments."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    fetchMyAppointments(controller.signal)
      .then((data) => {
        // Enforce ownership on client as defense-in-depth (backend must also filter by user).
        const owned = data.filter(
          (item) => !item.customerId || item.customerId === customerId
        );
        setAppointments(owned);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load appointments."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [customerId]);

  const cancelAppointment = async (id: string): Promise<ActionResult> => {
    const target = appointments.find((item) => item.id === id);
    if (!target) {
      return { ok: false, error: "Appointment not found." };
    }
    if (target.status !== "pending") {
      return {
        ok: false,
        error: "Only pending appointment requests can be cancelled.",
      };
    }

    try {
      const updated = await cancelMyAppointment(id);
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === id
            ? (updated ?? { ...item, status: "cancelled" })
            : item
        )
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to cancel appointment.",
      };
    }
  };

  const payAppointment = async (id: string): Promise<ActionResult> => {
    const target = appointments.find((item) => item.id === id);
    if (!target) {
      return { ok: false, error: "Appointment not found." };
    }
    if (target.status !== "confirmed") {
      return {
        ok: false,
        error: "Payment is only available for confirmed appointments.",
      };
    }
    if (target.paymentStatus === "paid") {
      return { ok: false, error: "This appointment is already paid." };
    }

    try {
      const result = await payForAppointment(id);
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return { ok: true, redirecting: true };
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item.id === id
            ? (result.appointment ?? { ...item, paymentStatus: "paid" })
            : item
        )
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to process payment.",
      };
    }
  };

  return (
    <AppointmentsContext.Provider
      value={{
        appointments,
        isLoading,
        error,
        isBackendConfigured,
        refetch,
        cancelAppointment,
        payAppointment,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const ctx = useContext(AppointmentsContext);
  if (!ctx) {
    throw new Error("useAppointments must be used inside AppointmentsProvider");
  }
  return ctx;
}
