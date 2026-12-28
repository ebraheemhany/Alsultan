import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { saveDraft } from "@/lib/booking/draft";
import { bookingMessage, messageLocaleFor, type MessageLabels } from "@/lib/booking/message";
import { newReference, type BookingSource } from "@/lib/booking/stored";
import { postBooking } from "@/lib/booking/submit";
import type { BookingRequest } from "@/lib/booking/types";
import { readCurrency } from "@/lib/currency";
import type { Vehicle } from "@/lib/data/fleet";
import { languageOf } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";

/** إرسال الحجز من الموقع أو على واتساب. في الحالتين بيتسجل للداشبورد */
export function useBookingSubmit(booking: BookingRequest, vehicle: Vehicle | null, labels: MessageLabels) {
  const locale = asLocale(useLocale());
  const { whatsappUrl } = useSite();
  // إعادة المحاولة بنفس البيانات بتستخدم نفس الرقم، وأي تعديل بياخد رقم جديد
  const last = useRef<{ booking: BookingRequest; reference: string } | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "failed">("idle");
  const [sent, setSent] = useState<{ source: BookingSource; reference: string; url: string } | null>(null);

  const send = async (source: BookingSource) => {
    if (status === "saving") return;
    if (last.current?.booking !== booking) last.current = { booking, reference: newReference() };
    const { reference } = last.current;
    const currency = readCurrency();
    const messageLocale = messageLocaleFor(locale);
    const url = whatsappUrl(
      bookingMessage(booking, {
        reference,
        labels,
        locale: messageLocale,
        vehicleName: vehicle?.name[messageLocale] ?? null,
        currency,
        customerLanguage: messageLocale === locale ? null : languageOf(locale).name,
      }),
    );
    const submission = { reference, source, locale, currency, booking };

    if (source === "whatsapp") {
      // لازم تتفتح قبل أي await وإلا المتصفح هيمنعها. الرسالة نفسها فيها كل البيانات لو التسجيل فشل
      window.open(url, "_blank", "noopener,noreferrer");
      void postBooking(submission);
    } else {
      setStatus("saving");
      if (!(await postBooking(submission))) return setStatus("failed");
      saveDraft(null);
    }
    setStatus("idle");
    setSent({ source, reference, url });
    window.scrollTo({ top: 0 });
  };

  return { sent, status, send, edit: () => setSent(null) };
}
