import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/layout/Providers";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { skillLayers } from "@/content/skills";
import { site } from "@/content/site";
import { archivo, martianMono } from "@/lib/fonts";
import { siteUrl } from "@/lib/site-url";
import { ediv } from "@/styles/ediv-tokens";
import "./globals.css";

const defaultTitle = `${site.name} | ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  keywords: site.keywords,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: false, email: false, address: false },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: ediv.canvas,
  colorScheme: "light",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#pessoa`,
      name: site.name,
      url: siteUrl,
      ...(site.jobTitle ? { jobTitle: site.jobTitle } : {}),
      description: site.description,
      sameAs: [site.contact.linkedin, site.contact.github].filter(Boolean),
      knowsAbout: skillLayers.flatMap((layer) => layer.skills.map((skill) => skill.name)),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#site`,
      url: siteUrl,
      name: site.name,
      inLanguage: site.locale,
      author: { "@id": `${siteUrl}/#pessoa` },
    },
  ],
};

/** Without JavaScript, content that would animate in is simply shown. */
const noScriptStyles =
  "[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}[data-scroll-words] span{opacity:1!important}";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${martianMono.variable}`}
    >
      <body>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ediv-primary focus:px-5 focus:py-3 focus:text-ediv-on-accent"
        >
          Pular para o conteúdo
        </a>
        <Providers>
          <SiteHeader />
          {children}
          <SiteFooter />
        </Providers>
        <div className="grain" aria-hidden="true" />
        <noscript>
          <style>{noScriptStyles}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
