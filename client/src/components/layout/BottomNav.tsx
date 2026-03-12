import { NavLink } from 'react-router-dom';
import { Home, Compass, Search, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { clsx } from 'clsx';

export default function BottomNav() {
  const { user } = useAuth();

  const navItems = [
    { to: '/feed', icon: Home, label: 'Feed' },
    { to: '/discover', icon: Compass, label: 'Discover' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: user ? `/profile/${user.username}` : '/login', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-gray-100 sm:hidden">
      <div className="flex items-stretch h-16">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex-1 flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors',
                isActive ? 'text-haze-500' : 'text-gray-400',
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
