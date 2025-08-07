import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'AutoReminder AI - Gestione Appuntamenti Medici',
  description: 'Sistema intelligente per la gestione automatica dei promemoria appuntamenti medici. Riduci gli appuntamenti saltati con email automatiche di conferma e cancellazione.',
  keywords: ['appuntamenti medici', 'promemoria automatici', 'gestione pazienti', 'studio medico'],
  authors: [{ name: 'AutoReminder AI' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#667eea',
  openGraph: {
    title: 'AutoReminder AI - Sistema di Gestione Appuntamenti',
    description: 'Riduci gli appuntamenti saltati con promemoria automatici intelligenti',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏥</text></svg>" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <div className="min-h-screen bg-background">
          {children}
        </div>
        <Toaster 
          position="top-right" 
          richColors 
          expand 
          toastOptions={{
            style: {
              background: 'white',
              border: '1px solid #e5e7eb',
              color: '#374151',
            },
          }}
        />
      </body>
    </html>
  );
}