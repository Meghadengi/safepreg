import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  User,
  Stethoscope,
  AlertCircle,
  LogOut,
  Menu,
  X,
  MessageSquare,
  Heart,
  Activity,
  Sparkles,
  Settings,
  Info
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  const navLinks = [
    { label: 'Home', to: '/home', icon: Home },
    { label: 'Plan', to: '/personalized-plan', icon: Heart },
    { label: 'Risk', to: '/risk-detection', icon: Activity },
    { label: 'Messages', to: '/daily-message', icon: Sparkles },
    { label: 'AI Chat', to: '/ai-chat', icon: MessageSquare },
    { label: 'SOS', to: '/sos', icon: AlertCircle },
  ];

  const profileInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SP';

  const profileDropdown = (
    <div className="absolute right-0 mt-3 w-48 rounded-2xl bg-white shadow-large border border-accent-100 py-3 text-sm">
      <button
        className="w-full text-left px-4 py-2 hover:bg-accent-50 flex items-center gap-2 text-accent-700"
        onClick={() => {
          setShowProfilePanel(true);
          setIsDropdownOpen(false);
        }}
      >
        <User size={16} /> Profile
      </button>
      <button
        className="w-full text-left px-4 py-2 hover:bg-accent-50 flex items-center gap-2 text-accent-700"
      >
        <Settings size={16} /> Settings
      </button>
      <button
        className="w-full text-left px-4 py-2 hover:bg-accent-50 flex items-center gap-2 text-red-600"
        onClick={handleLogout}
      >
        <LogOut size={16} /> Logout
      </button>
    </div>
  );

  const profilePanel = (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/30 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white h-full shadow-2xl p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary-500">Profile</p>
            <h3 className="text-2xl font-semibold text-accent-900">Pregnancy overview</h3>
          </div>
          <button
            onClick={() => setShowProfilePanel(false)}
            className="text-accent-500 hover:text-accent-800 transition"
          >
            <X size={28} />
          </button>
        </div>

        <div className="rounded-2xl border border-primary-100 p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xl font-semibold">
              {profileInitials}
            </div>
            <div>
              <h4 className="text-lg font-semibold text-accent-900">{user.name}</h4>
              <p className="text-sm text-accent-500 capitalize">{user.role}</p>
              <p className="text-xs text-accent-400">{user.email || 'user@safepreg.com'}</p>
            </div>
          </div>
          <p className="text-accent-600 text-sm leading-relaxed">
            SafePreg keeps all your personalized plans, doctor notes, and fetal updates in sync so you always know what matters this week.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-secondary-100 p-5">
            <p className="text-xs uppercase text-secondary-500 mb-1">Pregnancy timeline</p>
            <p className="text-lg font-semibold text-accent-900">{user?.pregnancyDetails?.trimester || 'Second trimester'}</p>
            <p className="text-sm text-accent-500">Week {user?.pregnancyDetails?.week || 22} · Due date {user?.pregnancyDetails?.dueDate || '12 Mar 2026'}</p>
          </div>
          <div className="rounded-2xl border border-mint-200 p-5">
            <p className="text-xs uppercase text-mint-600 mb-1">Care team</p>
            <p className="text-lg font-semibold text-accent-900">Dr. {user?.careTeam?.obgyn || 'Aria Mehta'}</p>
            <p className="text-sm text-accent-500 flex items-center gap-1"><Info size={14}/> Next check-in {user?.careTeam?.nextVisit || 'Mon, 4 Dec · 11:30 AM'}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <nav className="navbar-glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link to="/home" className="flex items-center gap-3 text-2xl font-bold text-accent-900">
              <span className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xl">SP</span>
              <span>SafePreg</span>
            </Link>

            {/* Center Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(({ label, to }) => {
                const isActive = location.pathname.startsWith(to);
                return (
                  <Link
                    key={label}
                    to={to}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      isActive
                        ? 'bg-white text-accent-900 shadow-soft'
                        : 'text-accent-600 hover:bg-white/40 hover:text-accent-900'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowProfilePanel(true)}
                className="hidden md:flex items-center px-4 py-2 rounded-full bg-white text-primary-600 text-sm font-semibold shadow-soft"
              >
                Start care
              </button>
              <div className="relative">
                <button
                  className="w-11 h-11 rounded-full bg-primary-100 text-primary-700 font-semibold flex items-center justify-center shadow-soft"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  {profileInitials}
                </button>
                {isDropdownOpen && profileDropdown}
              </div>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-accent-700 hover:bg-white/40 transition-all duration-300"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden animate-slide-down">
              <div className="px-3 pt-3 pb-4 space-y-2 bg-white/80 backdrop-blur-md rounded-3xl mt-2 border border-white/60 shadow-soft">
                {navLinks.map(({ label, to, icon: Icon }) => (
                  <Link
                    key={label}
                    to={to}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-accent-700 hover:bg-white transition-all duration-300 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </Link>
                ))}
                <button
                  onClick={() => {
                    setShowProfilePanel(true);
                    setIsMenuOpen(false);
                  }}
                  className="w-full rounded-xl px-4 py-3 bg-primary-100/70 text-primary-700 font-semibold"
                >
                  View profile
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-300 font-medium w-full text-left"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>
      {showProfilePanel && profilePanel}
    </>
  );
};

export default Navbar;
