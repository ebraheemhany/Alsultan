import { BadgeCheck, Banknote, Flag, Inbox } from "lucide-react";
import { statusLabels } from "@/lib/admin/labels";
import type { BookingStatus } from "@/lib/booking/stored";

const stations = [
  { status: "new", icon: Inbox },
  { status: "quoted", icon: Banknote },
  { status: "confirmed", icon: BadgeCheck },
  { status: "completed", icon: Flag },
] as const;

/** مراحل الحجز محطات على طريق، واللي عدّت بتبقى دهبي */
export function StatusRoad({ value, disabled, onChange }: { value: BookingStatus; disabled: boolean; onChange: (status: BookingStatus) => void }) {
  const cancelled = value === "cancelled";
  const reached = stations.findIndex(({ status }) => status === value);
  return (
    <div role="group" aria-label="حالة الحجز">
      <div className="relative grid grid-cols-4">
        <span aria-hidden="true" className="absolute inset-x-[12.5%] top-[1.3rem] h-1 rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-gold transition-[width] duration-500 ease-out"
            style={{ width: `${(Math.max(reached, 0) / 3) * 100}%` }}
          />
        </span>
        {stations.map(({ status, icon: Icon }, index) => (
          <button
            key={status}
            type="button"
            aria-pressed={status === value}
            disabled={disabled}
            onClick={() => onChange(status)}
            className="group relative flex flex-col items-center gap-2 rounded-xl pb-1 text-center text-xs leading-tight"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                index <= reached
                  ? "border-gold bg-gold text-night"
                  : "border-border bg-card text-muted-foreground group-hover:border-gold group-hover:text-foreground"
              } ${status === value ? "ring-4 ring-gold/30" : ""}`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className={status === value ? "font-bold" : "text-muted-foreground"}>{statusLabels[status]}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-pressed={cancelled}
        disabled={disabled}
        onClick={() => onChange("cancelled")}
        className={`mt-4 flex h-10 w-full items-center justify-center rounded-full text-sm font-medium transition-colors ${
          cancelled ? "bg-destructive/10 text-destructive" : "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        }`}
      >
        {cancelled ? "الحجز ملغي. اختر أي مرحلة لإعادة فتحه." : "إلغاء الحجز"}
      </button>
    </div>
  );
}
