import { NextResponse } from "next/server";
import { ImageError, saveImage } from "@/lib/admin/image";
import { currentAdmin } from "@/lib/auth/session";

const MAX_BYTES = 12 * 1024 * 1024;

export async function POST(request: Request) {
  const failed = (error: string, status: number) => NextResponse.json({ error }, { status });
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return failed("طلب غير مسموح.", 403);
  if (!(await currentAdmin())) return failed("انتهت الجلسة. سجّل الدخول من جديد.", 401);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return failed("حجم الصورة أكبر من 12 ميجا.", 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size > MAX_BYTES) return failed("اختر صورة أصغر من 12 ميجا.", 400);
  try {
    const kind = form?.get("kind") === "cutout" ? "cutout" : "photo";
    return NextResponse.json({ url: await saveImage(Buffer.from(await file.arrayBuffer()), kind) });
  } catch (error) {
    if (error instanceof ImageError) return failed(error.message, 400);
    console.error("Upload failed:", error);
    return failed("تعذر حفظ الصورة. حاول مرة أخرى.", 500);
  }
}
