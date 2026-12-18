import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agentic AI Learning Tracker 2027",
  description:
    "Personal 4-month Applied AI & Generative AI Engineer preparation dashboard (January 4 – April 30, 2027).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-[#78a9ff]/30">
        {children}
        <Toaster
          position="bottom-right"
          richColors
          toastOptions={{
            className:
              "!bg-[var(--bg-surface-secondary)] !border !border-[var(--border-subtle)] !text-[var(--text-primary)]",
          }}
        />
      </body>
    </html>
  );
}
