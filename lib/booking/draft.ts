import { useSyncExternalStore } from "react";
import type { BookingRequest } from "./types";

type Draft = Partial<BookingRequest>;
const KEY = "alsultan-trip";
let draft: Draft | null = null;

/**
 * بينقل اللي العميل كتبه بين صفحات الحجز من غير ما العنوان يظهر في الرابط،
 * وبيفضل موجود لو عمل تحديث للصفحة لحد ما يقفل التاب.
 */
export function saveDraft(value: Draft | null) {
  draft = value;
  try {
    if (value) sessionStorage.setItem(KEY, JSON.stringify(value));
    else sessionStorage.removeItem(KEY);
  } catch {
    // التخزين مقفول في المتصفح: النسخة اللي في الذاكرة كفاية
  }
}

export function readDraft(): Draft | null {
  if (!draft) {
    try {
      draft = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Draft | null;
    } catch {
      return null;
    }
  }
  return draft;
}

const subscribe = () => () => {};
/**
 * false في HTML السيرفر وأول رسمة بس. اللي بيقرأ المسودة بيتفتح من جديد (key)
 * لما تبقى true، لأن السيرفر مايعرفش المسودة.
 */
export const useDraftReady = () => useSyncExternalStore(subscribe, () => true, () => false);
