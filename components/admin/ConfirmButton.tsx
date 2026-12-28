"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/app/admin/actions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { quietButton } from "./ui";

/** زرار حذف بيسأل الأول */
export function ConfirmButton({
  title,
  description,
  confirmLabel,
  action,
  onDone,
  className,
  label,
  children,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  action: () => Promise<Result>;
  onDone?: () => void;
  className: string;
  label?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className={className}
      >
        {children}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-[min(26rem,calc(100vw-2rem))] gap-0 rounded-2xl p-6">
          <DialogTitle className="text-xl leading-snug font-semibold">{title}</DialogTitle>
          <DialogDescription className="mt-2 leading-relaxed">{description}</DialogDescription>
          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={quietButton}>
              إلغاء
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await action().catch((): Result => ({ error: "تعذر الاتصال. حاول مرة أخرى." }));
                  if (result?.error) return setError(result.error);
                  setOpen(false);
                  onDone?.();
                })
              }
              className="inline-flex h-11 items-center rounded-full bg-destructive px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {confirmLabel}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
