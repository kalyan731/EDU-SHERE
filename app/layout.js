import './globals.css';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';

export const metadata = {
  title: 'EduSphere — Learn Skills. Build Your Future.',
  description: 'An online learning marketplace with expert-led courses.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-white border-t border-slate-200 py-6 text-center text-sm text-slate-500">
            © {new Date().getFullYear()} EduSphere. All rights reserved.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
