import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Central de Facilities",
  description: "Solicitações, atendimento e calendário financeiro de Facilities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
