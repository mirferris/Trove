import { Link, useNavigate } from 'react-router-dom';
import { Search, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../ui/Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-smoke">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/feed" className="font-extrabold text-xl text-haze-400 tracking-tight flex-shrink-0">
          Trove
        </Link>

        {/* Search bar */}
        <button
          onClick={() => navigate('/search')}
          className="flex-1 max-w-xs flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm text-gray-400 hover:bg-gray-200 transition-colors text-left"
        >
          <Search size={15} />
          <span>Search products or people...</span>
        </button>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {user && (
            <>
              <Link
                to={`/profile/${user.username}`}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
              >
                <Avatar src={user.avatarUrl} name={user.displayName} size="sm" />
                <span className="hidden md:block">{user.displayName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                title="Log out"
              >
                <LogOut size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
