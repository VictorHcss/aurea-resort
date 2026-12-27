import type { Glass as GlassShape } from "@/content/menu";

/** Contorno do copo e, por dentro, o espaço da bebida. */
const shapes: Record<GlassShape, { outline: string; liquid: string }> = {
  baixo: {
    outline: "M20 34h40l-3 46a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4z",
    liquid: "M22.6 46h34.8l-2.2 32a2 2 0 0 1-2 2H26.8a2 2 0 0 1-2-2z",
  },
  alto: {
    outline: "M25 12h30l-2 68a4 4 0 0 1-4 4H31a4 4 0 0 1-4-4z",
    liquid: "M27.6 26h24.8l-1.6 52a2 2 0 0 1-2 2H31.2a2 2 0 0 1-2-2z",
  },
  coupe: {
    outline: "M14 24h52c0 15-11 23-26 23S14 39 14 24zM40 47v35M27 84h26",
    liquid: "M18.5 29h43C59 39 51 44 40 44S21 39 18.5 29z",
  },
  vinho: {
    outline: "M23 10h34c5 22-1 40-17 40S18 32 23 10zM40 50v32M27 84h26",
    liquid: "M22 28h36c0 12-6 19-18 19S22 40 22 28z",
  },
};

export function Glass({ shape, tint }: { shape: GlassShape; tint: string }) {
  const { outline, liquid } = shapes[shape];
  return (
    <svg aria-hidden="true" viewBox="0 0 80 92" className="-ml-4 h-23 w-20 shrink-0">
      <path d={liquid} fill={tint} className="origin-bottom transition-transform duration-500 ease-suave [transform-box:fill-box] group-hover:scale-y-105" />
      <path d={outline} className="fill-none stroke-white/75 stroke-[1.5]" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
