import type { Metadata } from 'next';
import '@/styles/index.css';
import { AuthProvider } from './providers/auth-provider';

export const metadata: Metadata = {
  title: 'MediChain AI — Sovereign Medical Records on Solana',
  description:
    'Encrypted client-side. Referenced on Solana. AI-powered insights. Full consent control. MediChain AI puts you in charge of your health data.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
