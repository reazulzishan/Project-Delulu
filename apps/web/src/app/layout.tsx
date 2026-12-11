import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Fragment_Mono, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-fragment-mono",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nothighor.bd"),
  title: {
    default: "Nothighor — Every Case. Every Document. Every Task. One Intelligent Workspace.",
    template: "%s · Nothighor",
  },
  description:
    "Bangladesh's AI-powered LegalTech Operating System for Muhuris (মুহুরি), Advocates, and Law Chambers — unifying case management, LDMS document control, daily cause lists, and source-cited Bangla Legal Document Intelligence.",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["bn_BD"],
    siteName: "Nothighor",
    title: "Nothighor — The Intelligent Operating System for Legal Work in Bangladesh",
    description:
      "Manage cases, organize legal documents, coordinate Advocates & Muhuris, and unlock page-cited Bangla/English document intelligence.",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} ${fragmentMono.variable} ${hindSiliguri.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-canvas text-fg antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.js="1";try{var p=location.pathname;if(p==="/bn"||p.indexOf("/bn/")===0){document.documentElement.lang="bn";}else if(p==="/en"||p.indexOf("/en/")===0){document.documentElement.lang="en";}else{var s=localStorage.getItem("nothighor_locale");if(s==="bn")document.documentElement.lang="bn";}}catch(e){}`,
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
