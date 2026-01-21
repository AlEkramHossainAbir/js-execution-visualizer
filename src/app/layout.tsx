import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
});

export const metadata: Metadata = {
  title: "JS Execution Visualizer - Learn JavaScript Internals",
  description: "Interactive educational platform that teaches JavaScript execution mechanics through animated visualizations, live code execution, and step-by-step runtime tracing.",
  keywords: ["JavaScript", "Event Loop", "Call Stack", "Execution Context", "Learning", "Education", "Visualization"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${firaCode.variable} font-sans antialiased bg-gray-950 text-gray-100`}
      >
        {children}
      </body>
    </html>
  );
}
