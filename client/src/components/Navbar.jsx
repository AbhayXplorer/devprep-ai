import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../utils/api.js';
import { Terminal, LayoutDashboard, MessageSquareText, FileText, LogOut, CodeXml } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = api.auth.getCurrentUser();

  const handleLogout = () => {
    api.auth.logout();
    navigate('/');
  };

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-panel" style={{
      margin: '1rem',
      padding: '0.8rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: '1rem',
      zIndex: 100,
      borderRadius: 'var(--border-radius-sm)'
    }}>
      <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--color-secondary) 0%, var(--color-primary) 100%)',
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 10px rgba(0, 242, 254, 0.3)'
        }}>
          <CodeXml size={20} color="white" />
        </div>
        <span style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          fontSize: '1.3rem',
          background: 'linear-gradient(135deg, #fff 40%, var(--color-primary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          DevPrep <span className="text-glow-cyan" style={{ WebkitTextFillColor: 'initial', color: 'var(--color-primary)' }}>AI</span>
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--border-radius-sm)',
          transition: 'var(--transition-smooth)',
          background: isActive('/dashboard') ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
          color: isActive('/dashboard') ? 'var(--color-primary)' : 'var(--text-secondary)',
          border: isActive('/dashboard') ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent'
        }}>
          <LayoutDashboard size={16} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Dashboard</span>
        </Link>

        <Link to="/interview" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--border-radius-sm)',
          transition: 'var(--transition-smooth)',
          background: isActive('/interview') ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
          color: isActive('/interview') ? 'var(--color-primary)' : 'var(--text-secondary)',
          border: isActive('/interview') ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent'
        }}>
          <MessageSquareText size={16} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>AI Interview</span>
        </Link>

        <Link to="/resume" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--border-radius-sm)',
          transition: 'var(--transition-smooth)',
          background: isActive('/resume') ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
          color: isActive('/resume') ? 'var(--color-primary)' : 'var(--text-secondary)',
          border: isActive('/resume') ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent'
        }}>
          <FileText size={16} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Resume Optimizer</span>
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{user.username}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MERN Stack Candidate</div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="btn-secondary" 
          style={{
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(239, 68, 68, 0.08)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
            color: 'var(--color-error)'
          }}
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
