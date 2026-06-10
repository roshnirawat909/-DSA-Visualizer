import React from 'react';

export default function AuthBar({ user, onLogout }) {
  return (
    <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div className="flex-between">
        <span style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', fontWeight: 600, color: '#fff' }}>
          👤 Logged in as <strong>{user?.username || user || 'Guest'}</strong>
        </span>
        <div className="flex" style={{ gap: '0.75rem', justifyContent: 'flex-end' }}>
          <a 
            href="/profile" 
            style={{ color: '#fff', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            aria-label="Go to profile page"
          >
            📊 Profile
          </a>
          <button 
            className="secondary" 
            onClick={onLogout} 
            style={{ marginLeft: 0 }}
            aria-label="Log out of your account"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
