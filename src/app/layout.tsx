import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Turath College of Education, Kano - Portal",
  description: "Official portal for Turath College of Education, Kano Nigeria. Apply for NCE programs, manage student records, and access academic services.",
  keywords: ["Turath College", "NCE", "College of Education", "Teacher Education", "Nigeria", "Admission Portal", "Student Portal"],
  authors: [{ name: "Turath College of Education, Kano Nigeria" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/logo.png", type: "image/png" }
    ],
    apple: "/images/logo.png",
  },
  openGraph: {
    title: "Turath College of Education, Kano - Portal",
    description: "Apply for NCE programs and access student services",
    url: "https://turathcollege.edu.ng",
    siteName: "Turath College",
    type: "website",
    images: ["/images/logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Turath College of Education, Kano - Portal",
    description: "Apply for NCE programs and access student services",
    images: ["/images/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
