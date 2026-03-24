import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ShieldCheck, LogOut, Activity } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Activity size={24} />
          <span>TeamPulse</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-1 text-gray-600 hover:text-indigo-600 text-sm font-medium">
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          {/* Only show Admin Link if role is Admin */}
          {user?.role === 'Admin' && (
            <Link to="/admin" className="flex items-center gap-1 text-gray-600 hover:text-indigo-600 text-sm font-medium">
              <ShieldCheck size={18} />
              AI Insights
            </Link>
          )}

          <div className="h-6 w-[1px] bg-gray-200"></div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 font-medium">{user?.name}</span>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-1 text-red-500 hover:text-red-600 text-sm font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;