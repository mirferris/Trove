import { Outlet, NavLink } from 'react-router-dom';
import { Home, Compass, Search } from 'lucide-react';
import { clsx } from 'clsx';
import Navbar from './Navbar';
import BottomNav from './BottomNav';

export default function Layout() {
  const navItems = [
    { to: '/feed', icon: Home, label: 'Feed' },
    { to: '/discover', icon: Compass, label: 'Discover' },
    { to: '/search', icon: Search, label: 'Search' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 pb-24 sm:pb-6">
        {/* Desktop side nav + content */}
        <div className="flex gap-8">
          {/* Desktop sidebar nav */}
          <aside className="hidden sm:flex flex-col gap-1 w-48 flex-shrink-0 sticky top-20 self-start">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition-all',
                    isActive
                      ? 'bg-haze-50 text-haze-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  )
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
}
