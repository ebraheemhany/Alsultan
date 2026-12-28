import { NextIntlClientProvider } from "next-intl";
import { getSiteMessages } from "@/lib/data/site";
import { getMessages, type Messages } from "@/lib/data/texts";

/** مكونات فورم الموقع بتاخد نصوصها من هنا لما تتعرض في الداشبورد، من غير الكلام الموجه للعميل */
export async function SiteTexts({ children }: { children: React.ReactNode }) {
  const [{ Booking, SearchBar, Map, Common, Fleet }, site] = await Promise.all([getMessages("ar"), getSiteMessages()]);
  const messages = {
    Booking: { ...(Booking as Messages), anyVehicle: "أي سيارة مناسبة", anyVehicleHint: "العميل لم يحدد سيارة" },
    SearchBar,
    Map,
    Common,
    Fleet,
    Site: { ...site },
  };
  return (
    <NextIntlClientProvider locale="ar" messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
