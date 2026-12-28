"use client";

import { useRouter } from "next/navigation";
import { saveItem } from "@/app/admin/actions";
import { faqIcons, featureIcons, serviceIcons } from "@/components/serviceIcons";
import type { FaqItem, Feature, Service } from "@/content/services";
import { photoUrl } from "@/lib/admin/images";
import { tripTypeLabels } from "@/lib/admin/labels";
import { TRIP_TYPES } from "@/lib/booking/types";
import { Choices, Editor, emptyText, ImageField, Repeater, TextField, Toggle } from "./editor";
import { SlugField } from "./SlugField";
import { Panel } from "./ui";

const iconOptions = <K extends string>(icons: Record<K, React.ElementType>, names: Record<K, string>) =>
  (Object.keys(icons) as K[]).map((value) => ({ value, label: names[value], icon: icons[value] }));

const serviceIconOptions = iconOptions(serviceIcons, {
  plane: "طائرة", heart: "قلب", briefcase: "حقيبة عمل", route: "طريق", car: "سيارة", bus: "باص", hotel: "فندق", landmark: "معلم سياحي", star: "نجمة",
});
const featureIconOptions = iconOptions(featureIcons, {
  flight: "هبوط طائرة", welcome: "استقبال", language: "لغات", luggage: "شنط", drink: "مشروب", delay: "وقت", car: "سيارة", flowers: "ورد",
  driver: "سائق", camera: "كاميرا", guests: "ضيوف", gift: "هدية", privacy: "خصوصية", wifi: "واي فاي", schedule: "موعد", invoice: "فاتورة",
  door: "باب", map: "خريطة", rest: "استراحة", city: "مدينة",
});
const faqIconOptions = iconOptions(faqIcons, {
  delay: "هبوط طائرة", meet: "مكان", airports: "إقلاع", cancel: "إلغاء", decor: "ورد", guests: "ضيوف", price: "سعر", invoice: "فاتورة",
  fleet: "سيارة", time: "موعد", city: "مدينة", return: "ذهاب وعودة", stop: "استراحة",
});

const newService = (): Service => ({
  slug: "",
  inNav: false,
  featured: false,
  imagePosition: "50% 50%",
  shortName: emptyText(),
  tagline: emptyText(),
  featuresTitle: { ...emptyText(), ar: "ما تشمله الخدمة", en: "What is included" },
  tripType: "city",
  icon: "car",
  image: "",
  heroImage: "",
  name: emptyText(),
  metaDescription: emptyText(),
  title: emptyText(),
  lead: emptyText(),
  features: [],
  faq: [],
  vehicles: [],
});

export function ServiceEditor({
  service,
  published = true,
  vehicles,
  photos,
  original,
}: {
  service?: Service;
  published?: boolean;
  vehicles: { slug: string; name: string }[];
  photos: Partial<Record<string, string>>;
  /** صور الخدمة الأصلية، للخدمات اللي جت مع الموقع */
  original?: Pick<Service, "image" | "heroImage" | "imagePosition">;
}) {
  const router = useRouter();
  const isNew = !service;
  return (
    <Editor
      initial={{ ...(service ?? newService()), published }}
      isNew={isNew}
      onSave={({ published, ...data }) => saveItem("services", service?.slug ?? null, data, published)}
      onSaved={() => isNew && router.push("/admin/services")}
    >
      {(value, update) => (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-5">
            <Panel title="الأسماء">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="اسم الخدمة" value={value.name} onChange={(name) => update({ name })} />
                <TextField label="اسم قصير" hint="يظهر في القائمة العلوية وفي فلتر السيارات." value={value.shortName} onChange={(shortName) => update({ shortName })} />
                <TextField label="سطر تعريفي" hint="يظهر على كارت الخدمة في الصفحة الرئيسية." value={value.tagline} onChange={(tagline) => update({ tagline })} className="sm:col-span-2" />
                <div className="sm:col-span-2">
                  <SlugField path="/" value={value.slug} isNew={isNew} onChange={(slug) => update({ slug })} />
                </div>
              </div>
            </Panel>
            <Panel title="رأس الصفحة">
              <div className="space-y-5">
                <TextField label="العنوان الرئيسي" value={value.title} onChange={(title) => update({ title })} />
                <TextField label="المقدمة" rows={2} value={value.lead} onChange={(lead) => update({ lead })} />
                <TextField label="وصف نتيجة البحث في جوجل" rows={2} hint="الأفضل ألا يزيد على 160 حرفًا." value={value.metaDescription} onChange={(metaDescription) => update({ metaDescription })} />
              </div>
            </Panel>
            <Panel title="المميزات" lead="تضيء واحدة بعد الأخرى في مشهد الرحلة. 4 أو 6 مميزات هي الأنسب للشكل.">
              <div className="space-y-5">
                <TextField label="عنوان القسم" value={value.featuresTitle} onChange={(featuresTitle) => update({ featuresTitle })} />
                <Repeater<Feature>
                  items={value.features}
                  onChange={(features) => update({ features })}
                  create={() => ({ ...emptyText(), icon: "car" })}
                  max={6}
                  addLabel="إضافة ميزة"
                  itemLabel="ميزة"
                >
                  {(feature, change) => (
                    <>
                      <TextField label="النص" value={feature} onChange={change} />
                      <Choices label="الأيقونة" value={feature.icon} options={featureIconOptions} onChange={(icon) => change({ icon })} />
                    </>
                  )}
                </Repeater>
              </div>
            </Panel>
            <Panel title="الأسئلة الشائعة" lead="أول سؤالين يظهران أيضًا في الصفحة الرئيسية.">
              <Repeater<FaqItem>
                items={value.faq}
                onChange={(faq) => update({ faq })}
                create={() => ({ q: emptyText(), a: emptyText(), label: emptyText(), icon: "meet" })}
                max={8}
                addLabel="إضافة سؤال"
                itemLabel="سؤال"
              >
                {(item, change) => (
                  <>
                    <TextField label="السؤال" value={item.q} onChange={(q) => change({ q })} />
                    <TextField label="الإجابة" rows={3} value={item.a} onChange={(a) => change({ a })} />
                    <TextField label="اسم قصير على الطريق" hint="كلمة أو كلمتان، مثل: إلغاء الحجز" value={item.label} onChange={(label) => change({ label })} />
                    <Choices label="الأيقونة" value={item.icon} options={faqIconOptions} onChange={(icon) => change({ icon })} />
                  </>
                )}
              </Repeater>
            </Panel>
          </div>
          <div className="space-y-5">
            <Panel className="space-y-5">
              <Toggle label="ظاهرة في الموقع" checked={value.published} onChange={(published) => update({ published })} />
              <Toggle label="في القائمة العلوية" hint="القائمة تتسع لـ 3 خدمات تقريبًا." checked={value.inNav} onChange={(inNav) => update({ inNav })} />
              <Toggle label="الكارت الكبير" hint="تظهر أولًا وبحجم أكبر في الصفحة الرئيسية." checked={value.featured} onChange={(featured) => update({ featured })} />
            </Panel>
            <Panel title="الصور" className="space-y-6">
              <ImageField
                label="صورة الكارت"
                preview={photoUrl(value.image, photos)}
                onChange={(image) => update({ image, imagePosition: "50% 50%" })}
                onReset={original && value.image !== original.image ? () => update({ image: original.image, imagePosition: original.imagePosition }) : undefined}
              />
              <ImageField
                label="صورة رأس الصفحة"
                hint="بالعرض، ويفضل ألا يقل عرضها عن 1600 بكسل."
                preview={photoUrl(value.heroImage, photos)}
                onChange={(heroImage) => update({ heroImage })}
                onReset={original && value.heroImage !== original.heroImage ? () => update({ heroImage: original.heroImage }) : undefined}
              />
            </Panel>
            <Panel title="الحجز" className="space-y-6">
              <Choices label="الأيقونة" value={value.icon} options={serviceIconOptions} onChange={(icon) => update({ icon })} />
              <Choices
                label="نوع الرحلة في نموذج الحجز"
                value={value.tripType}
                options={TRIP_TYPES.map((type) => ({ value: type, label: tripTypeLabels[type] }))}
                onChange={(tripType) => update({ tripType })}
              />
            </Panel>
            <Panel title="السيارات المناسبة" lead="الأولى هي التي تظهر في مشهد الرحلة. الرقم هو ترتيب الظهور.">
              <div className="flex flex-wrap gap-2">
                {vehicles.map(({ slug, name }) => {
                  const index = value.vehicles.indexOf(slug);
                  const active = index >= 0;
                  return (
                    <button
                      key={slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update({ vehicles: active ? value.vehicles.filter((item) => item !== slug) : [...value.vehicles, slug] })}
                      className={`flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
                        active ? "border-primary bg-primary/15 font-semibold text-brand" : "border-border hover:bg-muted"
                      }`}
                    >
                      {active && <span className="tabular-nums">{index + 1}</span>}
                      {name}
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        </div>
      )}
    </Editor>
  );
}
