/** ختم مؤقت لحد ما اللوجو النهائي يوصل */
export const SEAL = "/image/brand/seal.webp";

/** الخط الدهبي تحت الهيدر، ونازل في نصه الدرع اللي الختم بيقعد فيه */
export function Shield({ className = "", shieldClass = "" }: { className?: string; shieldClass?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-full -mt-px flex ${className}`}>
      <span className="h-0.5 flex-1 bg-gold" />
      <svg viewBox="0 0 360 56" className={`h-14 w-90 shrink-0 overflow-visible ${shieldClass}`}>
        <path
          d="M0 1H62C118 1 136 28 180 53C224 28 242 1 298 1H360"
          className="fill-night stroke-gold"
          strokeWidth="2"
        />
      </svg>
      <span className="h-0.5 flex-1 bg-gold" />
    </div>
  );
}
