import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar({ currentPage }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/">
            <h1 className="text-2xl font-bold text-gray-900">ReCelluxe</h1>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`font-medium transition ${
                currentPage === 'home' 
                  ? 'text-primary-600' 
                  : 'text-gray-700 hover:text-primary-600'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/marketplace" 
              className={`font-medium transition ${
                currentPage === 'marketplace' 
                  ? 'text-primary-600' 
                  : 'text-gray-700 hover:text-primary-600'
              }`}
            >
              Marketplace
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <Link 
                  to="/dashboard" 
                  className={`font-medium transition ${
                    currentPage === 'dashboard' 
                      ? 'text-primary-600' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`}
                >
                  Dashboard
                </Link>
                <img 
                  src={user.profileImage} 
                  alt={user.name} 
                  className="w-8 h-8 rounded-full" 
                />
                <span className="text-gray-700 font-medium">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition"
                >
                  Logout
                </button>
              </div>
           ) : (
  <div className="flex items-center gap-3">
    <Link 
      to="/login" 
      className="border-2 border-primary-600 text-primary-600 px-5 py-2 rounded-lg font-medium hover:bg-primary-50 transition"
    >
      Login
    </Link>
    <Link 
      to="/signup" 
      className="bg-primary-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-primary-700 transition shadow-md hover:shadow-lg"
    >
      Sign Up →
    </Link>
  </div>
)}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;