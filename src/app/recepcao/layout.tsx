import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Recepção", template: "%s | Recepção Áurea" },
  robots: { index: false, follow: false },
};

export default function ReceptionLayout({ children }: LayoutProps<"/recepcao">) {
  return children;
}
