import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import GlobalAssistantLauncher from "@/components/GlobalAssistantLauncher";
import { ToastProvider } from "@/components/ToastProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bechedaw.com — Community Marketplace",
  description: "Buy, sell, and discover community listings on Bechedaw.com",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <div className="flex-1">{children}</div>
          <Footer />
          <GlobalAssistantLauncher />
        </ToastProvider>
      </body>
    </html>
  );
}