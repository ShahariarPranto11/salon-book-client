import { Plus } from "lucide-react";

import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

export default function AdminAddServicePage() {
  return (
    <AdminSectionPlaceholder
      title="Add Service"
      subtitle="Create a new salon service category, pricing, and duration."
      description="The service creation form will connect to your backend API endpoints in the next phase."
      icon={Plus}
    />
  );
}
