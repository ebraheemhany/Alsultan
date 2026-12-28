import { useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa6";
import { useSite } from "@/lib/site";

/** زرار ثابت في كل الصفحات */
export function WhatsAppButton() {
  const t = useTranslations("Common");
  const { whatsappUrl } = useSite();
  return (
    <a
      href={whatsappUrl(t("whatsappGeneral"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsapp")}
      className="fixed bottom-6 end-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/85"
    >
      <FaWhatsapp className="h-6 w-6" />
    </a>
  );
}
