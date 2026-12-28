import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { run } from "@/lib/db";

export class ImageError extends Error {}
export type ImageKind = "photo" | "cutout";

const WIDTH = 1280;
const HEIGHT = 751;
/** المسافة تحت العجل، زي صور العربيات الأصلية */
const FLOOR = 58;

/** الصورة العادية بتتصغر بس، والمفرّغة بتتقص وتتحط على نفس مقاس صور الأسطول مع ضل تحتها */
async function prepare(input: Buffer, kind: ImageKind): Promise<Buffer> {
  const options = { limitInputPixels: 60_000_000 };
  const { format } = await sharp(input, options).metadata();
  if (!["jpeg", "png", "webp", "heif"].includes(format ?? "")) throw new ImageError("نوع الملف غير مدعوم. استخدم JPG أو PNG أو WebP.");
  if (kind === "photo") {
    return sharp(input, options)
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  }
  if ((await sharp(input, options).stats()).isOpaque) {
    throw new ImageError("هذه الصورة لها خلفية. ارفع صورة PNG أو WebP بخلفية شفافة.");
  }
  const { data, info } = await sharp(input, options)
    .rotate()
    .ensureAlpha()
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 })
    .resize({ width: WIDTH - 40, height: HEIGHT - FLOOR - 20, fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });
  const shadow = Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}"><defs><filter id="b" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs>
     <ellipse cx="${WIDTH / 2}" cy="${HEIGHT - FLOOR}" rx="${info.width * 0.44}" ry="13" fill="#000" fill-opacity=".55" filter="url(#b)"/></svg>`,
  );
  return sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: shadow },
      { input: data, left: Math.round((WIDTH - info.width) / 2), top: HEIGHT - FLOOR - info.height },
    ])
    .webp({ quality: 86 })
    .toBuffer();
}

/** بترجع رابط الصورة. الاسم بصمة المحتوى، فنفس الصورة مابتتخزنش مرتين */
export async function saveImage(input: Buffer, kind: ImageKind): Promise<string> {
  const image = await prepare(input, kind).catch((error: unknown) => {
    if (error instanceof ImageError) throw error;
    throw new ImageError("تعذرت قراءة الصورة. جرّب صورة أخرى.");
  });
  const id = `${createHash("sha256").update(image).digest("hex").slice(0, 32)}.webp`;
  await run("INSERT INTO media (id, created_at, data) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING", [
    id,
    new Date().toISOString(),
    image,
  ]);
  return `/media/${id}`;
}
