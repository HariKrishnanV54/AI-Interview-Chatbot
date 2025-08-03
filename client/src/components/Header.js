import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Brain, Home, FileText, Target } from 'lucide-react';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          <Brain size={32} />
          <span>AI Interview Assistant</span>
        </Link>
        
        <nav className="nav">
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
          >
            <Home size={20} />
            <span>Home</span>
          </Link>
          
          <Link 
            to="/results" 
            className={`nav-link ${isActive('/results') ? 'active' : ''}`}
          >
            <FileText size={20} />
            <span>Results</span>
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;