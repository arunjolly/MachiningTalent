import './globals.css';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';

export const metadata = {
  title: {
    default: 'Machining Talent | Precision Manufacturing Recruiting',
    template: '%s | Machining Talent',
  },
  description:
    'Work with Arun Jolly to hire CNC machinists, programmers, engineers and quality leaders for precision manufacturing.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
