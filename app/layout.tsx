import type { Metadata } from "next";
import { Nunito, Outfit } from "next/font/google";
import "./globals.css";
import { Topbar, TickerBanner, Header, NavCategories, Footer } from "@/components/layout";
import ToastContainer from "@/components/ui/ToastContainer";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ofonanci — Shopping en Côte d'Ivoire",
  description:
    "Achetez en ligne et payez cash à la livraison. Livraison rapide partout en Côte d'Ivoire.",
  keywords: ["e-commerce", "Côte d'Ivoire", "Abidjan", "acheter en ligne", "livraison"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${nunito.variable} ${outfit.variable} font-sans antialiased bg-white text-gray-900`}
      >
        <Topbar />
        <TickerBanner />
        <Header />
        <NavCategories />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <ToastContainer />
      </body>
    </html>
  );
}
