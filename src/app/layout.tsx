import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/site/providers";
import { profile } from "@/lib/data";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: `${profile.name} — ${profile.role}`, template: `%s · ${profile.name}` },
  description: `${profile.tagline} ${profile.bio}`,
  keywords: ["Danish Shamshee", "Full Stack Developer", "Next.js", "React", "Node.js", "Patna", "Portfolio"],
  authors: [{ name: profile.name, url: profile.site }],
  icons: { icon: "/logo-mark.png" },
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description: profile.tagline,
    url: profile.site,
    siteName: profile.name,
    images: ["/previews/nearly.png"],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${profile.name} — ${profile.role}`, description: profile.tagline },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0f0e" },
    { media: "(prefers-color-scheme: light)", color: "#f8faf9" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
