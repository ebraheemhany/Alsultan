/** أول جزئين من عنوان الخريطة كفاية في القوايم */
export const shortPlace = (address: string | undefined) => address?.split(/[,،]/).slice(0, 2).join("،") ?? "";
