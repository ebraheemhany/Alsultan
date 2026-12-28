/** أول جزئين من عنوان الخريطة كفاية في القوايم */
export const shortPlace = (address: string | undefined) => address?.match(/^[^,،]*(?:[,،][^,،]*)?/)?.[0] ?? "";
