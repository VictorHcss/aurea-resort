"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState<"ok" | "falhou">();
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2200);
    return () => clearTimeout(timer);
  }, [result]);
  return (
    <button
      type="button"
      className="botao botao-claro"
      onClick={() => navigator.clipboard.writeText(text).then(() => setResult("ok"), () => setResult("falhou"))}
    >
      <Icon key={result} name={result === "ok" ? "check" : "copy"} className="size-4 animate-surgir" />
      <span aria-live="polite">{result === "ok" ? "Copiado" : result ? "Não deu para copiar" : label}</span>
    </button>
  );
}
