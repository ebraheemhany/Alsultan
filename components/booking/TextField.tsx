import { controlClassFor, Field } from "./Field";

type InputProps = Pick<React.ComponentProps<"input">, "type" | "autoComplete" | "dir" | "placeholder" | "disabled" | "readOnly">;

/** خانة كتابة عنوانها جواها، في إتمام الحجز وحساب العميل */
export function TextField({
  id,
  label,
  hint,
  error,
  onChange,
  multiline = false,
  className = "",
  ...props
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange?: (value: string) => void;
  multiline?: boolean;
  className?: string;
} & InputProps) {
  const control = {
    id,
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange?.(event.target.value),
    className: `${controlClassFor("box")} rtl:text-right ${className}`,
  };
  const { type, ...shared } = props;
  return (
    <Field id={id} label={label} hint={hint} error={error} variant="box">
      {multiline ? (
        <textarea rows={3} maxLength={800} {...control} {...shared} className={`${control.className} resize-none`} />
      ) : (
        <input type={type} maxLength={100} {...control} {...shared} />
      )}
    </Field>
  );
}
