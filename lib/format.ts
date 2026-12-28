/** "2027-01-02" ← 2 يناير 2027 */
export function formatDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(`${locale}-u-nu-latn`, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fromDateKey(date));
}

/** "2027-01-02" ← 2 يناير */
export function formatShortDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(`${locale}-u-nu-latn`, {
    day: "numeric",
    month: "long",
  }).format(fromDateKey(date));
}

/** "18:30" ← 6:30 م أو 6:30 PM */
export function formatTime(time: string, locale: string): string {
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(`${locale}-u-nu-latn`, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hour, minute));
}

/** 95 ← "ساعة و35 دقيقة" */
export function formatDuration(minutes: number, locale: string): string {
  const unit = (value: number, name: "hour" | "minute") =>
    new Intl.NumberFormat(`${locale}-u-nu-latn`, { style: "unit", unit: name, unitDisplay: locale === "ar" ? "long" : "short" }).format(value);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [hours && unit(hours, "hour"), rest && unit(rest, "minute")].filter((part) => part !== 0);
  return new Intl.ListFormat(locale, { style: "long", type: "unit" }).format(parts);
}

export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}
