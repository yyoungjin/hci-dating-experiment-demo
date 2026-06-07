import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from './contexts/AuthContext';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "하이러브",
  description: "하이러브에서 새로운 인연을 찾아보세요.",
  openGraph: {
    title: "하이러브",
    description: "하이러브에서 새로운 인연을 찾아보세요.",
    images: [
      {
        url: "/hy-love.png", // Assuming the image is in the public folder
        width: 1200, // Specify width for optimal display
        height: 630, // Specify height for optimal display
        alt: "하이러브 Logo",
      },
    ],
    type: "website",
    // siteName: "하이러브", // Optional: If you want to specify the site name
    // url: "https://yourdomain.com", // Optional: Replace with your actual domain
  },
  // Optional: Twitter specific tags
  // twitter: {
  //   card: "summary_large_image",
  //   title: "HyLove",
  //   description: "HyLove에서 새로운 인연을 찾아보세요.",
  //   images: ["/app_logo_with_text.png"], // Must be an absolute URL in production
  // },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
        {children}
        </AuthProvider>
      </body>
    </html>
  );
}
