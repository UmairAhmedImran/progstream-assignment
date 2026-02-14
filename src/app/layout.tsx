import type { Metadata } from "next";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { AppLayout } from "@/components/Layout/AppLayout";
import { StoreHydrate } from "@/components/StoreHydrate";
import "./globals.css";

export const metadata: Metadata = {
  title: "Form Builder",
  description: "Dynamic Form Builder System - Create, render, and manage forms",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <StoreHydrate />
          <AppLayout>{children}</AppLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
