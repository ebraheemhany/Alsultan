export function SectionHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  /** زرار أو تابات في الطرف التاني */
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
      <div className="max-w-2xl">
        <h2 className="text-4xl leading-tight md:text-6xl md:leading-[1.12] rtl:leading-[1.35] rtl:md:leading-[1.3]">
          {title}
        </h2>
        {lead && <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground md:text-lg">{lead}</p>}
      </div>
      {children}
    </div>
  );
}
