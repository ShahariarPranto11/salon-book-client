import { Users } from "lucide-react";

import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

export default function AdminUsersPage() {
  return (
    <AdminSectionPlaceholder
      title="Manage Users"
      subtitle="View registered customers and manage user roles."
      description="Customer directory and role administration will connect to your backend server in the next phase."
      icon={Users}
    />
  );
}
