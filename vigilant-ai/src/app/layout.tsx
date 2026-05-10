import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Sirf Inter font use karenge kyunki ye stable aur universal hai
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vigilant-AI",
  description: "Cyber-forensic platform for deepfake and phishing detection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full bg-[#050505] text-[#00D1FF]`}>
        {children}
      </body>
    </html>
  );
}