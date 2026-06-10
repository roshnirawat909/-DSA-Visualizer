import React, { useState } from 'react';

export default function HistoryList({ history, onSelect, user }) {
  const [copyFeedback, setCopyFeedback] = useState({});

  const copyToClipboard = (e, shareId) => {
    const url = `${window.location.origin}/share/${shareId}`;
    navigator.clipboard.writeText(url);
    setCopyFeedback({ ...copyFeedback, [shareId]: true });
    setTimeout(() => setCopyFeedback({ ...copyFeedback, [shareId]: false }), 2000);
  };

  return (
    <div className="card">
      <h2 style={{ marginTop: 0, color: '#667eea' }}>
        {user ? '📚 Saved Animations' : '💾 Local History'}
      </h2>
      {history.length === 0 ? (
        <p style={{ color: '#999', marginTop: 0 }}>No animations yet. Create one to get started!</p>
      ) : (
        <>
          <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>
            {history.length} animation{history.length !== 1 ? 's' : ''} saved
          </p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {history.map((e, idx) => (
              <li 
                key={idx} 
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.75rem',
                  background: '#f9f9f9',
                  borderRadius: '8px',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}
              >
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#333' }}>
                    🕐 {new Date(e.timestamp).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {e.algorithm.slice(0, 60)}{e.algorithm.length > 60 ? '...' : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <button 
                    onClick={() => onSelect(e)} 
                    className="secondary" 
                    style={{ marginLeft: 0, whiteSpace: 'nowrap' }}
                    aria-label={`View animation from ${new Date(e.timestamp).toLocaleString()}`}
                  >
                    📺 View
                  </button>
                  {e.shareId && (
                    <button
                      className="secondary"
                      onClick={(evt) => copyToClipboard(evt, e.shareId)}
                      style={{ marginLeft: 0, whiteSpace: 'nowrap' }}
                      aria-label="Copy shareable link"
                      aria-live="polite"
                    >
                      {copyFeedback[e.shareId] ? '✅ Copied!' : '🔗 Copy Link'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
