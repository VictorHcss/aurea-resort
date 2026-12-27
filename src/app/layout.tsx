import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Suspense } from "react";
import { SiteChat } from "@/components/chat/site-chat";
import "./globals.css";

const display = Cormorant_Garamond({ weight: "500", subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-corpo" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: { default: "Áurea Resort, Serra da Mantiqueira", template: "%s | Áurea Resort" },
  description:
    "Um refúgio entre a mata e as montanhas da Serra da Mantiqueira. Conheça as suítes e villas, consulte datas e reserve.",
  openGraph: { siteName: "Áurea Resort", locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#263b32" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="relative flex min-h-dvh flex-col">
        <a href="#conteudo" className="botao fixed top-2 left-2 z-30 -translate-y-20 focus:translate-y-0">
          Ir para o conteúdo
        </a>
        {children}
        <Suspense>
          <SiteChat />
        </Suspense>
      </body>
    </html>
  );
}
