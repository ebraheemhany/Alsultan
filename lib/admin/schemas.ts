import { z } from "zod";
import { faqIcons, featureIcons, serviceIcons } from "@/components/serviceIcons";
import type { Destination } from "@/content/destinations";
import type { LegalDocument } from "@/content/legal";
import type { FaqItem, Feature, Service } from "@/content/services";
import { routing } from "@/i18n/routing";
import { TRIP_TYPES } from "@/lib/booking/types";
import type { Localized, Vehicle } from "@/lib/data/fleet";
import type { SiteSettings } from "@/lib/site";

/** قواعد البيانات اللي جاية من الداشبورد. رسالة الخطأ بتظهر للأدمن زي ما هي */

/** العربي مطلوب، والترجمة الفاضية بتاخد النص الإنجليزي أو العربي في الموقع */
const localized = (label: string, max = 300) =>
  z.object(
    Object.fromEntries(
      routing.locales.map((locale) => {
        const text = z.string().trim().max(max, `${label}: النص أطول من ${max} حرف`);
        return [locale, locale === "ar" ? text.min(1, `${label}: النص العربي مطلوب`) : text];
      }),
    ),
  ) as unknown as z.ZodType<Localized>;

const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as [K, ...K[]];
const uploaded = /^\/media\/[a-f0-9]{32}\.webp$/;
/** صورة مرفوعة أو اسم صورة من صور الموقع الأصلية */
const image = (label: string) =>
  z.string().refine((value) => uploaded.test(value) || /^[a-z0-9-]+$/.test(value), `${label}: اختر صورة`);
const upload = z.string().regex(uploaded, "رابط الصورة غير صحيح");

const reserved = [
  ...routing.locales,
  "admin", "api", "media", "image", "fleet", "booking", "about-us", "contact-us", "privacy-policy", "terms-conditions", "credits", "account",
];
export const slugSchema = z
  .string()
  .trim()
  .min(2, "الرابط: اكتب حرفين على الأقل")
  .max(60, "الرابط أطول من 60 حرف")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطة (-) فقط")
  .refine((slug) => !reserved.includes(slug), "الرابط: هذا الاسم مستخدم لصفحة أخرى في الموقع");

const amount = (label: string, max: number) =>
  z.number(`${label}: اكتب رقمًا`).int(`${label}: اكتب رقمًا صحيحًا`).min(0, `${label}: الرقم غير صحيح`).max(max, `${label}: الرقم أكبر من المسموح`).nullable();

export const vehicleSchema: z.ZodType<Vehicle> = z.object({
  slug: slugSchema,
  name: localized("الاسم", 80),
  category: localized("الوصف القصير", 80),
  description: localized("النبذة", 800),
  group: z.enum(["luxury", "suv", "group"]),
  seats: amount("عدد الركاب", 100),
  luggage: amount("عدد الشنط", 100),
  year: amount("سنة الموديل", 2100),
  priceFrom: amount("السعر", 1_000_000),
  images: z.array(upload).max(1),
  cutout: z.union([upload, z.literal("")]),
  facesRight: z.boolean(),
});

const feature = z.intersection(
  localized("الميزة", 120),
  z.object({ icon: z.enum(keysOf(featureIcons)) }),
) as z.ZodType<Feature>;
const faqItem: z.ZodType<FaqItem> = z.object({
  q: localized("السؤال", 200),
  a: localized("الإجابة", 1200),
  label: localized("الاسم القصير للسؤال", 40),
  icon: z.enum(keysOf(faqIcons)),
});

export const serviceSchema: z.ZodType<Service> = z.object({
  slug: slugSchema,
  inNav: z.boolean(),
  featured: z.boolean(),
  imagePosition: z.string().regex(/^\d{1,3}% \d{1,3}%$/),
  shortName: localized("الاسم القصير", 40),
  tagline: localized("السطر التعريفي", 120),
  featuresTitle: localized("عنوان المميزات", 80),
  tripType: z.enum(TRIP_TYPES),
  icon: z.enum(keysOf(serviceIcons)),
  image: image("صورة الكارت"),
  heroImage: image("صورة رأس الصفحة"),
  name: localized("اسم الخدمة", 80),
  metaDescription: localized("وصف جوجل", 400),
  title: localized("العنوان الرئيسي", 120),
  lead: localized("المقدمة", 400),
  features: z.array(feature).max(6, "المميزات: 6 بحد أقصى"),
  faq: z.array(faqItem).max(8, "الأسئلة: 8 بحد أقصى"),
  vehicles: z.array(z.string().max(60)).max(20),
});

export const destinationSchema: z.ZodType<Destination> = z.object({
  slug: slugSchema,
  name: localized("اسم المدينة", 60),
  tagline: localized("السطر التعريفي", 120),
  image: image("الصورة"),
  lat: z.number("خط العرض: اكتب رقمًا").min(21, "خط العرض: المكان خارج مصر").max(32.5, "خط العرض: المكان خارج مصر"),
  lng: z.number("خط الطول: اكتب رقمًا").min(24, "خط الطول: المكان خارج مصر").max(37.5, "خط الطول: المكان خارج مصر"),
});

export const legalSchema: z.ZodType<LegalDocument> = z.object({
  title: localized("العنوان", 120),
  metaDescription: localized("وصف جوجل", 400),
  intro: localized("المقدمة", 1500),
  sections: z
    .array(z.object({ title: localized("عنوان البند", 160), text: localized("نص البند", 5000) }))
    .min(1, "أضف بندًا واحدًا على الأقل")
    .max(40),
});

const link = (label: string) =>
  z.union([z.literal(""), z.url({ protocol: /^https$/, error: `${label}: الرابط لازم يبدأ بـ https://` }).max(300)]);

export const siteSchema: z.ZodType<SiteSettings> = z.object({
  whatsapp: z.string().regex(/^[1-9]\d{9,14}$/, "رقم واتساب: اكتبه بكود الدولة ومن غير صفر أو +، مثل 201220236892"),
  phone: z.string().trim().regex(/^\+?[\d ]{8,20}$/, "رقم الهاتف غير صحيح"),
  social: z.object({
    facebook: link("فيسبوك"),
    instagram: link("إنستجرام"),
    tiktok: link("تيك توك"),
    snapchat: link("سناب شات"),
  }),
  cities: z.number("عدد المدن: اكتب رقمًا").int().min(1).max(500),
  photos: z.partialRecord(z.enum(["giza", "felucca", "philae", "nile", "limousine", "cairo"]), upload),
});

export const offerSchema = z.object({
  title: z.string().trim().min(3, "اكتب عنوان العرض").max(100, "العنوان أطول من 100 حرف"),
  titleEn: z.string().trim().max(100, "العنوان بالإنجليزية أطول من 100 حرف"),
  text: z.string().trim().max(600, "التفاصيل أطول من 600 حرف"),
  textEn: z.string().trim().max(600, "التفاصيل بالإنجليزية أطول من 600 حرف"),
  expiresOn: z.union([z.literal(""), z.iso.date()], "آخر يوم للعرض: التاريخ غير صحيح"),
});
