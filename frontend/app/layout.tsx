import { SupportBot } from "@/features/support-bot/components/SupportBot";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "GreenHarvest",
  description: "Marketplace nong san huu co voi trai cay, rau cu va giao hang farm-to-table",
};

function Theme({
  accentColor,
  children,
}: Readonly<{
  accentColor: "harvest";
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-background text-foreground" data-accent={accentColor}>
      {children}
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`h-full antialiased ${poppins.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <Theme accentColor="harvest">
          {children}
          <SupportBot />
        </Theme>
      </body>
    </html>
  );
}
