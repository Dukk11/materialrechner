import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Materialrechner - Für Heimwerker & Renovierer',
  description: 'Exakte Berechnung für Farbe, Tapete & Fliesen. Mit Abzügen für Fenster, Türen und Verschnitt.',
  keywords: 'Materialrechner, Farb-Rechner, Tapeten-Rechner, Fliesen-Rechner, Heimwerker, Renovieren',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
