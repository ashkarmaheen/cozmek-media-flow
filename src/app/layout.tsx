import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "COZMEK MEDIA FLOW", template: "%s · COZMEK MEDIA FLOW" },
  description: "Creative production and digital marketing workflow management for Cozmek.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
