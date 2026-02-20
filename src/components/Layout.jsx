import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col selection:bg-teal-500/30">
      <Navigation />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 mt-auto py-8">
        <div className="container mx-auto px-4 text-center text-sm text-[var(--color-eco-muted)]">
          &copy; {new Date().getFullYear()} EcoLoad. Measuring digital carbon footprints.
        </div>
      </footer>
    </div>
  );
}
