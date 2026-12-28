"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, Eye, EyeOff, KeyRound, LockKeyhole, Mail, UserRound } from "lucide-react";
import type { Result } from "@/app/admin/actions";
import { authAlert, authButton } from "./ui";

const icons = { name: UserRound, email: Mail, password: LockKeyhole, key: KeyRound };

export interface AuthField {
  name: keyof typeof icons;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  minLength?: number;
  hint?: string;
}

/** كل خانة محطة على الطريق، وبتنوّر دهبي لما تتملى صح */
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
  // React بيفضّي الفورم بعد كل محاولة، فالاسم والبريد بيرجعوا لو حصل خطأ
  const [typed, setTyped] = useState<Record<string, string>>({});
  return (
    <form
      action={formAction}
      onSubmit={({ currentTarget }) => {
        const form = new FormData(currentTarget);
        setTyped({ name: String(form.get("name") ?? ""), email: String(form.get("email") ?? "") });
      }}
      className="space-y-2.5"
    >
      {fields.map((field, index) => (
        <Stop key={field.name} first={index === 0} field={field} defaultValue={typed[field.name]} moving={pending} />
      ))}
      {state.error && (
        <p role="alert" className={authAlert}>
          {state.error}
        </p>
      )}
      <button disabled={pending} className={authButton}>
        {pending ? "لحظة واحدة..." : submit}
        {!pending && <ArrowLeft className="h-5 w-5 shrink-0" />}
      </button>
    </form>
  );
}

function Stop({
  field,
  first,
  defaultValue,
  moving,
}: {
  field: AuthField;
  first: boolean;
  defaultValue?: string;
  moving: boolean;
}) {
  const { name, label, type = "text", autoComplete, minLength, hint } = field;
  const [shown, setShown] = useState(false);
  const Icon = icons[name];
  const EyeIcon = shown ? EyeOff : Eye;
  return (
    <div
      className={`group relative flex min-h-18 items-center gap-3 rounded-[1.25rem] border border-white/15 bg-[#14606d]/80 ps-3.5 transition-colors focus-within:border-gold focus-within:bg-[#176977] hover:bg-[#176977] sm:gap-4 sm:ps-4 ${
        type === "password" ? "pe-2" : "pe-4"
      }`}
    >
      <span
        aria-hidden="true"
        className={`road-vertical absolute start-[1.9375rem] -bottom-2.5 sm:start-[2.0625rem] ${first ? "top-1/2" : "top-0"} ${moving ? "road-moving" : ""}`}
      />
      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-night text-gold transition-colors duration-300 group-has-[input:valid]:bg-gold group-has-[input:valid]:text-night"
      >
        <Icon className="h-4 w-4" />
      </span>
      <label htmlFor={name} className="min-w-0 flex-1 cursor-text py-2.5">
        <span className="block text-[0.8125rem] text-white/80">{label}</span>
        <input
          id={name}
          name={name}
          type={shown ? "text" : type}
          required
          minLength={minLength}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          dir={type === "text" ? undefined : "ltr"}
          aria-describedby={hint ? `${name}-hint` : undefined}
          className="auth-input block h-7 w-full min-w-0 bg-transparent text-right text-base font-semibold text-white outline-none sm:text-lg"
        />
        {hint && (
          <span id={`${name}-hint`} className="mt-0.5 block text-xs text-white/75">
            {hint}
          </span>
        )}
      </label>
      {type === "password" && (
        <button
          type="button"
          aria-label={`${shown ? "إخفاء" : "إظهار"} ${label}`}
          onClick={() => setShown(!shown)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <EyeIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
