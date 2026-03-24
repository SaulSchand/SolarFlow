import type { Metadata } from "next";

import { appConfig } from "@/shared/config/app";
import { validateProductionEnvironment } from "@/shared/config/env";

import "./globals.css";

export const metadata: Metadata = {
  title: appConfig.name,
  description: appConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  validateProductionEnvironment();

  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
