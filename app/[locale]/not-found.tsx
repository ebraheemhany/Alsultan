import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("ErrorPages");
  const tNav = useTranslations("Nav");
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-8xl font-semibold text-brand">404</p>
      <h1 className="mt-4 text-4xl leading-tight">{t("notFoundTitle")}</h1>
      <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{t("notFoundDescription")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="flex h-12 items-center rounded-full bg-primary px-7 font-bold text-primary-foreground hover:bg-primary/85">
          {t("backHome")}
        </Link>
        <Link href="/fleet" className="flex h-12 items-center rounded-full border border-border px-7 font-bold hover:border-primary">
          {tNav("fleet")}
        </Link>
      </div>
    </div>
  );
}
