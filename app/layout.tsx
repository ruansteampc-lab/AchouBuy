import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AchouBuy IA", description: "Radar inteligente de oportunidades para afiliados" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}