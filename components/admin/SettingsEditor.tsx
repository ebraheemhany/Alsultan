"use client";

import { saveSite } from "@/app/admin/actions";
import { photoUrl } from "@/lib/admin/images";
import { SITE_PHOTOS, type SitePhoto, type SiteSettings } from "@/lib/site";
import { Editor, Field, ImageField, NumberField } from "./editor";
import { inputClass, Panel } from "./ui";

const photoLabels: Record<SitePhoto, string> = {
  giza: "الرئيسية: الصورة الأولى",
  felucca: "الرئيسية: الصورة الثانية",
  philae: "الرئيسية: الصورة الثالثة، ورأس «من نحن»",
  nile: "الرئيسية: الصورة العريضة",
  limousine: "رأس صفحة السيارات",
  driver: "رأس صفحة «اتصل بنا»",
};
const socialLabels = { facebook: "فيسبوك", instagram: "إنستجرام", tiktok: "تيك توك", snapchat: "سناب شات" } as const;
type Draft = Omit<SiteSettings, "cities"> & { cities: number | null };

export function SettingsEditor({ site }: { site: SiteSettings }) {
  return (
    <Editor<Draft> initial={site} localized={false} onSave={saveSite}>
      {(value, update) => (
        <>
          <Panel title="بيانات التواصل" lead="تتغير في كل صفحات الموقع وأزرار واتساب.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="رقم واتساب" hint="بكود الدولة ومن غير صفر أو علامة +">
                <input dir="ltr" inputMode="tel" value={value.whatsapp} onChange={(event) => update({ whatsapp: event.target.value.replace(/\D/g, "") })} className={`${inputClass} h-11 text-end`} />
              </Field>
              <Field label="رقم الاتصال" hint="كما يظهر للعميل">
                <input dir="ltr" inputMode="tel" value={value.phone} onChange={(event) => update({ phone: event.target.value })} className={`${inputClass} h-11 text-end`} />
              </Field>
              {(Object.keys(socialLabels) as (keyof typeof socialLabels)[]).map((key) => (
                <Field key={key} label={`رابط ${socialLabels[key]}`}>
                  <input
                    dir="ltr"
                    type="url"
                    placeholder="https://"
                    value={value.social[key]}
                    onChange={(event) => update({ social: { ...value.social, [key]: event.target.value.trim() } })}
                    className={`${inputClass} h-11`}
                  />
                </Field>
              ))}
              <NumberField label="عدد المدن والمحافظات" hint="يظهر في صفحة «من نحن»." value={value.cities} onChange={(cities) => update({ cities })} />
            </div>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              الرابط الفارغ لا تظهر أيقونته. العنوان ومواعيد العمل من «نصوص الموقع»، قسم «اتصل بنا».
            </p>
          </Panel>
          <Panel title="صور الموقع" lead="صور الخدمات والسيارات والمدن تتغير من صفحاتها.">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SITE_PHOTOS.map((name) => (
                <ImageField
                  key={name}
                  label={photoLabels[name]}
                  preview={photoUrl(name, value.photos)}
                  onChange={(url) => update({ photos: { ...value.photos, [name]: url } })}
                  onReset={
                    value.photos[name]
                      ? () => {
                          const photos = { ...value.photos };
                          delete photos[name];
                          update({ photos });
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          </Panel>
        </>
      )}
    </Editor>
  );
}
