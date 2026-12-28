"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, UserPlus } from "lucide-react";

const tabs = [
  { href: "/admin/login", label: "دخول", icon: LogIn },
  { href: "/admin/setup", label: "حساب جديد", icon: UserPlus },
];

/** التنقل بين صفحتين الدخول، بنفس شكل أنواع الرحلات في لوحة الحجز */
export function AuthTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="الدخول أو إنشاء حساب" className="relative mb-5 grid grid-cols-2 rounded-[1.25rem] bg-night/55 p-1 ring-1 ring-white/12">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 start-1 w-[calc(50%-0.25rem)] rounded-2xl bg-gold transition-transform duration-300 ease-out ${
          pathname === tabs[1].href ? "-translate-x-full" : ""
        }`}
      />
      {tabs.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-11 items-center justify-center gap-2 rounded-2xl font-semibold transition-colors duration-300 ${
              isActive ? "text-night" : "text-white/85 hover:text-gold"
            }`}
          >
            <Icon className="h-4.5 w-4.5 shrink-0 -scale-x-100" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
