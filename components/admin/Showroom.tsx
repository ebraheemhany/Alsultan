/** ركن عرض العربية زي كارت الأسطول في الموقع: الشمس والطريق */
export function Showroom({ image, category, name, dimmed = false }: { image: string; category: string; name: string; dimmed?: boolean }) {
  return (
    <span className={`relative block aspect-[5/4] overflow-hidden rounded-2xl bg-secondary transition ${dimmed ? "opacity-60 grayscale" : ""}`}>
      <span aria-hidden="true" className="absolute bottom-[14%] left-1/2 aspect-square w-1/2 -translate-x-1/2 rounded-full bg-linear-to-b from-[#f0cf8c] to-gold transition-transform duration-500 ease-out group-hover:-translate-y-2 dark:from-[#b98f45] dark:to-[#7d5a22]" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[19%] bg-night dark:bg-[#05141a]">
        <span className="road mt-3.5 block opacity-70" />
      </span>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          loading="lazy"
          className="absolute inset-x-[5%] bottom-[6%] h-[66%] w-[90%] object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}
      <span className="absolute inset-x-0 top-0 px-3 pt-4 text-center">
        <span className="block truncate text-xs font-medium">{category || " "}</span>
        <span className="block truncate font-heading text-xl leading-snug font-semibold text-brand dark:text-white">{name || "اسم السيارة"}</span>
      </span>
    </span>
  );
}
