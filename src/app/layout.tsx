import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mukuberry.cv"),
  title: "Mukuberry – Homemade Brownies, Cakes & Cookies",
  description:
    "Fudgy brownies, dreamy cakes & cosy cookies, baked fresh at home. Cash on Delivery & Advance Booking.",
  keywords: ["Mukuberry", "brownies", "cakes", "cookies", "homemade bakery", "Pakistan"],
  openGraph: {
    title: "Mukuberry – Homemade Brownies, Cakes & Cookies",
    description: "Fudgy brownies, dreamy cakes & cosy cookies, baked fresh at home. Cash on Delivery & Advance Booking.",
    url: "https://mukuberry.cv",
    siteName: "Mukuberry",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"], title: "Mukuberry", description: "Homemade brownies, cakes & cookies." },
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Mukuberry", statusBarStyle: "default" },
  icons: { icon: "/favicon.png", apple: "/logo-circle.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700&family=Quicksand:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
