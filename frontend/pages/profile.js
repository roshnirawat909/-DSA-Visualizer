import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Visualizer from '../components/Visualizer';

export default function Profile() {
  const { user, history } = useAuth();
  const [selected, setSelected] = useState(null);

  if (!user) return (
    <div className="container">
      <div className="card error">
        <h2 style={{ marginTop: 0 }}>🔐 Access Denied</h2>
        <p>Please log in first to view your profile.</p>
        <a href="/">← Back to Home</a>
      </div>
    </div>
  );

  return (
    <div className="container">
      <h1 style={{ color: '#fff', marginBottom: '2rem' }}>📊 Your Tutorials</h1>

      {history.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#999', margin: 0 }}>
            No saved animations yet. <a href="/">Create one now!</a>
          </p>
        </div>
      ) : (
        <div className="card">
          <h2 style={{ marginTop: 0, color: '#667eea' }}>Saved Animations</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem'
          }}>
            {history.map((e, idx) => (
              <div
                key={idx}
                onClick={() => setSelected(e)}
                style={{
                  padding: '1rem',
                  background: selected === e ? '#f0f0f0' : '#f9f9f9',
                  border: selected === e ? '2px solid #667eea' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (selected !== e) e.currentTarget.style.borderColor = '#667eea';
                }}
                onMouseLeave={(e) => {
                  if (selected !== e) e.currentTarget.style.borderColor = '#e0e0e0';
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                  🕐 {new Date(e.timestamp).toLocaleString()}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.75rem' }}>
                  {e.algorithm.slice(0, 100)}{e.algorithm.length > 100 ? '...' : ''}
                </div>
                {e.shareId && (
                  <span style={{
                    display: 'inline-block',
                    background: '#e8eaf6',
                    color: '#667eea',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}>
                    🔗 Shareable
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <button
              onClick={() => setSelected(null)}
              className="secondary"
              style={{ marginBottom: '1rem' }}
            >
              ← Back to List
            </button>
          </div>

          <h2 style={{ marginTop: 0, color: '#667eea' }}>📋 Explanation</h2>
          <pre style={{
            background: '#f5f5f5',
            padding: '1rem',
            borderRadius: '8px',
            overflow: 'auto',
            maxHeight: '200px',
            fontSize: '0.95rem',
            lineHeight: '1.5'
          }}>
            {selected.result.explanation}
          </pre>

          <h2 style={{ color: '#667eea' }}>🎬 Visualization</h2>
          <div style={{
            background: '#f9f9f9',
            border: '2px solid #e0e0e0',
            borderRadius: '12px',
            padding: '1rem'
          }}>
            <Visualizer animationData={selected.result.animationData} />
          </div>
        </div>
      )}
    </div>
  );
}
