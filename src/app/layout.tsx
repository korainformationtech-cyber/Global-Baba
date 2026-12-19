import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { NavigationProgress } from "@/components/NavigationProgress";
import { ConsentBanner } from "@/components/ConsentBanner";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Globalbaba | Industrial & Commercial Equipment Marketplace",
  description:
    "Explore Material Handling, Lights & Lighting, Industrial Machine, Sports & Entertainment, and Gym & Fitness Equipment on Globalbaba.",
  icons: {
    icon: "/assets/GlobalApp_Favicon.png",
    shortcut: "/assets/GlobalApp_Favicon.png",
    apple: "/assets/GlobalApp_Favicon.png",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("globalbaba-theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full scroll-smooth antialiased motion-reduce:scroll-auto`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full overflow-x-clip bg-[#F8FAFC] font-sans text-[#0F172A] transition-colors duration-200 motion-reduce:transition-none dark:bg-[#0B1120] dark:text-[#F8FAFC]">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
