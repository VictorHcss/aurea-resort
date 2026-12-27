"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Atualiza a tela da recepção de tempos em tempos, só com a aba à vista. */
export function LiveRefresh({ seconds = 12 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
