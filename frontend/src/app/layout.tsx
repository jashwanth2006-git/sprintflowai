import type { Metadata } from 'next';
import './globals.css';
import { GlobalSecurityGuard } from '@/components/auth/GlobalSecurityGuard';

export const metadata: Metadata = {
  title: 'SprintFlow AI | Autonomous Agile Project Lifecycle Platform',
  description:
    'Six autonomous AI agents orchestrate sprint planning, backlog refinement, automated QA, and predictive delivery risk for high-velocity engineering squads.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="dark scroll-smooth antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0A0A0B] text-[#8A8A93] font-sans selection:bg-[#C6FF3D] selection:text-[#0A0A0B] overflow-x-hidden">
        <GlobalSecurityGuard />
        {children}
      </body>
    </html>
  );
}
