import React from 'react';

export default function AlgorithmInput({ algorithm, setAlgorithm, onSubmit, onLoadDemo, loading }) {
  return (
    <div className="card">
      <h2 style={{ marginTop: 0, color: '#667eea' }}>📝 Input Algorithm</h2>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="algorithm-input" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: '#555' }}>
            Enter algorithm description or pseudocode
          </label>
          <textarea
            id="algorithm-input"
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            placeholder="Example: Implement bubble sort algorithm to sort an array in ascending order..."
            aria-label="Algorithm description"
            style={{ marginBottom: '1rem' }}
          />
          <small style={{ display: 'block', color: '#999', marginTop: '-0.75rem', marginBottom: '1rem' }}>
            ✏️ Describe the algorithm or paste pseudocode
          </small>
        </div>

        <div className="flex" style={{ gap: '1rem', justifyContent: 'flex-start' }}>
          <button 
            type="submit" 
            disabled={loading || !algorithm.trim()}
            style={{ minWidth: '150px' }}
            aria-busy={loading}
            aria-label="Generate animation from algorithm"
          >
            {loading ? '⏳ Generating...' : '🚀 Generate Animation'}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={onLoadDemo}
            style={{ minWidth: '150px' }}
            aria-label="Load demo animation"
          >
            📺 Load Demo
          </button>
        </div>
      </form>
    </div>
  );
}
