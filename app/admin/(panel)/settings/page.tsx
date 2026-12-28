import type { Metadata } from "next";
import { Accounts } from "@/components/admin/Accounts";
import { SettingsEditor } from "@/components/admin/SettingsEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getSite } from "@/lib/data/site";
import { rows } from "@/lib/db";

export const metadata: Metadata = { title: "الإعدادات" };

export default async function SettingsPage() {
  const { id } = await requireAdmin();
  const admins = (await rows("SELECT id, name, email FROM users ORDER BY id")).map((user) => ({
    id: Number(user.id),
    name: String(user.name),
    email: String(user.email),
  }));
  return (
    <>
      <PageHeader title="الإعدادات" />
      <SettingsEditor site={await getSite()} />
      <h2 className="mt-12 mb-5 text-2xl">الحسابات</h2>
      <Accounts admins={admins} current={id} />
    </>
  );
}
