"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa6";
import { usePathname } from "@/i18n/navigation";
import { useSite } from "@/lib/site";

/** فيه زرار أو خانة تحت النقطة دي. الكروت الكبيرة مش محسوبة لأن الزرار مابيغطيش إلا جزء صغير منها */
const hasControl = (x: number, y: number, except: Element) =>
  document.elementsFromPoint(x, y).some((element) => {
    const control = element.closest("a, button, input, textarea, label");
    return control && control !== except && control.getBoundingClientRect().height < 120;
  });

/** زرار ثابت في كل الصفحات، وبيختفي طول ما هو واقف فوق زرار أو خانة */
export function WhatsAppButton() {
  const t = useTranslations("Common");
  const { whatsappUrl } = useSite();
  const pathname = usePathname();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const { left, right, top, bottom } = button.getBoundingClientRect();
      const covering = [left, (left + right) / 2, right].some((x) =>
        [top, (top + bottom) / 2, bottom].some((y) => hasControl(x, y, button)),
      );
      button.toggleAttribute("data-covering", covering);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return (
    <aside aria-label={t("whatsapp")}>
      <a
        ref={ref}
        href={whatsappUrl(t("whatsappGeneral"))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("whatsapp")}
        className="fixed end-6 bottom-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-[opacity,background-color] duration-200 hover:bg-primary/85 not-focus-visible:data-covering:pointer-events-none not-focus-visible:data-covering:opacity-0"
      >
        <FaWhatsapp className="h-6 w-6" />
      </a>
    </aside>
  );
}
