import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { Link } from "@/i18n/navigation";
import type { BookingSource } from "@/lib/booking/stored";

const outlineButton =
  "flex min-h-13 items-center rounded-full border border-border px-7 font-semibold transition-colors hover:bg-muted";

/** بعد الإرسال: الطلب اتسجل من الموقع، أو لسه رسالة الواتساب محتاجة إرسال */
export function BookingSent({
  source,
  reference,
  url,
  onEdit,
}: {
  source: BookingSource;
  reference: string;
  url: string;
  onEdit: () => void;
}) {
  const t = useTranslations("Booking");
  const received = source === "site";
  return (
    <div className="container-page py-16 md:py-24">
      <div role="status" className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-6 text-center sm:p-10">
        <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gold text-night">
          {received ? <Check className="h-8 w-8" /> : <FaWhatsapp className="h-8 w-8" />}
        </span>
        <h1 className="text-3xl leading-snug sm:text-4xl">{t(received ? "receivedTitle" : "sentTitle")}</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">{t(received ? "receivedText" : "sentText")}</p>
        <div className="mt-6 rounded-2xl bg-muted px-4 py-4">
          <p className="text-sm text-muted-foreground">{t("reference")}</p>
          <p dir="ltr" className="mt-1 text-2xl font-bold tracking-wide text-brand select-all">
            {reference}
          </p>
        </div>
        <p className="mt-5">
          <Link href={`/account?booking=${reference}`} className="font-semibold text-brand underline-offset-4 hover:underline">
            {t("trackBooking")}
          </Link>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-13 items-center gap-2 rounded-full bg-gold px-7 font-semibold text-night transition-opacity hover:opacity-90"
          >
            <FaWhatsapp className="h-5 w-5 shrink-0" />
            {t(received ? "sendCopy" : "openAgain")}
          </a>
          {received ? (
            <Link href="/" className={outlineButton}>
              {t("backHome")}
            </Link>
          ) : (
            <button type="button" onClick={onEdit} className={outlineButton}>
              {t("edit")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
