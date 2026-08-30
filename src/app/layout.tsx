import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Bebalek — Lombok, closer.", template: "%s | Bebalek" },
  description: "Stay, destinations, trips and rides for a closer way to explore Lombok.",
  icons: { icon: "/logo-bebalek.png" },
};

export default function RootLayout({ children }: Readonly<{children:ReactNode}>) {
  return <html lang="id"><body>{children}</body></html>;
}
