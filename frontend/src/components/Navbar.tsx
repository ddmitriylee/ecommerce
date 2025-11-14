import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <nav style={{ 
      background: '#2c3e50', 
      padding: '1rem 2rem', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      color: 'white'
    }}>
      <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold' }}>
        E-Commerce
      </Link>
      
      <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '500px', margin: '0 2rem' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products..."
          style={{
            width: '100%',
            padding: '0.5rem',
            borderRadius: '4px',
            border: 'none',
            fontSize: '1rem',
          }}
        />
      </form>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Link to="/products" style={{ color: 'white', textDecoration: 'none' }}>Products</Link>
        {isAuthenticated ? (
          <>
            {user?.isAdmin && (
              <Link to="/admin" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
                Admin Panel
              </Link>
            )}
            <Link to="/profile" style={{ color: 'white', textDecoration: 'none' }}>
              {user?.name}
            </Link>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              style={{
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{ color: 'white', textDecoration: 'none' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

