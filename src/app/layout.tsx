import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { SincronizadorPerfil } from "@/components/providers/SincronizadorPerfil";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TicketFlow — Mesa de soporte técnico",
    template: "%s · TicketFlow",
  },
  description:
    "Centro de soporte técnico con clasificación automática de solicitudes: cada mensaje llega al área correcta, con prioridad y revisión humana cuando hace falta.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-slate-900 antialiased">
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
