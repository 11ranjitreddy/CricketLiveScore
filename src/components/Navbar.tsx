// src/components/Navbar.tsx
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { setSession } from '../features/auth/authSlice';
import { setTheme } from '../features/ui/uiSlice';

export function Navbar() {
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const session = useAppSelector(state => state.auth.session);
  const theme = useAppSelector(state => state.ui.theme);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdowns, setShowDropdowns] = useState({ matches: false, profile: false });

  const handleLogout = () => {
    dispatch(setSession(null));
    navigate('/login');
  };

  const toggleTheme = () => {
    dispatch(setTheme(theme === 'light' ? 'dark' : 'light'));
  };

  return (
    <header className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">🏏</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Cricket Live Scorer</span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            <NavLink to="/" active={pathname === '/'}>Dashboard</NavLink>
            
            {/* Matches Dropdown */}
            <div 
              className="relative" 
              onMouseEnter={() => setShowDropdowns(prev => ({ ...prev, matches: true }))}
              onMouseLeave={() => setShowDropdowns(prev => ({ ...prev, matches: false }))}
            >
              <NavLink to="/matches">Matches</NavLink>
              {showDropdowns.matches && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  <Link to="/matches?status=live" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-3 animate-pulse"></span>
                    Live Matches
                  </Link>
                  <Link to="/matches?status=scheduled" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    Upcoming Matches
                  </Link>
                  <Link to="/matches/new" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                    <span className="w-2 h-2 bg-primary-500 rounded-full mr-3"></span>
                    Create Match
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/teams">Teams</NavLink>
            <NavLink to="/players">Players</NavLink>
          </nav>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search teams, players, matches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field"
                onKeyPress={(e) => e.key === 'Enter' && navigate(`/search?q=${encodeURIComponent(searchQuery)}`)}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {session ? (
              <div 
                className="relative"
                onMouseEnter={() => setShowDropdowns(prev => ({ ...prev, profile: true }))}
                onMouseLeave={() => setShowDropdowns(prev => ({ ...prev, profile: false }))}
              >
                <button className="flex items-center space-x-2 text-gray-700 hover:text-gray-900">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {session.user.name?.charAt(0) || session.user.mobile.slice(-2)}
                    </span>
                  </div>
                  <span className="hidden md:block font-medium">{session.user.name || session.user.mobile}</span>
                </button>
                
                {showDropdowns.profile && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                      My Profile
                    </Link>
                    <Link to="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                      <span className="w-2 h-2 bg-gray-500 rounded-full mr-3"></span>
                      Settings
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                    >
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary">
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link 
      to={to} 
      className={`nav-link ${active ? 'nav-link-active' : 'nav-link-inactive'}`}
    >
      {children}
    </Link>
  );
}