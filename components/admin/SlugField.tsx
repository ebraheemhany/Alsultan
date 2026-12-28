"use client";

import { Field } from "./editor";
import { inputClass } from "./ui";

/** الرابط بيتكتب وقت الإضافة بس */
export function SlugField({
  path,
  value,
  isNew,
  onChange,
}: {
  /** اللي قبل الرابط، زي /fleet/ */
  path: string;
  value: string;
  isNew: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <Field
      label="الرابط بالإنجليزية"
      hint={isNew ? "حروف صغيرة وأرقام وشرطة فقط. لا يمكن تغييره بعد الإضافة." : "ثابت حتى لا تتعطل الروابط القديمة ونتائج جوجل."}
    >
      <span dir="ltr" className="flex items-center gap-2">
        <span className="shrink-0 text-sm text-muted-foreground">{path}</span>
        <input
          value={value}
          disabled={!isNew}
          onChange={(event) => onChange(event.target.value.toLowerCase().replace(/[\s_]+/g, "-"))}
          className={`${inputClass} h-11 disabled:opacity-60`}
        />
      </span>
    </Field>
  );
}
