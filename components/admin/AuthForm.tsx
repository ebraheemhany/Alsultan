"use client";

import { useActionState } from "react";
import type { Result } from "@/app/admin/actions";
import { inputClass, primaryButton } from "./ui";

export interface AuthField {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
}

export function AuthForm({
  action,
  fields,
  submit,
}: {
  action: (state: Result, form: FormData) => Promise<Result>;
  fields: AuthField[];
  submit: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-5">
      {fields.map(({ name, label, type = "text", autoComplete, hint }) => (
        <div key={name}>
          <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">
            {label}
          </label>
          <input
            id={name}
            name={name}
            type={type}
            required
            autoComplete={autoComplete}
            dir={type === "text" ? undefined : "ltr"}
            aria-describedby={hint ? `${name}-hint` : undefined}
            className={`${inputClass} h-12`}
          />
          {hint && (
            <p id={`${name}-hint`} className="mt-1.5 text-xs text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
      ))}
      {state.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${primaryButton} h-12 w-full text-base`}>
        {pending ? "لحظة واحدة..." : submit}
      </button>
    </form>
  );
}
