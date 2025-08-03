import type { Metadata } from "next";
import "./globals.css";
import "./lib/envSetup";

export const metadata: Metadata = {
  title: "BeEnglish Chat",
  description: "BeEnglish Chat is a real-time chat application that allows you to talk in English with AI.",
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css?family=Montserrat:400,700&display=swap" rel="stylesheet" />
      </head>
      <body className={`antialiased`} suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
