import localFont from "next/font/local";

/*
 * ملفات الخطوط جوه المشروع (رخصة SIL OFL) عشان التشغيل والنشر مايعتمدوش على جوجل.
 * adjustFontFallback مقفول لأن Arial فيه حروف عربي وكان هياخد مكان الخط العربي.
 */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  adjustFontFallback: false,
});
const plexArabic = localFont({
  src: [
    { path: "./fonts/plex-arabic-400.woff2", weight: "400" },
    { path: "./fonts/plex-arabic-500.woff2", weight: "500" },
    { path: "./fonts/plex-arabic-600.woff2", weight: "600" },
    { path: "./fonts/plex-arabic-700.woff2", weight: "700" },
  ],
  variable: "--font-plex-arabic",
  adjustFontFallback: false,
  preload: false,
});
/** خط العناوين */
const messiriArabic = localFont({
  src: "./fonts/el-messiri-arabic.woff2",
  weight: "400 700",
  variable: "--font-messiri-arabic",
  adjustFontFallback: false,
});
const messiriLatin = localFont({
  src: "./fonts/el-messiri-latin.woff2",
  weight: "400 700",
  variable: "--font-messiri-latin",
  adjustFontFallback: false,
});
/** حروف الروسي والأوكراني والبولندي. بتتحمل بس في الصفحات اللي فيها الحروف دي */
const interCyrillic = localFont({
  src: "./fonts/inter-cyrillic.woff2",
  weight: "100 900",
  variable: "--font-inter-cyrillic",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
  adjustFontFallback: false,
  preload: false,
});
const interLatinExt = localFont({
  src: "./fonts/inter-latin-ext.woff2",
  weight: "100 900",
  variable: "--font-inter-latin-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" }],
  adjustFontFallback: false,
  preload: false,
});
const messiriCyrillic = localFont({
  src: "./fonts/el-messiri-cyrillic.woff2",
  weight: "400 700",
  variable: "--font-messiri-cyrillic",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
  adjustFontFallback: false,
  preload: false,
});
/** حروف El Messiri ناقصها ż وń وę، فعناوين البولندي كلها بخط Playfair */
const playfairLatinExt = localFont({
  src: "./fonts/playfair-600-latin-ext.woff2",
  weight: "600",
  variable: "--font-playfair-latin-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" }],
  adjustFontFallback: false,
  preload: false,
});
/** خط الاسم الإنجليزي في الهيدر */
const playfair = localFont({
  src: "./fonts/playfair-600-latin.woff2",
  weight: "600",
  variable: "--font-playfair",
  adjustFontFallback: false,
  preload: false,
});

export const fontVariables = [
  inter,
  interCyrillic,
  interLatinExt,
  plexArabic,
  messiriArabic,
  messiriLatin,
  messiriCyrillic,
  playfairLatinExt,
  playfair,
]
  .map(({ variable }) => variable)
  .join(" ");
