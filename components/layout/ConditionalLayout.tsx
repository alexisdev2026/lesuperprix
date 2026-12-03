"use client";

import { usePathname } from "next/navigation";
import { Header, Footer, Topbar } from "@/components/layout";
import FlashBar from "@/components/layout/FlashBar";
import ChatWidget from "@/components/chat/ChatWidget";
import ScrollToTop from "@/components/ui/ScrollToTop";

const DASHBOARD_PREFIXES = ["/vendeur", "/admin"];
const AUTH_PATHS = ["/connexion", "/inscription", "/mot-de-passe-oublie"];

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuth = AUTH_PATHS.some((p) => pathname.startsWith(p));

  if (isDashboard || isAuth) {
    return <>{children}</>;
  }

  return (
    <>
      <FlashBar />
      <Topbar />
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <ChatWidget />
      <ScrollToTop />
    </>
  );
}
