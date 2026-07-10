import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { Preloader } from "@/components/preloader/preloader";
import { Toaster } from "@/components/toaster";
import { LanguageProvider } from "@/lib/i18n";
import { ViewTransitionProvider } from "@/lib/view-transition";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jonathan Bessa — Développeur Fullstack & DevOps",
  description:
    "Développeur fullstack & DevOps, en poste et ouvert à de nouvelles opportunités en CDI. Architectures résilientes, interfaces fluides, automatisation d'infrastructure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning : le script inline ci-dessous peut changer
    // l'attribut lang avant l'hydratation (préférence FR/EN persistée).
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Aligne <html lang> sur la préférence stockée avant la première
            peinture — cf. guide Next "preventing flash before hydration". */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: script statique, aucune donnée utilisateur
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("lang");if(l==="en"||l==="fr")document.documentElement.lang=l}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <ViewTransitionProvider>
            <Preloader />
            <Navbar />
            {children}
            <Toaster />
          </ViewTransitionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
