import type { Metadata } from "next";
import { brand } from "@/brand";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: `Admin · ${brand.name}`,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="room min-h-svh px-5 py-6 md:px-10">
      <AdminApp />
    </div>
  );
}
