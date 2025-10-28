import { Inter } from "next/font/google";
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

export const metadata = {
  title: "FinPilot",
  description: "Intelligent Finance Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className}`}>  {/* Changed to a static fallback for now */}
        <ClerkProvider>
          {/* header */}
          <Header />

          {/* main */}
          <main className="min-h-screen mx-auto px-4">
            {children}
          </main>
          <Toaster richColors/>

          {/* footer */}
          <footer className="bg-blue-50 py-12">
            <div className="container mx-auto px-4 text-center text-gray-600">
              <p>Made by Kaumudi Seri</p>
            </div>
          </footer>
        </ClerkProvider>
      </body>
    </html>
  );
}
