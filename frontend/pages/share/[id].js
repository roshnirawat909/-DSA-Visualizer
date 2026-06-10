import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import Visualizer from '../../components/Visualizer';
import axios from 'axios';

export default function SharePage() {
  const router = useRouter();
  const { id } = router.query;
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    axios.get(`http://localhost:4000/share/${id}`)
      .then(r => setEntry(r.data.entry))
      .catch(e => setError('Could not load animation'));
  }, [id]);

  if (error) return (
    <div className="container">
      <div className="card error">
        <h2 style={{ marginTop: 0 }}>❌ {error}</h2>
        <p>This animation may have been deleted or the link is invalid.</p>
        <a href="/">← Back to Home</a>
      </div>
    </div>
  );

  if (!entry) return (
    <div className="container">
      <div className="card loading">
        ⏳ Loading animation...
      </div>
    </div>
  );

  return (
    <div className="container">
      <h1 style={{ color: '#fff', marginBottom: '2rem', textAlign: 'center' }}>🎬 Shared Animation</h1>

      <div className="card">
        <h2 style={{ marginTop: 0, color: '#667eea' }}>📋 Algorithm Explanation</h2>
        <pre style={{
          background: '#f5f5f5',
          padding: '1rem',
          borderRadius: '8px',
          overflow: 'auto',
          maxHeight: '200px',
          fontSize: '0.95rem',
          lineHeight: '1.5'
        }}>
          {entry.result.explanation}
        </pre>

        <h2 style={{ color: '#667eea' }}>🎨 Visualization</h2>
        <div style={{
          background: '#f9f9f9',
          border: '2px solid #e0e0e0',
          borderRadius: '12px',
          padding: '1rem'
        }}>
          <Visualizer animationData={entry.result.animationData} />
        </div>

        <div style={{ marginTop: '2rem', textAlign: 'center', paddingTop: '1rem', borderTop: '2px solid #e0e0e0' }}>
          <a href="/" style={{ fontSize: '1rem' }}>
            ← Create your own animations
          </a>
        </div>
      </div>
    </div>
  );
}
