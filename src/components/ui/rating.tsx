import type { Rated } from "@/content/menu";
import { formatRating } from "@/lib/menu";

const star = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";

function Stars({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 24" className={`h-3.5 w-17.5 max-w-none fill-current ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={star} transform={`translate(${i * 24})`} />)}
    </svg>
  );
}

/** Cinco estrelas preenchidas na medida exata da nota. */
export function Rating({ rating, reviews }: Rated) {
  return (
    <p className="flex items-center gap-2 text-[0.8125rem]">
      <span aria-hidden="true" className="relative">
        <Stars className="text-linha in-[.escuro]:text-white/20" />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${rating * 20}%` }}>
          <Stars className="text-ouro in-[.escuro]:text-ouro-claro" />
        </span>
      </span>
      <span aria-hidden="true">
        <strong className="font-semibold">{formatRating(rating)}</strong>{" "}
        <span className="text-suave in-[.escuro]:text-white/75">({reviews})</span>
      </span>
      <span className="sr-only">Nota {formatRating(rating)} de 5, em {reviews} avaliações</span>
    </p>
  );
}
