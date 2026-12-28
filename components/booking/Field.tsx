/**
 * form: خانة كتابة بعنوان فوقها. panel: زرار التاريخ والوقت.
 * point: نقطة A أو B في لوحة المسار. box: خانة كتابة عنوانها جواها، في صفحة إتمام الحجز.
 * لوحة بداية الحجز: glass للأماكن فوق المشهد، و bar للتفاصيل في الشريط الأبيض.
 */
export type FieldVariant = "form" | "bar" | "glass" | "panel" | "point" | "box";

const softControl =
  "flex min-h-14 w-full min-w-0 items-center gap-2.5 rounded-2xl border border-transparent bg-muted px-4 py-3 text-start text-foreground transition-colors hover:bg-secondary aria-invalid:border-destructive data-popup-open:border-primary";

/** زرار بياخد الخانة كلها، والإطار بيظهر عليها وهي مفتوحة */
const cellControl =
  "flex w-full min-w-0 items-center text-start font-bold outline-none after:absolute after:inset-0 after:ring-primary after:ring-inset focus-visible:after:ring-2 data-popup-open:after:ring-2";

const controls: Record<FieldVariant, string> = {
  form: `${softControl} placeholder:text-muted-foreground`,
  panel: softControl,
  box: "block w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground",
  bar: `${cellControl} text-[0.9375rem] leading-tight text-balance text-foreground after:rounded-2xl xl:text-base`,
  glass: `${cellControl} leading-snug text-white after:rounded-[1.25rem] md:max-lg:text-sm lg:text-lg xl:text-xl`,
  point: `${cellControl} gap-2 text-foreground after:rounded-2xl aria-invalid:after:border aria-invalid:after:border-destructive`,
};
export const controlClassFor = (variant: FieldVariant) => controls[variant];

/** عنوان الخانة ورسالة الخطأ. الـ label ليه id عشان الأزرار اللي شغالة كخانات */
export function Field({
  id,
  label,
  hint,
  error,
  icon,
  variant = "form",
  children,
}: {
  id: string;
  label: React.ReactNode;
  hint?: string;
  error?: string;
  /** بيظهر في bar و glass بس */
  icon?: React.ReactNode;
  variant?: FieldVariant;
  children: React.ReactNode;
}) {
  const errorText = error && (
    <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
      {error}
    </p>
  );

  if (variant === "bar" || variant === "glass") {
    const isGlass = variant === "glass";
    return (
      <div
        data-field-cell
        className={`relative flex min-h-17 min-w-0 items-center py-2.5 transition-colors ${
          isGlass
            ? "gap-3 rounded-[1.25rem] border border-white/15 bg-[#14606d]/80 px-4 hover:bg-[#176977] lg:min-h-19 lg:pe-11 xl:gap-4 xl:ps-5 xl:pe-12"
            : "gap-2.5 rounded-2xl px-3 max-[22.5rem]:gap-2 max-[22.5rem]:px-2 before:absolute before:inset-y-4 before:start-0 before:border-s before:border-border hover:bg-muted xl:gap-3 xl:px-4"
        }`}
      >
        {icon}
        <div className="min-w-0 flex-1">
          <span
            id={`${id}-label`}
            className={`mb-0.5 block truncate ${isGlass ? "text-[0.8125rem] text-white/80" : "text-xs text-muted-foreground xl:text-[0.8125rem]"}`}
          >
            {label}
          </span>
          {children}
        </div>
      </div>
    );
  }
  if (variant === "box") {
    return (
      <div className="min-w-0">
        <label
          id={`${id}-label`}
          htmlFor={id}
          className="block cursor-text rounded-2xl border border-transparent bg-muted px-4 py-3 transition-colors focus-within:border-primary hover:bg-secondary has-aria-invalid:border-destructive"
        >
          <span className="mb-0.5 block text-sm text-muted-foreground">
            {label}
            {hint && ` (${hint})`}
          </span>
          {children}
        </label>
        {errorText}
      </div>
    );
  }
  if (variant === "point") {
    return (
      <div data-field-cell className="relative min-w-0 flex-1 rounded-2xl px-4 py-3">
        <span id={`${id}-label`} className="mb-0.5 block truncate text-sm text-muted-foreground">
          {label}
        </span>
        {children}
        {errorText}
      </div>
    );
  }
  return (
    <div className="min-w-0 flex-1">
      <label
        id={`${id}-label`}
        htmlFor={id}
        className={variant === "panel" ? "sr-only" : "mb-1.5 block text-sm font-semibold"}
      >
        {label}
        {hint && <span className="ms-1.5 font-normal text-muted-foreground">({hint})</span>}
      </label>
      {children}
      {errorText}
    </div>
  );
}
