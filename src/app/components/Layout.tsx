import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useMember, logoutSession } from '../../lib/members';
import { MemberAuth } from './MemberAuth';

const navItems = [
  { path: '/playground', label: 'PLAYGROUND' },
  { path: '/calendar', label: 'CALENDAR' },
  { path: '/work',     label: 'WORK' },
  { path: '/project',  label: 'PROJECT' },
  { path: '/gallery',  label: 'GALLERY' },
  { path: '/about',    label: 'ABOUT' },
  { path: '/contact',  label: 'CONTACT' },
];

export function Layout() {
  const { pathname } = useLocation();
  const member = useMember();
  const [showAuth, setShowAuth] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-50 bg-[var(--paper)]/90 backdrop-blur-sm border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-baseline gap-2 group">
              <span className="font-bold text-lg tracking-tight group-hover:text-[var(--accent)] transition-colors">동상이몽</span>
              <span className="ds-label hidden sm:inline">同床異夢</span>
            </Link>

            <nav className="hidden md:flex items-center gap-0.5">
              {navItems.map(item => {
                const active = pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-3 py-2 font-mono text-[11px] tracking-[0.15em] transition-colors ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--sub)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active ? '→ ' : ''}{item.label}
                  </Link>
                );
              })}
              <span className="w-px h-4 bg-[var(--line)] mx-3" />
              {member ? (
                <button
                  onClick={() => confirm('로그아웃할까요?') && logoutSession()}
                  className="flex items-center gap-2 group"
                  title="로그아웃"
                >
                  <img
                    src={member.imageUrl}
                    alt={member.name}
                    className="w-7 h-7 rounded-full object-cover"
                    style={{ border: `2px solid ${member.color}` }}
                  />
                  <span className="text-xs text-[var(--sub)] group-hover:text-[var(--ink)]">{member.name}</span>
                </button>
              ) : (
                <button onClick={() => setShowAuth(true)} className="font-mono text-[11px] tracking-[0.15em] text-[var(--sub)] hover:text-[var(--ink)] px-3 py-2">
                  LOGIN
                </button>
              )}
            </nav>

            {/* 모바일 메뉴 버튼 */}
            <button className="md:hidden font-mono text-xs tracking-widest" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {menuOpen && (
          <nav className="md:hidden border-t border-[var(--line)] bg-[var(--paper)] px-6 py-4 flex flex-col gap-1">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={`py-2 font-mono text-xs tracking-[0.15em] ${
                  pathname.startsWith(item.path) ? 'text-[var(--accent)]' : 'text-[var(--sub)]'
                }`}
              >
                → {item.label}
              </Link>
            ))}
            <div className="border-t border-[var(--line)] mt-2 pt-3">
              {member ? (
                <button
                  onClick={() => { logoutSession(); setMenuOpen(false); }}
                  className="text-xs text-[var(--sub)]"
                >
                  {member.name} · 로그아웃
                </button>
              ) : (
                <button
                  onClick={() => { setShowAuth(true); setMenuOpen(false); }}
                  className="font-mono text-xs tracking-[0.15em] text-[var(--sub)]"
                >
                  → LOGIN
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <footer className="border-t border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <p className="font-bold tracking-tight">동상이몽</p>
            <p className="ds-label">© 2026 이상헌 · 이동현</p>
          </div>
        </div>
      </footer>

      {showAuth && <MemberAuth onClose={() => setShowAuth(false)} />}
    </div>
  );
}
