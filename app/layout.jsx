import './globals.css';

export const metadata = {
  title: 'Verde — Sustainability Reporting',
  description: 'Sustainability reporting for brands that care. Track emissions, generate compliance reports, and turn sustainability into a competitive advantage.',
  icons: { icon: '/verde-icon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
