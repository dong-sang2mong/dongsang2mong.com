import { Link, Outlet, useLocation } from 'react-router';
import { motion } from 'motion/react';

const navItems = [
  { path: '/',           label: 'HOME' },
  { path: '/project',    label: 'PROJECT' },
  { path: '/gallery',    label: 'GALLERY' },
  { path: '/playground', label: 'PLAYGROUND' },
  { path: '/contact',    label: 'CONTACT' },
  { path: '/about',      label: 'ABOUT' },
];

export function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-zinc-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="font-bold text-lg tracking-tight text-zinc-900 hover:text-indigo-600 transition-colors">
              동상이몽
            </Link>
            <nav className="flex items-center gap-1">
              {navItems.map(item => {
                const active = item.path === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-3 py-2 text-xs font-semibold tracking-widest transition-colors ${active ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-700'}`}
                  >
                    {item.label}
                    {active && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-indigo-500 rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <footer className="border-t border-zinc-100 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between">
          <span className="text-sm font-semibold text-zinc-900">동상이몽</span>
          <p className="text-xs text-zinc-400">© 2026 동상이몽. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
