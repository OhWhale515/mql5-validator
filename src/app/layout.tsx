import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MQL5 Syntax Validator",
  description: "Web-based real-time editor and linter for Pine Script and MQL5 code.",
  openGraph: {
    title: "MQL5 Syntax Validator",
    description: "Web-based real-time editor and linter for Pine Script and MQL5 code.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
