import { cn } from "@/lib/utils";
import type {
  AppointmentStatus,
  PaymentStatus,
} from "@/lib/api/appointments";

const appointmentStatusStyles: Record<
  AppointmentStatus,
  { label: string; badge: string; dot: string }
> = {
  confirmed: {
    label: "Confirmed",
    badge: "bg-[#E5F4EC] text-[#227A4B]",
    dot: "bg-[#227A4B]",
  },
  pending: {
    label: "Pending",
    badge: "bg-[#FBF1D6] text-[#9A6E1B]",
    dot: "bg-[#C99224]",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-[#FCE8E8] text-[#B43C3C]",
    dot: "bg-[#C94A4A]",
  },
};

const paymentStatusStyles: Record<
  PaymentStatus,
  { label: string; badge: string; dot: string }
> = {
  paid: {
    label: "Paid",
    badge: "bg-[#E5F4EC] text-[#227A4B]",
    dot: "bg-[#227A4B]",
  },
  unpaid: {
    label: "Unpaid",
    badge: "bg-[#FBF1D6] text-[#9A6E1B]",
    dot: "bg-[#C99224]",
  },
};

export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  const config = appointmentStatusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 [font-family:ui-sans-serif,system-ui,sans-serif] text-xs font-medium",
        config.badge,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const config = paymentStatusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 [font-family:ui-sans-serif,system-ui,sans-serif] text-xs font-medium",
        config.badge,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
