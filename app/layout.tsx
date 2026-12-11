import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
 title: { default: "Personal Portfolio | Pelajar RPL", template: "%s | Personal Portfolio" },
 description: "Portofolio pribadi pelajar SMK Rekayasa Perangkat Lunak — profil, keahlian, proyek, sertifikat, dan kontak.",
 applicationName: "RPL Student Portfolio",
 openGraph: { title: "Personal Portfolio | Pelajar RPL", description: "Portofolio pribadi pelajar SMK Rekayasa Perangkat Lunak.", type: "website" },
 twitter: { card: "summary_large_image", title: "Personal Portfolio | Pelajar RPL", description: "Portofolio pribadi pelajar SMK Rekayasa Perangkat Lunak." },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#070b16" };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) { return <html lang="id"><body>{children}</body></html>; }
