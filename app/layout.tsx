import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AISA Chatbot",
  description: "RAG-powered chatbot by AISA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
