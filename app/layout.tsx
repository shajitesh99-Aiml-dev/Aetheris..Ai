import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aetheris — AI Board of Directors For Your Life",
  description:
    "Aetheris is a Personal AI Operating System that functions as a Board of Directors for your life — optimizing financial decisions, career growth, and human capital.",
  keywords: ["AI", "personal assistant", "financial intelligence", "career advisor", "productivity"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-black overflow-hidden">{children}</body>
    </html>
  );
}
