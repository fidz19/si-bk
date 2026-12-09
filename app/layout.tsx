import type { Metadata } from "next";
import "./globals.css";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";

export const metadata: Metadata = {
  title: "SIBK | Sistem Informasi Bimbingan dan Konseling",
  description:
    "Teman untuk bertumbuh dan berkembang. Media informasi dan layanan Bimbingan dan Konseling.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>
        <SiteNav />
        <main className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
