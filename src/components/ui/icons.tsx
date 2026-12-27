const paths = {
  check: "M5 12.5 10 17.5 19 7.5",
  chevronDown: "m7 10 5 5 5-5",
  chevronLeft: "m14 7-5 5 5 5",
  chevronRight: "m10 7 5 5-5 5",
  minus: "M6 12h12",
  plus: "M6 12h12M12 6v12",
  copy: "M9 9h10v10H9zM5 15V5h10",
  alert: "M12 7v6M12 16.5v.5",
  chat: "M4 5.5h16v11h-9l-4.5 3.5v-3.5H4z",
  close: "M6 6l12 12M18 6 6 18",
} as const;

export type IconName = keyof typeof paths;

/** Traço fino, sempre decorativo: o texto ao lado diz o que o ícone diz. */
export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`size-5 shrink-0 fill-none stroke-current stroke-[1.75] ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
