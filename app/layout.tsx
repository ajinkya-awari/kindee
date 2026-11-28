"use client";

import type { ReactNode } from "react";
import { useLanguage } from "../components/language";
import "./globals.css";
import "./dashboard.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  return (
    <html lang={language}>
      <body>{children}</body>
    </html>
  );
}
