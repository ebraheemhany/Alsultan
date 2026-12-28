import type { Metadata, Viewport } from "next";
import { AdminProviders } from "@/components/admin/AdminProviders";
import { fontVariables } from "../fonts";
import "../globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | السلطان ليموزين", template: "%s | لوحة التحكم" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#0a2a33" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning className={fontVariables}>
      <body>
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
