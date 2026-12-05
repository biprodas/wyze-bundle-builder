import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const gilroy = localFont({
  variable: "--font-gilroy",
  display: "swap",
  src: [
    { path: "../../public/fonts/gilroy/Gilroy-Regular.woff", weight: "400", style: "normal" },
    { path: "../../public/fonts/gilroy/Gilroy-RegularItalic.woff", weight: "400", style: "italic" },
    { path: "../../public/fonts/gilroy/Gilroy-Medium.woff", weight: "500", style: "normal" },
    { path: "../../public/fonts/gilroy/Gilroy-SemiBold.woff", weight: "600", style: "normal" },
    { path: "../../public/fonts/gilroy/Gilroy-Bold.woff", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "Build Your Security System",
  description: "Choose cameras, a plan, sensors and extras to build your Wyze security bundle.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${gilroy.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
