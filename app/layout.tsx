import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { LogoIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "SathChalo — Ride together, earn together",
  description:
    "Route-based carpooling for Karachi. Drivers share empty seats on daily routes; passengers get home pickup, destination drop-off and insured rides at fixed PKR fares.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="container footer-inner">
            <span className="footer-brand">
              <LogoIcon />
              SathChalo
            </span>
            <span>
              SMIT BootCamp hackathon demo. OTP, verification, payments, refunds and insurance are
              simulated. All data stays in this browser.
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
