import { redirect } from "next/navigation";

export default function LegalIndex() {
  redirect("/admin/legal/terms");
}
