import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getAdminSession } from "@/lib/auth";
import { getPortfolioData, listInquiries } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CMS Studio — iamÅyo Portfolio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLogin />;
  }

  const [data, inquiries] = await Promise.all([
    getPortfolioData(true),
    listInquiries(),
  ]);

  return (
    <AdminDashboard
      initialData={data}
      initialInquiries={inquiries}
      username={session.sub}
    />
  );
}
