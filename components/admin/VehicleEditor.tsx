"use client";

import { useRouter } from "next/navigation";
import { saveItem } from "@/app/admin/actions";
import { cutoutUrl } from "@/lib/admin/images";
import { groupLabels } from "@/lib/admin/labels";
import type { Vehicle, VehicleGroup } from "@/lib/data/fleet";
import { Choices, Editor, emptyText, ImageField, NumberField, TextField, Toggle } from "./editor";
import { Showroom } from "./Showroom";
import { SlugField } from "./SlugField";
import { Panel } from "./ui";

const newVehicle = (): Vehicle => ({
  slug: "",
  name: emptyText(),
  category: emptyText(),
  description: emptyText(),
  group: "luxury",
  seats: null,
  luggage: null,
  year: null,
  priceFrom: null,
  images: [],
  cutout: "",
  facesRight: false,
});

export function VehicleEditor({
  vehicle,
  published = true,
  hasOriginal = false,
}: {
  vehicle?: Vehicle;
  published?: boolean;
  hasOriginal?: boolean;
}) {
  const router = useRouter();
  const isNew = !vehicle;
  return (
    <Editor
      initial={{ ...(vehicle ?? newVehicle()), published }}
      isNew={isNew}
      onSave={({ published, ...data }) => saveItem("vehicles", vehicle?.slug ?? null, data, published)}
      onSaved={() => isNew && router.push("/admin/vehicles")}
    >
      {(value, update) => (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-5">
            <Panel title="البيانات">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="اسم السيارة" value={value.name} onChange={(name) => update({ name })} />
                <TextField label="وصف قصير" hint="يظهر فوق الاسم، مثل: رجال الأعمال" value={value.category} onChange={(category) => update({ category })} />
                <TextField label="نبذة" rows={3} value={value.description} onChange={(description) => update({ description })} className="sm:col-span-2" />
                <div className="sm:col-span-2">
                  <Choices
                    label="الفئة"
                    value={value.group}
                    options={(["luxury", "suv", "group"] as VehicleGroup[]).map((group) => ({ value: group, label: groupLabels[group] }))}
                    onChange={(group) => update({ group })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <SlugField path="/fleet/" value={value.slug} isNew={isNew} onChange={(slug) => update({ slug })} />
                </div>
              </div>
            </Panel>
            <Panel title="السعر والمواصفات" lead="أي خانة فارغة لا تظهر في الموقع.">
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <NumberField label="يبدأ من (جنيه)" value={value.priceFrom} onChange={(priceFrom) => update({ priceFrom })} />
                <NumberField label="الركاب" value={value.seats} onChange={(seats) => update({ seats })} />
                <NumberField label="الشنط" value={value.luggage} onChange={(luggage) => update({ luggage })} />
                <NumberField label="سنة الموديل" value={value.year} onChange={(year) => update({ year })} />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                من غير سعر يظهر «حسب تفاصيل الرحلة». فلتر الميزانية يظهر في الموقع بعد إضافة سعر لسيارتين على الأقل.
              </p>
            </Panel>
          </div>
          <div className="space-y-5">
            <Panel title="شكلها في الموقع">
              <Showroom image={cutoutUrl(value, hasOriginal)} category={value.category.ar} name={value.name.ar} dimmed={!value.published} />
              <p className="my-4 text-sm text-muted-foreground">
                {value.priceFrom ? (
                  <>
                    يبدأ من <span className="font-bold text-foreground">{value.priceFrom.toLocaleString("en-US")} جنيه</span>
                  </>
                ) : (
                  "السعر حسب تفاصيل الرحلة"
                )}
              </p>
              <Toggle label="ظاهرة في الموقع" checked={value.published} onChange={(published) => update({ published })} />
            </Panel>
            <Panel title="الصور" className="space-y-6">
              <ImageField
                label="صورة من غير خلفية"
                kind="cutout"
                hint="PNG أو WebP بخلفية شفافة. تظهر في الكروت ونموذج الحجز، ونضبط مقاسها وظلها تلقائيًا."
                preview={cutoutUrl(value, hasOriginal)}
                onChange={(cutout) => update({ cutout })}
                onReset={value.cutout ? () => update({ cutout: "" }) : undefined}
                resetLabel={hasOriginal ? "الصورة الأصلية" : "إزالة"}
              />
              <Choices
                label="مقدمة السيارة في الصورة ناحية"
                value={value.facesRight ? "right" : "left"}
                options={[
                  { value: "right", label: "اليمين" },
                  { value: "left", label: "اليسار" },
                ]}
                onChange={(side) => update({ facesRight: side === "right" })}
              />
              <ImageField
                label="صورة صفحة السيارة"
                hint="صورة عادية بخلفيتها، بالعرض."
                preview={value.images[0] ?? (hasOriginal ? `/image/cars/${value.slug}.webp` : value.cutout)}
                onChange={(url) => update({ images: [url] })}
                onReset={value.images.length > 0 ? () => update({ images: [] }) : undefined}
                resetLabel={hasOriginal ? "الصورة الأصلية" : "إزالة"}
              />
            </Panel>
          </div>
        </div>
      )}
    </Editor>
  );
}
