import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const nunito = Nunito({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Study Lofi",
  description:
    "Focus better with lofi music, pomodoro timer, and ambient sounds.",
  icons: {
    icon: "/lofi-logo.svg",
    apple: "/lofi-logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} font-sans antialiased`}>
        <NextTopLoader color="#0a0a0a" />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
