"use client";

import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import { Geist, Geist_Mono } from "next/font/google";
import { store } from "@/redux/store";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Provider store={store}>
          <Toaster position="top-right" toastOptions={{ style: { background: "#18181b", color: "#fff", border: "1px solid rgba(255,255,255,.1)" } }} />
          <Header />
          {children}
        </Provider>
      </body>
    </html>
  );
}
