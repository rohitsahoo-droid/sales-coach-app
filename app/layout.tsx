import './globals.css';
import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import { AgentationProvider } from '@/components/AgentationProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'SalesCoach AI — Close More Deals with Real-Time AI Coaching',
  description: 'Master every sales conversation with real-time AI coaching. Practice, get feedback, and close more deals — like having a world-class sales trainer by your side 24/7.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`} style={{ backgroundColor: '#000', colorScheme: 'dark' }}>
      <body className={`${inter.className} bg-black text-white antialiased`} style={{ backgroundColor: '#000', minHeight: '100vh' }}>
        {children}
        <AgentationProvider />
      </body>
    </html>
  );
}
