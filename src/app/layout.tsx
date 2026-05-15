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
                MEGA <span>DEX</span>
                <div style={{ marginLeft: '10px', padding: '2px 8px', background: 'rgba(236, 232, 232, 0.1)', border: '1px solid var(--border-color)', borderRadius: '4px', fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>
                  REAL-TIME ENGINE
                </div>
              </div>
              <nav style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
                <div style={{ textAlign: 'right', borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Network Status</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--neon-green)', fontWeight: 'bold' }}>● 10ms Block Time</div>
                </div>
                <a 
                  href="https://testnet.megaeth.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.75rem' }}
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
