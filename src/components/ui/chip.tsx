import { Icon } from "./icons";

/** Filtro de ligar e desligar. */
export function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-linha bg-white px-4 text-sm font-medium transition duration-200 hover:border-mata active:scale-[0.97] aria-pressed:border-mata aria-pressed:bg-mata aria-pressed:text-white in-[.escuro]:border-white/30 in-[.escuro]:bg-transparent in-[.escuro]:hover:border-ouro-claro in-[.escuro]:aria-pressed:border-ouro-claro in-[.escuro]:aria-pressed:bg-ouro-claro in-[.escuro]:aria-pressed:text-noite"
    >
      {pressed && <Icon name="check" className="size-4 animate-surgir [animation-duration:240ms]" />}
      {children}
    </button>
  );
}
