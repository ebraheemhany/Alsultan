import { formatShortDate, formatTime, fromDateKey } from "@/lib/format";
import { cairoNow } from "@/lib/booking/validate";

export type Sky = "day" | "dusk" | "night";

/** لون السما في المشهد من الساعة "HH:MM" */
export function skyAt(time: string): Sky {
  const hour = Number(time.slice(0, 2));
  if (hour >= 7 && hour < 16) return "day";
  return (hour >= 16 && hour < 19) || (hour >= 5 && hour < 7) ? "dusk" : "night";
}

const relative = new Intl.RelativeTimeFormat("ar-u-nu-latn", { numeric: "auto" });

/** فرق الدقايق بصيغة "خلال 3 ساعات" أو "قبل يومين" */
function fromMinutes(minutes: number): string {
  if (Math.abs(minutes) < 1) return "الآن";
  if (Math.abs(minutes) < 60) return relative.format(Math.round(minutes), "minute");
  if (Math.abs(minutes) < 48 * 60) return relative.format(Math.trunc(minutes / 60), "hour");
  return relative.format(Math.trunc(minutes / 1440), "day");
}

export const sinceIso = (iso: string) => fromMinutes((new Date(iso).getTime() - Date.now()) / 60_000);

/** وقت التسجيل بتوقيت القاهرة، والسنة لو مش السنة دي */
export function moment(iso: string): string {
  const [date, time] = cairoNow(new Date(iso)).split(" ");
  const year = date.slice(0, 4);
  return `${formatShortDate(date, "ar")}${year === cairoNow().slice(0, 4) ? "" : ` ${year}`}، ${formatTime(time, "ar")}`;
}

/** الوقت الباقي على معاد بتوقيت القاهرة */
export function untilTrip(date: string, time: string): string {
  const minutes = (day: string, clock: string) => {
    const [hour, minute] = clock.split(":").map(Number);
    return fromDateKey(day).getTime() / 60_000 + hour * 60 + minute;
  };
  const [today, now] = cairoNow().split(" ");
  return fromMinutes(minutes(date, time) - minutes(today, now));
}
