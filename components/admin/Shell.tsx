"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BriefcaseBusiness,
  CalendarCheck,
  CarFront,
  ExternalLink,
  FileText,
  Languages,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { SEAL } from "@/components/layout/Brand";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "الحجوزات", icon: CalendarCheck },
  { href: "/admin/vehicles", label: "السيارات", icon: CarFront },
  { href: "/admin/services", label: "الخدمات", icon: BriefcaseBusiness },
  { href: "/admin/destinations", label: "المدن", icon: MapPinned },
  { href: "/admin/texts", label: "نصوص الموقع", icon: Languages },
  { href: "/admin/legal", label: "الشروط والخصوصية", icon: FileText },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

const never = () => () => {};

interface ShellProps {
  name: string;
  newBookings: number;
  children: React.ReactNode;
}

export function Shell({ name, newBookings, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col overflow-y-auto bg-night text-white lg:flex dark:border-e dark:border-border">
        <Sidebar name={name} newBookings={newBookings} />
      </aside>
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 bg-night px-4 text-white lg:hidden">
        <Brand />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label={newBookings > 0 ? `القائمة، ${newBookings} حجوزات جديدة` : "القائمة"}
            className="relative flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
            {newBookings > 0 && <span className="absolute end-2 top-2 h-2.5 w-2.5 rounded-full bg-gold" />}
          </SheetTrigger>
          <SheetContent side="left" showCloseButton={false} className="w-[min(19rem,88vw)] gap-0 overflow-y-auto border-white/10 bg-night p-0 text-white">
            <SheetTitle className="sr-only">القائمة</SheetTitle>
            <SheetClose
              aria-label="إغلاق"
              className="absolute end-3 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </SheetClose>
            <Sidebar name={name} newBookings={newBookings} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-9">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-3">
      <Image src={SEAL} alt="" width={44} height={44} loading="eager" />
      <span className="font-heading text-xl leading-tight font-semibold">
        السلطان
        <span className="block font-sans text-xs font-normal text-white/70">لوحة التحكم</span>
      </span>
    </span>
  );
}

function Sidebar({ name, newBookings, onNavigate }: { name: string; newBookings: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  // المظهر معروف في المتصفح بس
  const dark = useSyncExternalStore(never, () => true, () => false) && resolvedTheme === "dark";
  const footerClass =
    "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/75 transition-colors hover:bg-white/8 hover:text-white";

  return (
    <>
      <div className="px-5 py-5">
        <Brand />
      </div>
      <nav className="flex flex-col gap-1 px-3 py-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
                active ? "bg-gold text-night" : "text-white/85 hover:bg-white/8 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{label}</span>
              {href === "/admin/bookings" && newBookings > 0 && (
                <span
                  aria-label={`${newBookings} جديدة`}
                  className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
                    active ? "bg-night text-white" : "bg-gold text-night"
                  }`}
                >
                  {newBookings}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-white/10 px-3 py-4">
        <p className="truncate px-3 pb-2 text-sm font-semibold">{name}</p>
        <a href="/" target="_blank" rel="noopener" className={footerClass}>
          <ExternalLink className="h-4 w-4" />
          فتح الموقع
        </a>
        <button type="button" onClick={() => setTheme(dark ? "light" : "dark")} className={footerClass}>
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {dark ? "المظهر الفاتح" : "المظهر الداكن"}
        </button>
        <form action={logout}>
          <button className={footerClass}>
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
        </form>
      </div>
    </>
  );
}
