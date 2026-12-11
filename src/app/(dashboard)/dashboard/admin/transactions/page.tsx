import { CreditCard } from "lucide-react";

import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

export default function AdminTransactionsPage() {
  return (
    <AdminSectionPlaceholder
      title="Transactions"
      subtitle="Track customer payments, invoices, and payout summaries."
      description="Payment history and transaction reporting will connect to your backend server in the next phase."
      icon={CreditCard}
    />
  );
}
