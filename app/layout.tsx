import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "COVID-19 Analytics Dashboard",
  description: "Explore COVID-19 datasets with metrics, charts, and dynamic tables.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
