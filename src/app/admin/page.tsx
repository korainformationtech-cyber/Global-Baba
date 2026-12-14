import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminRfqsPanel } from "@/components/admin/AdminRfqsPanel";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllRfqsForAdmin } from "@/lib/admin-rfqs";

export const metadata: Metadata = {
  title: "Admin Sourcing Desk | Globalbaba",
  description: "Review buyer RFQs and manage quotation statuses.",
};

async function AdminDashboardContent() {
  const admin = await requireAdmin();
  const rfqs = await listAllRfqsForAdmin();

  return <AdminRfqsPanel adminEmail={admin.email} initialRfqs={rfqs} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F5F7] p-6 dark:bg-[#0B1120]" />
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
