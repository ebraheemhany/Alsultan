import { FcGoogle } from "react-icons/fc";

export function GoogleButton({ label }: { label: string }) {
  return (
    <form action="/admin/google">
      <p className="my-3 flex items-center gap-3 text-sm text-white/75 before:h-px before:flex-1 before:bg-white/20 after:h-px after:flex-1 after:bg-white/20">
        أو
      </p>
      <button className="flex min-h-13 w-full items-center justify-center gap-3 rounded-[1.25rem] bg-white px-6 font-semibold text-night transition-colors hover:bg-[#e6efef]">
        <FcGoogle aria-hidden="true" className="h-5.5 w-5.5 shrink-0" />
        {label}
      </button>
    </form>
  );
}
