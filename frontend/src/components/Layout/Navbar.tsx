import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, ChevronDown, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated, isTutor, isStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  const isActivePath = (path: string) => location.pathname === path;

  const navLinkClasses = (path: string) => [
    'relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg',
    isActivePath(path)
      ? 'text-primary-600 bg-primary-50'
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
  ].join(' ');

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-lg border-b border-gray-200/50 shadow-lg' 
          : 'bg-white/10 backdrop-blur-md border-b border-white/20'
      }`}>
        <div className="container-custom">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-primary-500/25 transition-all duration-300 group-hover:scale-110">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-display font-bold text-gradient">
                  Epistemy Sessions
                </h1>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              {isAuthenticated ? (
                <>
                  {/* User-specific Navigation */}
                  <div className="flex items-center space-x-4">
                    {isTutor && (
                      <>
                        <Link to="/tutor/dashboard" className={navLinkClasses('/tutor/dashboard')}>
                          Dashboard
                        </Link>
                        <Link to="/tutor/upload" className={navLinkClasses('/tutor/upload')}>
                          Upload Session
                        </Link>
                      </>
                    )}
                    
                    {isStudent && (
                      <>
                        <Link to="/student/vault" className={navLinkClasses('/student/vault')}>
                          My Vault
                        </Link>
                        <Link to="/student/tutors" className={navLinkClasses('/student/tutors')}>
                          Find Tutors
                        </Link>
                      </>
                    )}
                  </div>

                  {/* User Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                    >
                      <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-gray-900">
                          {user?.first_name} {user?.last_name}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{user?.user_type}</p>
                      </div>
                      {user?.profile_picture ? (
                        <img
                          src={user.profile_picture}
                          alt="Profile"
                          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg">
                          {user?.first_name?.[0]}{user?.last_name?.[0]}
                        </div>
                      )}
                      <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                        isProfileOpen ? 'rotate-180' : ''
                      }`} />
                    </button>

                    {/* Profile Dropdown */}
                    {isProfileOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 animate-fade-in-down">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900">
                            {user?.first_name} {user?.last_name}
                          </p>
                          <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* Public Navigation */
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="px-6 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200"
                  >
                    Sign In
                  </Link>
                  <Button
                    as={Link}
                    to="/register"
                    variant="primary"
                    gradient
                    className="shadow-lg hover:shadow-xl"
                  >
                    Get Started
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6 text-gray-600" />
              ) : (
                <Menu className="w-6 h-6 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 shadow-lg animate-fade-in-down">
            <div className="container-custom py-4 space-y-4">
              {isAuthenticated ? (
                <>
                  {/* User Info */}
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                    {user?.profile_picture ? (
                      <img
                        src={user.profile_picture}
                        alt="Profile"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {user?.first_name?.[0]}{user?.last_name?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">
                        {user?.first_name} {user?.last_name}
                      </p>
                      <p className="text-sm text-gray-500 capitalize">{user?.user_type}</p>
                    </div>
                  </div>

                  {/* Navigation Links */}
                  {isTutor && (
                    <div className="space-y-2">
                      <Link
                        to="/tutor/dashboard"
                        className={navLinkClasses('/tutor/dashboard')}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <Link
                        to="/tutor/upload"
                        className={navLinkClasses('/tutor/upload')}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Upload Session
                      </Link>
                    </div>
                  )}
                  
                  {isStudent && (
                    <div className="space-y-2">
                      <Link
                        to="/student/vault"
                        className={navLinkClasses('/student/vault')}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        My Vault
                      </Link>
                      <Link
                        to="/student/tutors"
                        className={navLinkClasses('/student/tutors')}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Find Tutors
                      </Link>
                    </div>
                  )}

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    className="block w-full px-4 py-3 text-center text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="block w-full"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Button variant="primary" gradient fullWidth className="shadow-lg">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Backdrop for mobile menu */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Backdrop for profile dropdown */}
      {isProfileOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsProfileOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar; 