import { rows } from "@/lib/db";

/** الصور المرفوعة من الداشبورد. الاسم بيتغير مع المحتوى، فالكاش دايم */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const [image] = await rows("SELECT data FROM media WHERE id = ?", [(await params).id]);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.data as ArrayBuffer), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
