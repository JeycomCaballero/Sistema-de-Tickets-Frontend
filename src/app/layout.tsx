import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { SincronizadorPerfil } from "@/components/providers/SincronizadorPerfil";

export const metadata: Metadata = {
  title: "TicketFlow — Mesa de soporte con IA",
  description:
    "Clasificación automática de solicitudes de soporte con categoría, prioridad y revisión humana. Práctica SENA.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col bg-white text-slate-800 antialiased">
        <QueryProvider>
          <SincronizadorPerfil />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
