import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SprintFlow AI | Agentic AI Powered Agile Project Management Platform',
  description:
    'SprintFlow AI transforms Agile project management using autonomous AI agents that automate sprint planning, backlog refinement, task orchestration, risk analysis, and project insights.',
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0B0F19] text-[#94A3B8] font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
