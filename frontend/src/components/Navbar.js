import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active-nav-link' : '';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">
          🎬 <span className="brand-text">MovieReviews Pro</span>
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <div className="navbar-nav ms-auto">
            <Link className={`nav-link ${isActive('/')}`} to="/">
              🏠 Home
            </Link>
            <Link className={`nav-link ${isActive('/trending')}`} to="/trending">
              🔥 Trending
            </Link>
            <Link className={`nav-link ${isActive('/search')}`} to="/search">
              🔍 Search
            </Link>
            <Link className={`nav-link ${isActive('/my-reviews')}`} to="/my-reviews">
              ⭐ My Reviews
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;