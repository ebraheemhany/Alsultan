"use client";

import { useState, useTransition } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { createAccountLink } from "@/app/admin/actions";
import { quietButton } from "./ui";

/** بيعمل رابط دخول جديد وبيفتح واتساب العميل بيه. وصوله للرقم نفسه هو اللي بيأكد إنه بتاعه */
export function AccountLink({ customer, label }: { customer: string; label: string }) {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError("");
          setLink("");
          // التاب لازم يتفتح مع الضغطة نفسها، وإلا المتصفح هيمنعه
          const tab = window.open("", "_blank");
          if (tab) tab.opener = null;
          startTransition(async () => {
            const result = await createAccountLink(customer).catch(() => ({ error: "تعذر الاتصال. حاول مرة أخرى.", url: undefined }));
            if (!result.url) {
              tab?.close();
              return setError(result.error ?? "");
            }
            if (tab) tab.location.href = result.url;
            setLink(result.url);
          });
        }}
        className={`${quietButton} w-full`}
      >
        <FaWhatsapp className="h-4 w-4 text-success" />
        {label}
      </button>
      <p role="status" className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {error ? (
          <span className="font-medium text-destructive">{error}</span>
        ) : link ? (
          <>
            الرابط جاهز ويعمل مرة واحدة لمدة 3 أيام.{" "}
            <a href={link} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
              فتح واتساب مرة أخرى
            </a>
          </>
        ) : (
          "يفتح محادثة هذا الرقم برسالة فيها رابط خاص به. أرسلها من هنا فقط، ولا ترسل الرابط إلى رقم آخر."
        )}
      </p>
    </div>
  );
}
