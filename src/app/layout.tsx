import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import ConnectButton from "@/components/ConnectButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MegaDEX | High-Frequency Trading on MegaETH",
  description: "Real-time sub-millisecond orderbook DEX built on MegaETH Testnet",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <Providers>
          <div className="container">
            <header className="header">
              <div className="logo">
                Mega<span>DEX</span>
              </div>
              <nav style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <a 
                  href="https://testnet.megaeth.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-secondary)', textDecoration: 'none' }}
                >
                  Faucet (Get ETH)
                </a>
                <ConnectButton />
              </nav>
            </header>
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
