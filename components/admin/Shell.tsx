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
  Tag,
  Users,
  X,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { SEAL } from "@/components/layout/Brand";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const sections = [
  {
    title: "التشغيل",
    links: [
      { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
      { href: "/admin/bookings", label: "الحجوزات", icon: CalendarCheck },
      { href: "/admin/customers", label: "العملاء", icon: Users },
    ],
  },
  {
    title: "ما نقدمه",
    links: [
      { href: "/admin/vehicles", label: "السيارات", icon: CarFront },
      { href: "/admin/services", label: "الخدمات", icon: BriefcaseBusiness },
      { href: "/admin/destinations", label: "المدن", icon: MapPinned },
      { href: "/admin/offers", label: "العروض", icon: Tag },
    ],
  },
  {
    title: "الموقع",
    links: [
      { href: "/admin/texts", label: "نصوص الموقع", icon: Languages },
      { href: "/admin/legal", label: "الشروط والخصوصية", icon: FileText },
      { href: "/admin/settings", label: "الإعدادات", icon: Settings },
    ],
  },
];
/** الأكتر استخدامًا، في شريط تحت على الموبايل */
const mainLinks = [...sections[0].links, sections[1].links[0]];
const isActive = (href: string, pathname: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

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
      <div className="sticky top-0 z-40 flex h-16 items-center bg-night px-4 text-white lg:hidden">
        <Brand />
      </div>
      <main className="min-w-0 px-4 pt-5 pb-24 md:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <MobileBar newBookings={newBookings}>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger aria-label="باقي القائمة" className={`${barItem} text-white/80`}>
            <Menu className="h-5.5 w-5.5" />
            المزيد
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
      </MobileBar>
    </div>
  );
}

const barItem = "flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium";

function MobileBar({ newBookings, children }: { newBookings: number; children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <nav aria-label="التنقل السريع" className="fixed inset-x-0 bottom-0 z-40 flex bg-night pb-[env(safe-area-inset-bottom)] lg:hidden">
      <span aria-hidden="true" className="road absolute inset-x-0 top-0 opacity-60" />
      {mainLinks.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, pathname);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${barItem} ${active ? "text-gold" : "text-white/80"}`}>
            <span className="relative">
              <Icon className="h-5.5 w-5.5" />
              {href === "/admin/bookings" && newBookings > 0 && (
                <span
                  aria-label={`${newBookings} جديدة`}
                  className="absolute -end-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.6875rem] font-bold text-night tabular-nums"
                >
                  {newBookings}
                </span>
              )}
            </span>
            {label}
          </Link>
        );
      })}
      {children}
    </nav>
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
      <nav aria-label="أقسام اللوحة" className="relative space-y-5 px-3 pt-1 pb-6">
        {/* الطريق ماشي جنب القايمة، والصفحة المفتوحة محطة عليه */}
        <span aria-hidden="true" className="road-vertical absolute inset-y-2 start-[1.45rem]" />
        {sections.map(({ title, links }) => (
          <div key={title}>
            <p className="mb-1 ps-9 text-xs font-medium text-white/60">{title}</p>
            {links.map(({ href, label, icon: Icon }) => {
              const active = isActive(href, pathname);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex min-h-11 items-center gap-3 rounded-xl ps-9 pe-3 font-medium transition-colors ${
                    active ? "text-gold" : "text-white/85 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute start-1 top-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                      active ? "h-4.5 w-4.5 bg-gold shadow-[0_0_18px_2px_#dcb46899]" : "ms-1 h-2.5 w-2.5 border-2 border-gold/70 bg-night group-hover:bg-gold"
                    }`}
                  />
                  <span className={`flex min-h-10 flex-1 items-center gap-3 rounded-xl px-3 transition-colors ${active ? "bg-white/10" : "group-hover:bg-white/6"}`}>
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{label}</span>
                    {href === "/admin/bookings" && newBookings > 0 && (
                      <span
                        aria-label={`${newBookings} جديدة`}
                        className="flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-night tabular-nums"
                      >
                        {newBookings}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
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
