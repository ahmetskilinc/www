import "./globals.css";
import { getUrl } from "@/utilities/getUrl";
import { Geist_Mono, Geist } from "next/font/google";
import { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Analytics } from "@vercel/analytics/next";

type Props = {
  children: React.ReactNode;
};

const GeistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const GeistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const RootLayout: React.FC<Props> = ({ children }) => {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="font-geist-sans bg-white overscroll-none dark:bg-zinc-900">
        <ThemeProvider defaultTheme="system" storageKey="ahmet-theme">
          {children}
        </ThemeProvider>
        {process.env.VERCEL === "1" || process.env.NODE_ENV === "development" ? <Analytics /> : null}
      </body>
    </html>
  );
};

export default RootLayout;

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(getUrl),
  openGraph: {
    images: [{ url: "/opengraph-image.jpg", width: 1280, height: 640, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/twitter-image.jpg", width: 1280, height: 640, type: "image/jpeg" }],
  },
  title: {
    default: "Ahmet Kilinc | Software Engineer | Based in London",
    template: `%s - Ahmet Kilinc | Software Engineer | Based in London`,
  },
  description: "Explore my projects and previous work, or contact me.",
};
