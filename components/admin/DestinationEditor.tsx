"use client";

import { useRouter } from "next/navigation";
import { saveItem } from "@/app/admin/actions";
import type { Destination } from "@/content/destinations";
import { destinationUrl } from "@/lib/admin/images";
import { Editor, emptyText, ImageField, NumberField, TextField, Toggle } from "./editor";
import { SlugField } from "./SlugField";
import { Panel } from "./ui";

type Draft = Omit<Destination, "lat" | "lng"> & { lat: number | null; lng: number | null; published: boolean };

export function DestinationEditor({
  destination,
  published = true,
  originalImage,
}: {
  destination?: Destination;
  published?: boolean;
  originalImage?: string;
}) {
  const router = useRouter();
  const isNew = !destination;
  const initial: Draft = {
    ...(destination ?? { slug: "", name: emptyText(), tagline: emptyText(), image: "", lat: null, lng: null }),
    published,
  };
  return (
    <Editor
      initial={initial}
      isNew={isNew}
      onSave={({ published, ...data }) => saveItem("destinations", destination?.slug ?? null, data, published)}
      onSaved={() => isNew && router.push("/admin/destinations")}
    >
      {(value, update) => (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <Panel title="البيانات">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="اسم المدينة" value={value.name} onChange={(name) => update({ name })} />
              <TextField label="سطر تعريفي" value={value.tagline} onChange={(tagline) => update({ tagline })} />
              <div className="sm:col-span-2">
                <SlugField path="/booking?to=" value={value.slug} isNew={isNew} onChange={(slug) => update({ slug })} />
              </div>
              <NumberField label="خط العرض" step="any" value={value.lat} onChange={(lat) => update({ lat })} placeholder="31.2001" />
              <NumberField label="خط الطول" step="any" value={value.lng} onChange={(lng) => update({ lng })} placeholder="29.9187" />
              <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                افتح خرائط جوجل، واضغط على مركز المدينة بالزر الأيمن: الرقم الأول هو خط العرض والثاني خط الطول. يُستخدمان لوضع المدينة على خريطة الحجز.
              </p>
            </div>
          </Panel>
          <div className="space-y-5">
            <Panel>
              <Toggle label="ظاهرة في الموقع" checked={value.published} onChange={(published) => update({ published })} />
            </Panel>
            <Panel title="الصورة">
              <ImageField
                label="صورة المدينة"
                hint="بالعرض، ويفضل ألا يقل عرضها عن 1200 بكسل."
                preview={destinationUrl(value.image)}
                onChange={(image) => update({ image })}
                onReset={originalImage && value.image !== originalImage ? () => update({ image: originalImage }) : undefined}
              />
            </Panel>
          </div>
        </div>
      )}
    </Editor>
  );
}
