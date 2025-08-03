'use client';
import './globals.css';
import React, { useEffect, useState, useRef } from 'react';
import { FaRegFileAlt, FaBoxes, FaChartBar, FaUserCog, FaSignInAlt, FaSignOutAlt, FaHome } from 'react-icons/fa';
import { usePathname } from 'next/navigation';

const sidebarLinks = [
  { href: '/main', icon: <FaHome />, label: 'Strona główna' },
  { href: '/inventory', icon: <FaBoxes />, label: 'Magazyn' },
  { href: '/servicerequests', icon: <FaRegFileAlt />, label: 'Zgłoszenia' },
  { href: '/documents', icon: <FaRegFileAlt />, label: 'Dokumenty' },
  { href: '/admin', icon: <FaUserCog />, label: 'Admin' },
];

function Sidebar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsLoggedIn(!!localStorage.getItem('user'));
    }
  }, []);
  const handleLogout = () => {
    localStorage.removeItem('user');
    document.cookie = 'token=; Max-Age=0; path=/;';
    window.location.href = '/login';
  };
  return (
    <aside className="fixed top-0 left-0 h-full w-20 bg-gradient-to-b from-[#23272e] via-[#23272e99] to-[#181a1b] border-r-2 border-orange-400 shadow-2xl flex flex-col items-center py-6 z-[100] backdrop-blur-xl">
      <div className="mb-10 mt-2">
        <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-yellow-200 shadow-lg text-[#23272e] font-extrabold text-3xl tracking-tight select-none border-2 border-orange-300" style={{fontFamily: 'monospace', letterSpacing: '-2px', textShadow: '0 2px 8px #ff980055'}}>GSS</div>
      </div>
      <nav className="flex flex-col gap-8 flex-1">
        {sidebarLinks.map(link => {
          const isActive = pathname.startsWith(link.href);
          return (
            <a
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center text-3xl drop-shadow-lg transition-colors relative py-2 ${isActive ? 'text-orange-400 font-extrabold sidebar-active' : 'text-orange-200 hover:text-orange-400'}`}
              title={link.label}
              style={{transition: 'transform 0.13s'}}
            >
              {link.icon}
              <span className="sr-only">{link.label}</span>
              {/* Usunięto pasek aktywnej karty */}
            </a>
          );
        })}
      </nav>
      <div className="mt-auto mb-4">
        {isLoggedIn ? (
          <button onClick={handleLogout} className="flex flex-col items-center text-orange-200 hover:text-orange-400 text-2xl" title="Wyloguj">
            <FaSignOutAlt />
          </button>
        ) : (
          <a href="/login" className="flex flex-col items-center text-orange-200 hover:text-orange-400 text-2xl" title="Logowanie">
            <FaSignInAlt />
          </a>
        )}
      </div>
    </aside>
  );
}

function Statusbar() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString());
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <footer className="fixed bottom-0 left-0 w-full h-8 bg-gradient-to-r from-orange-400 via-orange-300 to-yellow-200 text-[#23272e] text-sm flex items-center pl-24 pr-6 z-20 font-mono tracking-tight shadow-2xl border-t-2 border-orange-300 backdrop-blur-xl animate-fadein">
      <span className="flex items-center gap-2"><span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>GSSystem gotowy &nbsp;|&nbsp; {time}</span>
    </footer>
  );
}

function Dropdown({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // Sprawdź czy children zawiera Dropdown (czyli podmenu)
  const hasDropdown = React.Children.toArray(children).some(
    (child: any) => child?.type?.name === 'Dropdown'
  );
  return (
    <div
      className="relative inline-block text-left"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="inline-flex justify-center w-full rounded-md px-3 py-2 text-sm font-medium hover:bg-blue-800 focus:outline-none"
      >
        {label}
        <svg className="ml-2 w-4 h-4 inline" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className={`origin-top-right absolute left-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50${hasDropdown ? ' group' : ''}`}>
          <div className="py-1 text-gray-800">{children}</div>
        </div>
      )}
    </div>
  );
}

function Navbar() {
  const [user, setUser] = useState<any | null>(null);
  const [magazynOpen, setMagazynOpen] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const docsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const u = localStorage.getItem('user');
      setUser(u ? JSON.parse(u) : null);
      // Przywróć stan panelu magazynowego po przeładowaniu
      
    }
  }, []);

  useEffect(() => {
    if (!showDocs) return;
    function handleClickOutside(event: MouseEvent) {
      if (docsRef.current && !docsRef.current.contains(event.target as Node)) {
        setShowDocs(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDocs]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    document.cookie = 'token=; Max-Age=0; path=/;';
    window.location.href = '/login';
  };

  return (
    <nav className="navbar-tech flex items-center justify-between px-8 py-5">
      <a href="/main" className="font-extrabold text-2xl tracking-wide text-orange-400 hover:text-white transition-colors duration-200 drop-shadow">Serwis Techniczny</a>
      <div className="space-x-2 flex items-center">
        <a href="/inventory" className="menu-link">Magazyn</a>
        <a href="/servicerequests" className="menu-link">Dodaj zgłoszenie</a>
        <a href="/documents" className="menu-link">Dokumenty</a>
        <a href="/admin" className="menu-link">Panel administratora</a>
        {!user && <a href="/login" className="menu-link">Logowanie</a>}
        {user && (
          <span className="ml-4 text-slate-300 font-semibold">{user.username} ({user.role}) <button onClick={handleLogout} className="ml-2 btn-tech">Wyloguj</button></span>
        )}
      </div>
    </nav>
  );
}

export const DOKUMENTY_MAGAZYNOWE = [
  { label: 'Dokument PZ', href: '/inventory/pz' },
  { label: 'Dokument WZ', href: '/inventory/wz' },
  { label: 'Dokument M+', href: '/inventory/mplus' },
  { label: 'Dokument M-', href: '/inventory/mminus' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const pathname = usePathname();
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      setIsLoggedIn(!!user);
    }
  }, []);

  if (!isLoggedIn && pathname !== '/login') {
    return (
      <html lang="pl">
        <body className="bg-slate-900 min-h-screen flex items-center justify-center">
          <div className="card-tech text-center max-w-md mx-auto">
            <h1 className="heading-tech mb-4">Brak dostępu</h1>
            <p className="text-lg mb-6">Aby korzystać z systemu, musisz być zalogowany.</p>
            <a href="/login" className="btn-tech">Przejdź do logowania</a>
          </div>
        </body>
      </html>
    );
  }
  return (
    <html lang="pl">
      <body className="bg-slate-900 min-h-screen">
        <Sidebar />
        <main className="ml-20 mr-0 mt-8 mb-12 px-1 sm:px-2 max-w-full min-h-[calc(100vh-3.5rem)] transition-all duration-200" aria-label="Główna treść">
          {children}
        </main>
        <Statusbar />
      </body>
    </html>
  );
}
