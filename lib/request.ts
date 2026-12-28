/** عنوان الزائر من البروكسي اللي قدام الموقع */
export const clientAddress = (headers: Headers) =>
  headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
