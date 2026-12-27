import { Icon, type IconName } from "./icons";

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 animate-girar rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  );
}

/** Botão de envio com o mesmo sinal de espera em todos os formulários. */
export function SubmitButton({
  pending,
  waiting,
  icon,
  className = "",
  children,
}: {
  pending: boolean;
  waiting: string;
  icon?: IconName;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button type="submit" disabled={pending} className={`botao ${className}`}>
      {pending ? <><Spinner /> {waiting}</> : <>{children}{icon && <Icon name={icon} className="size-4" />}</>}
    </button>
  );
}
