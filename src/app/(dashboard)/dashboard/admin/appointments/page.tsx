import { Calendar } from "lucide-react";

import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

export default function AdminAppointmentsPage() {
  return (
    <AdminSectionPlaceholder
      title="Manage Appointments"
      subtitle="Review, confirm, or cancel incoming customer booking requests."
      description="Appointment approval workflows will connect to your backend server in the next phase."
      icon={Calendar}
    />
  );
}
