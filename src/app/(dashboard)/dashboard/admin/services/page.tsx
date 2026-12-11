import { Scissors } from "lucide-react";

import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

export default function AdminServicesPage() {
  return (
    <AdminSectionPlaceholder
      title="Manage Services"
      subtitle="View, edit, and organize SalonBook service listings."
      description="Service catalog management will connect to your backend server in the next phase."
      icon={Scissors}
    />
  );
}
